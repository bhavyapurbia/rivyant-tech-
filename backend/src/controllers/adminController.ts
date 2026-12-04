import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { Project } from '../models/Project';
import { Task } from '../models/Task';
import { Client } from '../models/Client';
import { ContactInquiry } from '../models/ContactInquiry';
import { Service } from '../models/Service';
import { PricingPlan } from '../models/PricingPlan';
import { Testimonial } from '../models/Testimonial';
import { SiteSettings } from '../models/SiteSettings';
import { ActivityLog } from '../models/ActivityLog';
import { Notification } from '../models/Notification';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiError, asyncHandler } from '../utils/apiError';
import { slugify } from '../utils/slugify';
import { recordActivity } from '../services/auditService';
import { createNotification } from '../services/notificationService';
import { sendEmailNotification } from '../utils/email';

export const getAdminDashboard = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const [
    totalProjects,
    activeProjects,
    completedProjects,
    pendingProjects,
    inProgressProjects,
    totalLeaders,
    totalMembers,
    pendingLeaderApprovals,
    newInquiries,
    statusAgg,
    recentActivity,
    leaderWorkloadAgg,
    completedByMonthAgg,
  ] = await Promise.all([
    Project.countDocuments({ isArchived: false }),
    Project.countDocuments({
      isArchived: false,
      status: { $in: ['Planning', 'Not Started', 'In Progress', 'Testing', 'On Hold'] },
    }),
    Project.countDocuments({ isArchived: false, status: 'Completed' }),
    Project.countDocuments({ isArchived: false, status: { $in: ['Planning', 'Not Started'] } }),
    Project.countDocuments({ isArchived: false, status: 'In Progress' }),
    User.countDocuments({ role: 'leader', accountStatus: 'approved' }),
    User.countDocuments({ role: 'member', accountStatus: 'approved' }),
    User.countDocuments({ role: 'leader', accountStatus: 'pending' }),
    ContactInquiry.countDocuments({ status: 'New' }),
    Project.aggregate([
      { $match: { isArchived: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    ActivityLog.find()
      .populate('user', 'name role profileImage')
      .sort({ createdAt: -1 })
      .limit(12),
    Project.aggregate([
      { $match: { isArchived: false, leader: { $ne: null } } },
      { $group: { _id: '$leader', projectCount: { $sum: 1 }, avgProgress: { $avg: '$progress' } } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'leaderInfo',
        },
      },
      { $unwind: '$leaderInfo' },
      {
        $project: {
          leaderId: '$_id',
          name: '$leaderInfo.name',
          projectCount: 1,
          avgProgress: { $round: ['$avgProgress', 0] },
        },
      },
      { $sort: { projectCount: -1 } },
      { $limit: 8 },
    ]),
    Project.aggregate([
      {
        $match: {
          status: 'Completed',
          $or: [{ actualCompletionDate: { $ne: null } }, { updatedAt: { $ne: null } }],
        },
      },
      {
        $project: {
          monthDate: { $ifNull: ['$actualCompletionDate', '$updatedAt'] },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$monthDate' },
            month: { $month: '$monthDate' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyCompleted = completedByMonthAgg.map((item) => ({
    label: `${monthNames[(item._id.month || 1) - 1]} ${item._id.year}`,
    count: item.count,
  }));

  res.json({
    success: true,
    data: {
      stats: {
        totalProjects,
        activeProjects,
        completedProjects,
        pendingProjects,
        inProgressProjects,
        totalLeaders,
        totalMembers,
        pendingLeaderApprovals,
        newInquiries,
      },
      charts: {
        statusBreakdown: statusAgg.map((s) => ({ status: s._id, count: s.count })),
        monthlyCompleted,
        leaderWorkload: leaderWorkloadAgg,
      },
      recentActivity,
    },
  });
});

export const globalSearch = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    res.json({ success: true, data: { projects: [], users: [], clients: [], tasks: [] } });
    return;
  }

  const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

  if (req.user!.role === 'admin') {
    const [projects, users, clients, tasks] = await Promise.all([
      Project.find({ $or: [{ name: regex }, { projectId: regex }, { clientName: regex }] })
        .select('projectId name status category slug')
        .limit(6),
      User.find({ $or: [{ name: regex }, { email: regex }, { specialization: regex }] })
        .select('name email role accountStatus specialization')
        .limit(6),
      Client.find({ $or: [{ name: regex }, { company: regex }, { email: regex }] })
        .select('name company email status')
        .limit(6),
      Task.find({ $or: [{ title: regex }, { description: regex }] })
        .populate('project', 'name projectId')
        .select('title status priority project')
        .limit(6),
    ]);

    res.json({ success: true, data: { projects, users, clients, tasks } });
    return;
  }

  // Leader global search is strictly scoped to assigned projects
  const leaderProjects = await Project.find({ leader: req.user!._id }).select('_id');
  const projectIds = leaderProjects.map((p) => p._id);

  const [projects, tasks] = await Promise.all([
    Project.find({
      leader: req.user!._id,
      $or: [{ name: regex }, { projectId: regex }, { clientName: regex }],
    })
      .select('projectId name status category')
      .limit(6),
    Task.find({
      project: { $in: projectIds },
      $or: [{ title: regex }, { description: regex }],
    })
      .populate('project', 'name projectId')
      .select('title status priority project')
      .limit(6),
  ]);

  res.json({ success: true, data: { projects, users: [], clients: [], tasks } });
});

// Users & Team Leaders Management
export const getUsers = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { role, status, search } = req.query;
  const query: Record<string, any> = {};

  if (role && role !== 'all') query.role = role;
  if (status && status !== 'all') query.accountStatus = status;
  if (search && typeof search === 'string' && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ name: regex }, { email: regex }, { specialization: regex }, { skills: regex }];
  }

  const users = await User.find(query)
    .populate('managedByLeader', 'name email specialization')
    .sort({ teamOrder: 1, createdAt: -1 });
  res.json({ success: true, data: { users } });
});

export const getLeaders = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { status, search } = req.query;
  const query: Record<string, any> = { role: 'leader' };

  if (status && status !== 'all') query.accountStatus = status;
  if (search && typeof search === 'string' && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ name: regex }, { email: regex }, { specialization: regex }, { skills: regex }];
  }

  const leaders = await User.find(query).sort({ createdAt: -1 }).lean();

  const [projectCounts, memberCounts] = await Promise.all([
    Project.aggregate([
      { $match: { isArchived: false, leader: { $ne: null } } },
      {
        $group: {
          _id: '$leader',
          totalAssigned: { $sum: 1 },
          activeAssigned: {
            $sum: {
              $cond: [{ $in: ['$status', ['Planning', 'Not Started', 'In Progress', 'Testing', 'On Hold']] }, 1, 0],
            },
          },
        },
      },
    ]),
    User.aggregate([
      { $match: { role: 'member', managedByLeader: { $ne: null } } },
      { $group: { _id: '$managedByLeader', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(projectCounts.map((c) => [c._id.toString(), c]));
  const memberCountMap = new Map(memberCounts.map((m) => [m._id.toString(), m.count]));
  const enriched = leaders.map((leader) => ({
    ...leader,
    workload: {
      ...(countMap.get(leader._id.toString()) || { totalAssigned: 0, activeAssigned: 0 }),
      managedMembers: memberCountMap.get(leader._id.toString()) || 0,
    },
  }));

  res.json({ success: true, data: { leaders: enriched } });
});

export const getLeaderDetails = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const leader = await User.findOne({ _id: req.params.id, role: 'leader' });
  if (!leader) throw new ApiError(404, 'Team leader not found.');

  const [projects, managedMembers, activity] = await Promise.all([
    Project.find({ leader: leader._id }).sort({ createdAt: -1 }),
    User.find({ role: 'member', managedByLeader: leader._id }).sort({ createdAt: -1 }),
    ActivityLog.find({ user: leader._id }).sort({ createdAt: -1 }).limit(20),
  ]);

  res.json({ success: true, data: { leader, projects, managedMembers, activity } });
});

export const createTeamUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { email, password } = req.body;
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new ApiError(409, 'A user with this email already exists.');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    ...req.body,
    email: email.toLowerCase(),
    passwordHash,
  });

  await recordActivity({
    userId: req.user!._id,
    action: 'TEAM_USER_CREATED',
    entityType: 'User',
    entityId: user._id,
    summary: `Admin created ${user.role} account for ${user.name}`,
  });

  const safeUser = user.toObject();
  delete (safeUser as any).passwordHash;
  res.status(201).json({ success: true, message: 'Team member created.', data: { user: safeUser } });
});

