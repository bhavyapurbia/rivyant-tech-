import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { Project } from '../models/Project';
import { Task } from '../models/Task';
import { Milestone } from '../models/Milestone';
import { ProjectUpdate } from '../models/ProjectUpdate';
import { ProjectFile } from '../models/ProjectFile';
import { Notification } from '../models/Notification';
import { User } from '../models/User';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiError, asyncHandler } from '../utils/apiError';
import { recordActivity } from '../services/auditService';
import { notifyAllAdmins } from '../services/notificationService';

export const getLeaderDashboard = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const leaderId = req.user!._id;
  const projects = await Project.find({ leader: leaderId, isArchived: false })
    .populate('teamMembers', 'name email profileImage specialization')
    .sort({ updatedAt: -1 });

  const projectIds = projects.map((p) => p._id);

  const [pendingTasks, overdueTasks, recentTasks, upcomingMilestones, managedMembers] =
    await Promise.all([
      Task.countDocuments({
        project: { $in: projectIds },
        status: { $in: ['Todo', 'In Progress', 'Review'] },
      }),
      Task.countDocuments({
        project: { $in: projectIds },
        status: { $ne: 'Completed' },
        dueDate: { $lt: new Date() },
      }),
      Task.find({ project: { $in: projectIds } })
        .populate('project', 'name projectId')
        .populate('assignedMember', 'name profileImage')
        .sort({ dueDate: 1, createdAt: -1 })
        .limit(8),
      Milestone.find({ project: { $in: projectIds }, status: { $ne: 'Completed' } })
        .populate('project', 'name projectId')
        .sort({ dueDate: 1 })
        .limit(6),
      User.find({ role: 'member', managedByLeader: leaderId }).select('_id'),
    ]);

  const uniqueMemberIds = new Set<string>();
  for (const m of managedMembers) {
    uniqueMemberIds.add(m._id.toString());
  }
  for (const p of projects) {
    for (const m of p.teamMembers || []) {
      uniqueMemberIds.add((m as any)._id.toString());
    }
  }

  const assignedProjects = projects.length;
  const activeProjects = projects.filter((p) =>
    ['Planning', 'Not Started', 'In Progress', 'Testing', 'On Hold'].includes(p.status)
  ).length;
  const completedProjects = projects.filter((p) => p.status === 'Completed').length;

  res.json({
    success: true,
    data: {
      stats: {
        assignedProjects,
        activeProjects,
        completedProjects,
        pendingTasks,
        overdueTasks,
        teamMembers: uniqueMemberIds.size,
      },
      projects: projects.slice(0, 6),
      recentTasks,
      upcomingMilestones,
    },
  });
});

export const getLeaderTeamMembers = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const leaderId = req.user!._id;
  const [projects, myMembers, allApprovedMembers] = await Promise.all([
    Project.find({ leader: leaderId, isArchived: false })
      .populate('teamMembers', 'name email phone profileImage skills specialization experience managedByLeader')
      .select('name projectId teamMembers'),
    User.find({ role: 'member', managedByLeader: leaderId })
      .select('name email phone profileImage skills specialization experience bio linkedinUrl githubUrl portfolioUrl showOnPublicTeam publicTitle createdAt')
      .sort({ createdAt: -1 }),
    User.find({ role: 'member', accountStatus: 'approved' }).select(
      'name email phone profileImage skills specialization experience managedByLeader'
    ),
  ]);

  res.json({
    success: true,
    data: {
      projects,
      myMembers,
      availableMembers: allApprovedMembers,
    },
  });
});

export const createLeaderMember = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const exists = await User.findOne({ email });
  if (exists) {
    throw new ApiError(409, 'A user with this email address already exists.');
  }

  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const member = await User.create({
    name: req.body.name,
    email,
    phone: req.body.phone || '',
    passwordHash,
    role: 'member',
    accountStatus: 'approved',
    skills: req.body.skills || [],
    specialization: req.body.specialization || '',
    experience: req.body.experience || '',
    bio: req.body.bio || '',
    profileImage: req.body.profileImage || '',
    linkedinUrl: req.body.linkedinUrl || '',
    githubUrl: req.body.githubUrl || '',
    portfolioUrl: req.body.portfolioUrl || '',
    publicTitle: req.body.publicTitle || '',
    showOnPublicTeam: false,
    managedByLeader: req.user!._id,
  });

  await recordActivity({
    userId: req.user!._id,
    action: 'LEADER_ADDED_MEMBER',
    entityType: 'User',
    entityId: member._id,
    summary: `Leader ${req.user!.name} added team member ${member.name} (${member.email})`,
  });

  await notifyAllAdmins(
    'system',
    'New Team Member Added by Leader',
    `${req.user!.name} added team member ${member.name} (${member.specialization || member.email}).`,
    '/admin/members'
  );

  const safeMember = member.toObject();
  delete (safeMember as any).passwordHash;
  res.status(201).json({
    success: true,
    message: 'Team member added to your team.',
    data: { member: safeMember },
  });
});

export const updateLeaderMember = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const member = await User.findOne({
    _id: req.params.memberId,
    role: 'member',
    managedByLeader: req.user!._id,
  });
  if (!member) {
    throw new ApiError(404, 'Team member not found in your managed team.');
  }

  const allowed = [
    'name',
    'phone',
    'skills',
    'specialization',
    'experience',
    'bio',
    'profileImage',
    'linkedinUrl',
    'githubUrl',
    'portfolioUrl',
    'publicTitle',
  ] as const;

  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      (member as any)[field] = req.body[field];
    }
  }
  await member.save();

  res.json({ success: true, message: 'Team member updated.', data: { member } });
});

export const deleteLeaderMember = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const member = await User.findOne({
    _id: req.params.memberId,
    role: 'member',
    managedByLeader: req.user!._id,
  });
  if (!member) {
    throw new ApiError(404, 'Team member not found in your managed team.');
  }

  await Promise.all([
    Project.updateMany({ teamMembers: member._id }, { $pull: { teamMembers: member._id } }),
    Task.updateMany({ assignedMember: member._id }, { $set: { assignedMember: null } }),
    Notification.deleteMany({ recipient: member._id }),
    member.deleteOne(),
  ]);

  await recordActivity({
    userId: req.user!._id,
    action: 'LEADER_REMOVED_MEMBER',
    entityType: 'User',
    entityId: String(req.params.memberId),
    summary: `Leader ${req.user!.name} removed team member ${member.name}`,
  });

  res.json({ success: true, message: 'Team member removed from your team.' });
});

export const getLeaderMilestones = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const projects = await Project.find({ leader: req.user!._id, isArchived: false }).select('_id');
  const projectIds = projects.map((p) => p._id);
  const milestones = await Milestone.find({ project: { $in: projectIds } })
    .populate('project', 'name projectId')
    .sort({ dueDate: 1, createdAt: -1 });
  res.json({ success: true, data: { milestones } });
});

export const getLeaderUpdates = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const projects = await Project.find({ leader: req.user!._id, isArchived: false }).select('_id');
  const projectIds = projects.map((p) => p._id);
  const updates = await ProjectUpdate.find({ project: { $in: projectIds } })
    .populate('project', 'name projectId')
    .populate('author', 'name role profileImage')
    .sort({ updateDate: -1 });
  res.json({ success: true, data: { updates } });
});

export const getLeaderFiles = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const projects = await Project.find({ leader: req.user!._id, isArchived: false }).select('_id');
  const projectIds = projects.map((p) => p._id);
  const files = await ProjectFile.find({ project: { $in: projectIds } })
    .populate('project', 'name projectId')
    .populate('uploadedBy', 'name role')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: { files } });
});