export const updateUserByAdmin = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');

  Object.assign(user, req.body);
  await user.save();

  await recordActivity({
    userId: req.user!._id,
    action: 'USER_UPDATED',
    entityType: 'User',
    entityId: user._id,
    summary: `Updated profile details for ${user.name}`,
  });

  res.json({ success: true, message: 'User updated successfully.', data: { user } });
});

const updateLeaderStatus = async (
  req: AuthenticatedRequest,
  res: Response,
  targetStatus: 'approved' | 'rejected' | 'suspended',
  actionName: string,
  notificationType: 'leader_approved' | 'leader_rejected' | 'leader_suspended',
  title: string,
  message: string
) => {
  const leader = await User.findOne({ _id: req.params.id, role: 'leader' });
  if (!leader) throw new ApiError(404, 'Team leader not found.');

  leader.accountStatus = targetStatus;
  if (targetStatus === 'rejected' && req.body?.reason) {
    leader.rejectionReason = String(req.body.reason);
  }
  if (targetStatus === 'approved') {
    leader.rejectionReason = '';
  }
  await leader.save();

  await recordActivity({
    userId: req.user!._id,
    action: actionName,
    entityType: 'User',
    entityId: leader._id,
    summary: `${title}: ${leader.name} (${leader.email})`,
  });

  await createNotification({
    recipientId: leader._id,
    type: notificationType,
    title,
    message,
    link: targetStatus === 'approved' ? '/leader' : '/leader-status',
  });

  await sendEmailNotification({
    to: leader.email,
    subject: `Rivyant Account Update: ${title}`,
    html: `<p>Hello ${leader.name},</p><p>${message}</p>`,
  });

  res.json({ success: true, message: `${title} successfully.`, data: { leader } });
};

export const approveLeader = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  await updateLeaderStatus(
    req,
    res,
    'approved',
    'LEADER_APPROVED',
    'leader_approved',
    'Team Leader Approved',
    'Congratulations! Your Rivyant Team Leader registration has been approved. You can now access the Team Leader Dashboard.'
  );
});

export const rejectLeader = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  await updateLeaderStatus(
    req,
    res,
    'rejected',
    'LEADER_REJECTED',
    'leader_rejected',
    'Team Leader Registration Declined',
    'Thank you for applying to Rivyant. Unfortunately, your Team Leader registration was not approved at this time.'
  );
});

export const suspendLeader = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  await updateLeaderStatus(
    req,
    res,
    'suspended',
    'LEADER_SUSPENDED',
    'leader_suspended',
    'Account Suspended',
    'Your Rivyant Team Leader account has been suspended by administration. Protected dashboard access is disabled.'
  );
});

export const reactivateLeader = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  await updateLeaderStatus(
    req,
    res,
    'approved',
    'LEADER_REACTIVATED',
    'leader_approved',
    'Account Reactivated',
    'Your Rivyant Team Leader account has been reactivated. You may now access your dashboard.'
  );
});

export const deleteUserByAdmin = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (req.params.id === req.user!._id.toString()) {
    throw new ApiError(400, 'You cannot delete your own active admin account.');
  }
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');
  if (user.role === 'admin') {
    throw new ApiError(403, 'Main Admin accounts cannot be deleted through this endpoint.');
  }

  await Promise.all([
    Project.updateMany({ leader: user._id }, { $set: { leader: null } }),
    Project.updateMany({ teamMembers: user._id }, { $pull: { teamMembers: user._id } }),
    Task.updateMany({ assignedMember: user._id }, { $set: { assignedMember: null } }),
    Task.updateMany({ assignedLeader: user._id }, { $set: { assignedLeader: null } }),
    Notification.deleteMany({ recipient: user._id }),
    user.deleteOne(),
  ]);

  await recordActivity({
    userId: req.user!._id,
    action: 'USER_DELETED',
    entityType: 'User',
    entityId: String(req.params.id),
    summary: `Removed ${user.role} account: ${user.name}`,
  });

  res.json({ success: true, message: 'User removed successfully.' });
});

// Clients CRUD
export const getClients = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { search, status } = req.query;
  const query: Record<string, any> = {};
  if (status && status !== 'all') query.status = status;
  if (search && typeof search === 'string' && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ name: regex }, { company: regex }, { email: regex }];
  }

  const clients = await Client.find(query).sort({ createdAt: -1 }).lean();
  const projects = await Project.find().select('client name projectId status').lean();

  const projectsByClient = new Map<string, any[]>();
  for (const p of projects) {
    if (p.client) {
      const key = p.client.toString();
      if (!projectsByClient.has(key)) projectsByClient.set(key, []);
      projectsByClient.get(key)!.push(p);
    }
  }

  const enriched = clients.map((c) => ({
    ...c,
    projects: projectsByClient.get(c._id.toString()) || [],
  }));

  res.json({ success: true, data: { clients: enriched } });
});

export const getClientById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const client = await Client.findById(req.params.id);
  if (!client) throw new ApiError(404, 'Client not found.');

  const [projects, inquiries] = await Promise.all([
    Project.find({ client: client._id }).sort({ createdAt: -1 }),
    ContactInquiry.find({ email: client.email }).sort({ createdAt: -1 }),
  ]);

  res.json({ success: true, data: { client, projects, inquiries } });
});

export const createClient = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const client = await Client.create({ ...req.body, createdBy: req.user!._id });
  await recordActivity({
    userId: req.user!._id,
    action: 'CLIENT_CREATED',
    entityType: 'Client',
    entityId: client._id,
    summary: `Added client ${client.name}${client.company ? ` (${client.company})` : ''}`,
  });
  res.status(201).json({ success: true, message: 'Client created.', data: { client } });
});

export const updateClient = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const client = await Client.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!client) throw new ApiError(404, 'Client not found.');
  res.json({ success: true, message: 'Client updated.', data: { client } });
});

export const deleteClient = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const client = await Client.findByIdAndDelete(req.params.id);
  if (!client) throw new ApiError(404, 'Client not found.');
  res.json({ success: true, message: 'Client deleted.' });
});

// Inquiries
export const getInquiries = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { status, search } = req.query;
  const query: Record<string, any> = {};
  if (status && status !== 'all') query.status = status;
  if (search && typeof search === 'string' && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ name: regex }, { email: regex }, { company: regex }, { serviceInterestedIn: regex }];
  }
  const inquiries = await ContactInquiry.find(query).sort({ createdAt: -1 });
  res.json({ success: true, data: { inquiries } });
});

export const updateInquiry = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const inquiry = await ContactInquiry.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!inquiry) throw new ApiError(404, 'Inquiry not found.');
  res.json({ success: true, message: 'Inquiry updated.', data: { inquiry } });
});

export const deleteInquiry = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const inquiry = await ContactInquiry.findByIdAndDelete(req.params.id);
  if (!inquiry) throw new ApiError(404, 'Inquiry not found.');
  res.json({ success: true, message: 'Inquiry deleted.' });
});

// Services
export const getServicesAdmin = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const services = await Service.find().sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: { services } });
});

export const createService = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const baseSlug = slugify(req.body.title) || 'service';
  const existing = await Service.findOne({ slug: baseSlug });
  const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
  const service = await Service.create({ ...req.body, slug });
  res.status(201).json({ success: true, message: 'Service created.', data: { service } });
});

export const updateService = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!service) throw new ApiError(404, 'Service not found.');
  res.json({ success: true, message: 'Service updated.', data: { service } });
});

export const deleteService = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const service = await Service.findByIdAndDelete(req.params.id);
  if (!service) throw new ApiError(404, 'Service not found.');
  res.json({ success: true, message: 'Service deleted.' });
});

// Pricing Plans
export const getPlansAdmin = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const plans = await PricingPlan.find().sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: { plans } });
});

export const createPlan = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const plan = await PricingPlan.create(req.body);
  res.status(201).json({ success: true, message: 'Pricing plan created.', data: { plan } });
});

export const updatePlan = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const plan = await PricingPlan.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!plan) throw new ApiError(404, 'Plan not found.');
  res.json({ success: true, message: 'Plan updated.', data: { plan } });
});

export const deletePlan = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const plan = await PricingPlan.findByIdAndDelete(req.params.id);
  if (!plan) throw new ApiError(404, 'Plan not found.');
  res.json({ success: true, message: 'Plan deleted.' });
});

// Testimonials
export const getTestimonialsAdmin = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const testimonials = await Testimonial.find().sort({ order: 1, createdAt: -1 });
  res.json({ success: true, data: { testimonials } });
});

export const createTestimonial = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const testimonial = await Testimonial.create(req.body);
  res.status(201).json({ success: true, message: 'Testimonial added.', data: { testimonial } });
});

export const updateTestimonial = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!testimonial) throw new ApiError(404, 'Testimonial not found.');
  res.json({ success: true, message: 'Testimonial updated.', data: { testimonial } });
});

export const deleteTestimonial = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
  if (!testimonial) throw new ApiError(404, 'Testimonial not found.');
  res.json({ success: true, message: 'Testimonial deleted.' });
});

// Settings & Activity Logs
export const getSettingsAdmin = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  let settings = await SiteSettings.findOne({ singletonKey: 'nexorvy_main' });
  if (!settings) {
    settings = await SiteSettings.create({ singletonKey: 'nexorvy_main' });
  }
  res.json({ success: true, data: { settings } });
});

export const updateSettingsAdmin = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const settings = await SiteSettings.findOneAndUpdate(
    { singletonKey: 'nexorvy_main' },
    { ...req.body, updatedBy: req.user!._id },
    { new: true, upsert: true, runValidators: true }
  );

  await recordActivity({
    userId: req.user!._id,
    action: 'SETTINGS_UPDATED',
    entityType: 'Settings',
    entityId: settings._id,
    summary: 'Updated platform and website settings',
  });

  res.json({ success: true, message: 'Settings saved.', data: { settings } });
});

export const getActivityLogs = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const limit = Math.min(Number(req.query.limit || 50), 200);
  const logs = await ActivityLog.find()
    .populate('user', 'name email role')
    .sort({ createdAt: -1 })
    .limit(limit);
  res.json({ success: true, data: { logs } });
});
