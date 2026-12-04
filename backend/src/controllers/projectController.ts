import { Response } from 'express';
import { Project } from '../models/Project';
import { Task } from '../models/Task';
import { Milestone } from '../models/Milestone';
import { ProjectUpdate } from '../models/ProjectUpdate';
import { ProjectFile } from '../models/ProjectFile';
import { ActivityLog } from '../models/ActivityLog';
import { User } from '../models/User';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiError, asyncHandler } from '../utils/apiError';
import { slugify } from '../utils/slugify';
import { recordActivity } from '../services/auditService';
import { createNotification, notifyAllAdmins } from '../services/notificationService';
import { sendEmailNotification } from '../utils/email';
import {
  evaluateAndNotifyProjectExpiry,
  getExpiryThreshold,
  scanExpiryAlerts,
} from '../services/expiryNotificationService';

const generateNextProjectId = async (): Promise<string> => {
  const latest = await Project.findOne().sort({ createdAt: -1 }).select('projectId');
  let num = 1001;
  if (latest?.projectId) {
    const match = latest.projectId.match(/NXV-(\d+)/);
    if (match) {
      num = Math.max(1001, parseInt(match[1], 10) + 1);
    }
  }
  while (await Project.exists({ projectId: `NXV-${num}` })) {
    num += 1;
  }
  return `NXV-${num}`;
};

const ensureUniqueSlug = async (title: string, excludeProjectId?: string): Promise<string> => {
  const base = slugify(title) || `project-${Date.now()}`;
  let candidate = base;
  let counter = 1;
  while (true) {
    const existing = await Project.findOne({ slug: candidate }).select('_id');
    if (!existing || (excludeProjectId && existing._id.toString() === excludeProjectId)) {
      return candidate;
    }
    counter += 1;
    candidate = `${base}-${counter}`;
  }
};

export const ensureProjectAccess = async (projectId: string, user: AuthenticatedRequest['user']) => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Project not found.');
  }
  if (user!.role === 'admin') {
    return project;
  }
  if (user!.role === 'leader' && project.leader && project.leader.toString() === user!._id.toString()) {
    return project;
  }
  throw new ApiError(403, 'You do not have permission to access this project.');
};

export const getProjects = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const {
    status,
    category,
    priority,
    leader,
    visibility,
    archived,
    expiryFilter,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = '1',
    limit = '20',
  } = req.query;

  const query: Record<string, any> = {};

  if (req.user!.role === 'leader') {
    query.leader = req.user!._id;
    query.isArchived = false;
  } else {
    if (archived === 'true') {
      query.isArchived = true;
    } else if (archived !== 'all') {
      query.isArchived = false;
    }
    if (leader && leader !== 'all') query.leader = leader;
    if (visibility && visibility !== 'all') query.publicVisibility = visibility;
  }

  if (status && status !== 'all') query.status = status;
  if (category && category !== 'all') query.category = category;
  if (priority && priority !== 'all') query.priority = priority;

  if (expiryFilter === 'expiring') {
    const cutoff = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    query.$and = [
      ...(query.$and || []),
      {
        $or: [
          { 'hosting.domainExpiryDate': { $ne: null, $lte: cutoff } },
          { 'hosting.hostingExpiryDate': { $ne: null, $lte: cutoff } },
        ],
      },
    ];
  } else if (expiryFilter === 'expired') {
    const now = new Date();
    query.$and = [
      ...(query.$and || []),
      {
        $or: [
          { 'hosting.domainExpiryDate': { $ne: null, $lte: now } },
          { 'hosting.hostingExpiryDate': { $ne: null, $lte: now } },
        ],
      },
    ];
  }

  if (search && typeof search === 'string' && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [
      { name: regex },
      { projectId: regex },
      { clientName: regex },
      { ownerEmail: regex },
      { ownerPhone: regex },
      { ownerCity: regex },
      { ownerBusiness: regex },
      { developerDetails: regex },
      { 'hosting.domainName': regex },
      { technologies: regex },
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const allowedSorts = new Set(['createdAt', 'updatedAt', 'name', 'progress', 'expectedCompletionDate', 'priority']);
  const safeSortField = allowedSorts.has(String(sortBy)) ? String(sortBy) : 'createdAt';
  const sortDirection = sortOrder === 'asc' ? 1 : -1;

  const projectQuery = Project.find(query)
    .populate('leader', 'name email profileImage specialization')
    .populate('teamMembers', 'name email profileImage specialization')
    .populate('client', 'name company email')
    .populate('createdBy', 'name role')
    .sort({ [safeSortField]: sortDirection })
    .skip(skip)
    .limit(limitNum);

  const [projects, total] = await Promise.all([projectQuery, Project.countDocuments(query)]);

  res.json({
    success: true,
    data: {
      projects,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    },
  });
});

export const createProject = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const projectId = await generateNextProjectId();
  const slug = await ensureUniqueSlug(req.body.slug || req.body.name);
  const isLeaderCreator = req.user!.role === 'leader';

  const requestedPublicConfig = !isLeaderCreator ? req.body.publicConfig : undefined;
  const shouldPublish =
    !isLeaderCreator &&
    (req.body.publicVisibility === 'public' || Boolean(requestedPublicConfig?.isPublished));

  const payload: Record<string, any> = {
    ...req.body,
    projectId,
    slug,
    clientName: req.body.clientName || 'Rivyant Showcase',
    client: isLeaderCreator ? undefined : req.body.client || undefined,
    leader: isLeaderCreator ? req.user!._id : req.body.leader || null,
    publicVisibility: shouldPublish ? 'public' : isLeaderCreator ? 'private' : req.body.publicVisibility || 'private',
    startDate: req.body.startDate || undefined,
    expectedCompletionDate: req.body.expectedCompletionDate || undefined,
    actualCompletionDate: req.body.actualCompletionDate || undefined,
    createdBy: req.user!._id,
    updatedBy: req.user!._id,
  };

  if (isLeaderCreator) {
    delete payload.publicConfig;
  } else if (shouldPublish || requestedPublicConfig) {
    const thumb = requestedPublicConfig?.thumbnail || payload.images?.[0] || '';
    const liveUrl = requestedPublicConfig?.liveUrl || payload.hosting?.productionUrl || '';
    if (thumb && (!payload.images || payload.images.length === 0)) {
      payload.images = [thumb];
    }
    if (liveUrl && !payload.hosting?.productionUrl) {
      payload.hosting = { ...(payload.hosting || {}), productionUrl: liveUrl };
    }
    payload.publicConfig = {
      isPublished: shouldPublish,
      publicTitle: requestedPublicConfig?.publicTitle || payload.name,
      publicDescription: requestedPublicConfig?.publicDescription || payload.description,
      thumbnail: thumb,
      galleryImages: requestedPublicConfig?.galleryImages || [],
      caseStudy: requestedPublicConfig?.caseStudy || '',
      showClientName: Boolean(requestedPublicConfig?.showClientName),
      publicClientName: requestedPublicConfig?.publicClientName || payload.clientName,
      showProgress: Boolean(requestedPublicConfig?.showProgress),
      showLeader: Boolean(requestedPublicConfig?.showLeader),
      publicTeamCredits: requestedPublicConfig?.publicTeamCredits || [],
      liveUrl,
      publicGithubUrl: requestedPublicConfig?.publicGithubUrl || '',
      publishedAt: shouldPublish ? new Date() : undefined,
    };
  }

  if (req.body.hosting) {
    payload.hosting = {
      ...req.body.hosting,
      domainExpiryDate: req.body.hosting.domainExpiryDate || null,
      hostingExpiryDate: req.body.hosting.hostingExpiryDate || null,
    };
  }

  const project = await Project.create(payload);
  await evaluateAndNotifyProjectExpiry(project);

  await recordActivity({
    userId: req.user!._id,
    action: 'PROJECT_CREATED',
    entityType: 'Project',
    entityId: project._id,
    summary: `Created project ${project.projectId}: ${project.name}${isLeaderCreator ? ` (by Leader ${req.user!.name})` : ''}`,
  });

  if (isLeaderCreator) {
    await notifyAllAdmins(
      'project_updated',
      'New Project Created by Team Leader',
      `${req.user!.name} added a new project: ${project.name} (${project.projectId}).`,
      `/admin/projects/${project._id}`
    );
  } else if (project.leader) {
    const leaderUser = await User.findById(project.leader).select('name email');
    if (leaderUser) {
      await createNotification({
        recipientId: leaderUser._id,
        type: 'project_assigned',
        title: 'New Project Assigned',
        message: `You have been assigned as Team Leader for ${project.name} (${project.projectId}).`,
        link: `/leader/projects/${project._id}`,
      });
      await sendEmailNotification({
        to: leaderUser.email,
        subject: `Rivyant Project Assignment: ${project.name}`,
        html: `<p>Hello ${leaderUser.name},</p><p>You have been assigned as the Team Leader for <strong>${project.name}</strong> (${project.projectId}).</p>`,
      });
    }
  }

  const populated = await Project.findById(project._id)
    .populate('leader', 'name email profileImage specialization')
    .populate('teamMembers', 'name email profileImage specialization')
    .populate('client', 'name company email')
    .populate('createdBy', 'name role');

  res.status(201).json({
    success: true,
    message: 'Project created successfully.',
    data: { project: populated },
  });
});

export const getProjectById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id);
  await ensureProjectAccess(id, req.user);

  const projectQuery = Project.findById(id)
    .populate('leader', 'name email phone profileImage specialization skills')
    .populate('teamMembers', 'name email profileImage specialization role')
    .populate('client', 'name company email phone website')
    .populate('createdBy', 'name role');

  const [project, milestones, tasks, updates, files, activities] = await Promise.all([
    projectQuery,
    Milestone.find({ project: id }).sort({ dueDate: 1, createdAt: 1 }),
    Task.find({ project: id })
      .populate('assignedMember', 'name email profileImage')
      .populate('assignedLeader', 'name email')
      .sort({ createdAt: -1 }),
    ProjectUpdate.find({ project: id })
      .populate('author', 'name role profileImage')
      .sort({ updateDate: -1 }),
    ProjectFile.find({ project: id })
      .populate('uploadedBy', 'name role')
      .sort({ createdAt: -1 }),
    ActivityLog.find({ entityType: 'Project', entityId: id })
      .populate('user', 'name role')
      .sort({ createdAt: -1 })
      .limit(30),
  ]);

  res.json({
    success: true,
    data: {
      project,
      milestones,
      tasks,
      updates,
      files,
      activities,
    },
  });
});

export const updateProject = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const existing = await ensureProjectAccess(String(req.params.id), req.user);
  const previousLeader = existing.leader ? existing.leader.toString() : null;

  const updates: Record<string, any> = { ...req.body, updatedBy: req.user!._id };

  if (req.user!.role !== 'admin') {
    // Leaders cannot reassign leader, publish publicly, archive, or change system IDs
    const restrictedFields = [
      'leader',
      'client',
      'publicVisibility',
      'publicConfig',
      'isArchived',
      'projectId',
      'slug',
    ];
    for (const field of restrictedFields) {
      delete updates[field];
    }
  } else {
    if (updates.client === '') updates.client = null;
    if (updates.leader === '') updates.leader = null;
  }

  if (updates.startDate === '') updates.startDate = null;
  if (updates.expectedCompletionDate === '') updates.expectedCompletionDate = null;
  if (updates.actualCompletionDate === '') updates.actualCompletionDate = null;

  if (updates.hosting) {
    const existingHosting: Record<string, any> =
      typeof (existing.hosting as any)?.toObject === 'function'
        ? (existing.hosting as any).toObject()
        : existing.hosting || {};
    const nextHosting: Record<string, any> = {
      ...existingHosting,
      ...updates.hosting,
    };
    if (nextHosting.domainExpiryDate === '') nextHosting.domainExpiryDate = null;
    if (nextHosting.hostingExpiryDate === '') nextHosting.hostingExpiryDate = null;

    // Reset expiry alert thresholds if expiry dates were pushed past 30 days
    if (updates.hosting.domainExpiryDate !== undefined) {
      const { threshold } = getExpiryThreshold(nextHosting.domainExpiryDate);
      if (threshold === null) nextHosting.lastDomainAlertThreshold = null;
    }
    if (updates.hosting.hostingExpiryDate !== undefined) {
      const { threshold } = getExpiryThreshold(nextHosting.hostingExpiryDate);
      if (threshold === null) nextHosting.lastHostingAlertThreshold = null;
    }
    updates.hosting = nextHosting;
  }

  if (req.user!.role === 'admin' && (updates.publicVisibility !== undefined || updates.publicConfig)) {
    const existingPublicConfig: Record<string, any> =
      typeof (existing.publicConfig as any)?.toObject === 'function'
        ? (existing.publicConfig as any).toObject()
        : existing.publicConfig || {};
    const incomingPublicConfig =
      updates.publicConfig && typeof updates.publicConfig === 'object' ? updates.publicConfig : {};
    const mergedPublicConfig: Record<string, any> = {
      ...existingPublicConfig,
      ...incomingPublicConfig,
    };

    if (updates.publicVisibility !== undefined) {
      const isNowPublic = updates.publicVisibility === 'public';
      mergedPublicConfig.isPublished = isNowPublic;
      if (isNowPublic && !mergedPublicConfig.publishedAt) {
        mergedPublicConfig.publishedAt = new Date();
      }
      if (isNowPublic && !mergedPublicConfig.publicTitle) {
        mergedPublicConfig.publicTitle = updates.name || existing.name;
      }
      if (isNowPublic && !mergedPublicConfig.publicDescription) {
        mergedPublicConfig.publicDescription = updates.description || existing.description;
      }
    }
    updates.publicConfig = mergedPublicConfig;
  }

  const project = await Project.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  })
    .populate('leader', 'name email profileImage specialization')
    .populate('teamMembers', 'name email profileImage specialization')
    .populate('client', 'name company email');

  if (project) {
    await evaluateAndNotifyProjectExpiry(project);
  }

  await recordActivity({
    userId: req.user!._id,
    action: 'PROJECT_UPDATED',
    entityType: 'Project',
    entityId: existing._id,
    summary: `Updated project ${existing.projectId}: ${existing.name}`,
  });

  // Notify newly assigned leader
  const newLeader = project?.leader ? (project.leader as any)._id.toString() : null;
  if (req.user!.role === 'admin' && newLeader && newLeader !== previousLeader) {
    await createNotification({
      recipientId: newLeader,
      type: 'project_assigned',
      title: 'Project Assigned to You',
      message: `You have been assigned to lead ${project!.name} (${project!.projectId}).`,
      link: `/leader/projects/${project!._id}`,
    });
    const leaderEmail = (project!.leader as any).email;
    if (leaderEmail) {
      await sendEmailNotification({
        to: leaderEmail,
        subject: `Rivyant Project Assignment: ${project!.name}`,
        html: `<p>You have been assigned as Team Leader for <strong>${project!.name}</strong>.</p>`,
      });
    }
  }

  res.json({
    success: true,
    message: 'Project updated successfully.',
    data: { project },
  });
});

export const deleteProject = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new ApiError(404, 'Project not found.');

  await Promise.all([
    Task.deleteMany({ project: project._id }),
    Milestone.deleteMany({ project: project._id }),
    ProjectUpdate.deleteMany({ project: project._id }),
    ProjectFile.deleteMany({ project: project._id }),
    project.deleteOne(),
  ]);

  await recordActivity({
    userId: req.user!._id,
    action: 'PROJECT_DELETED',
    entityType: 'Project',
    entityId: String(req.params.id),
    summary: `Deleted project ${project.projectId}: ${project.name}`,
  });

  res.json({ success: true, message: 'Project and associated data deleted successfully.' });
});

export const publishProject = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new ApiError(404, 'Project not found.');

  const {
    isPublished,
    slug,
    publicTitle,
    publicDescription,
    thumbnail,
    galleryImages,
    caseStudy,
    showClientName,
    publicClientName,
    showProgress,
    showLeader,
    publicTeamCredits,
    liveUrl,
    publicGithubUrl,
    category,
    technologies,
    actualCompletionDate,
  } = req.body;

  if (slug) {
    project.slug = await ensureUniqueSlug(slug, project._id.toString());
  }
  if (category) project.category = category;
  if (technologies) project.technologies = technologies;
  if (actualCompletionDate !== undefined) {
    project.actualCompletionDate = actualCompletionDate ? new Date(actualCompletionDate) : undefined;
  }

  project.publicVisibility = isPublished ? 'public' : 'private';
  project.publicConfig = {
    ...project.publicConfig,
    isPublished,
    publicTitle: publicTitle ?? project.publicConfig?.publicTitle ?? project.name,
    publicDescription: publicDescription ?? project.publicConfig?.publicDescription ?? project.description,
    thumbnail: thumbnail ?? project.publicConfig?.thumbnail ?? project.images?.[0] ?? '',
    galleryImages: galleryImages ?? project.publicConfig?.galleryImages ?? [],
    caseStudy: caseStudy ?? project.publicConfig?.caseStudy ?? '',
    showClientName: showClientName ?? project.publicConfig?.showClientName ?? false,
    publicClientName: publicClientName ?? project.publicConfig?.publicClientName ?? project.clientName,
    showProgress: showProgress ?? project.publicConfig?.showProgress ?? false,
    showLeader: showLeader ?? project.publicConfig?.showLeader ?? false,
    publicTeamCredits: publicTeamCredits ?? project.publicConfig?.publicTeamCredits ?? [],
    liveUrl: liveUrl ?? project.publicConfig?.liveUrl ?? project.hosting?.productionUrl ?? '',
    publicGithubUrl: publicGithubUrl ?? project.publicConfig?.publicGithubUrl ?? '',
    publishedAt: isPublished ? project.publicConfig?.publishedAt || new Date() : undefined,
  };
  project.updatedBy = req.user!._id;

  await project.save();

  await recordActivity({
    userId: req.user!._id,
    action: isPublished ? 'PROJECT_PUBLISHED' : 'PROJECT_UNPUBLISHED',
    entityType: 'Project',
    entityId: project._id,
    summary: isPublished
      ? `Published ${project.name} to public showcase (/projects/${project.slug})`
      : `Unpublished ${project.name} from public showcase`,
  });

  res.json({
    success: true,
    message: isPublished
      ? 'Project published to the public Rivyant showcase.'
      : 'Project unpublished from the public showcase.',
    data: { project },
  });
});

export const requestProjectCompletion = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const project = await ensureProjectAccess(String(req.params.id), req.user);
  project.completionRequested = true;
  project.completionRequestedAt = new Date();
  project.status = 'Testing';
  await project.save();

  await recordActivity({
    userId: req.user!._id,
    action: 'COMPLETION_REQUESTED',
    entityType: 'Project',
    entityId: project._id,
    summary: `${req.user!.name} submitted ${project.name} for completion review`,
  });

  await notifyAllAdmins(
    'project_completion_request',
    'Project Completion Review Requested',
    `${req.user!.name} submitted ${project.name} (${project.projectId}) for completion review.`,
    `/admin/projects/${project._id}`,
    `Completion Review Requested: ${project.name}`,
    `<p>Team Leader <strong>${req.user!.name}</strong> has submitted <strong>${project.name}</strong> (${project.projectId}) for completion review.</p>`
  );

  res.json({
    success: true,
    message: 'Project submitted for admin completion review.',
    data: { project },
  });
});

// Milestones
export const getMilestones = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  await ensureProjectAccess(String(req.params.id), req.user);
  const milestones = await Milestone.find({ project: req.params.id }).sort({ dueDate: 1, createdAt: 1 });
  res.json({ success: true, data: { milestones } });
});

export const createMilestone = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const project = await ensureProjectAccess(String(req.params.id), req.user);
  const milestone = await Milestone.create({
    ...req.body,
    project: project._id,
    dueDate: req.body.dueDate || undefined,
    createdBy: req.user!._id,
  });

  await recordActivity({
    userId: req.user!._id,
    action: 'MILESTONE_CREATED',
    entityType: 'Project',
    entityId: project._id,
    summary: `Added milestone "${milestone.title}" to ${project.name}`,
  });

  res.status(201).json({ success: true, message: 'Milestone added.', data: { milestone } });
});

export const updateMilestone = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const milestone = await Milestone.findById(req.params.milestoneId);
  if (!milestone) throw new ApiError(404, 'Milestone not found.');
  await ensureProjectAccess(milestone.project.toString(), req.user);

  if (req.body.status === 'Completed' && milestone.status !== 'Completed') {
    req.body.completedAt = new Date();
  }
  Object.assign(milestone, req.body);
  await milestone.save();

  res.json({ success: true, message: 'Milestone updated.', data: { milestone } });
});

export const deleteMilestone = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const milestone = await Milestone.findById(req.params.milestoneId);
  if (!milestone) throw new ApiError(404, 'Milestone not found.');
  await ensureProjectAccess(milestone.project.toString(), req.user);
  await milestone.deleteOne();
  res.json({ success: true, message: 'Milestone deleted.' });
});

// Project Updates
export const getProjectUpdates = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  await ensureProjectAccess(String(req.params.id), req.user);
  const updates = await ProjectUpdate.find({ project: req.params.id })
    .populate('author', 'name role profileImage')
    .sort({ updateDate: -1 });
  res.json({ success: true, data: { updates } });
});

export const createProjectUpdate = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const project = await ensureProjectAccess(String(req.params.id), req.user);

  const isApprovedForPublic =
    req.user!.role === 'admin' ? Boolean(req.body.isApprovedForPublic) : false;

  const update = await ProjectUpdate.create({
    project: project._id,
    author: req.user!._id,
    title: req.body.title,
    description: req.body.description,
    progressPercentage: req.body.progressPercentage,
    currentStatus: req.body.currentStatus,
    images: req.body.images || [],
    isApprovedForPublic,
    updateDate: new Date(),
  });

  // Sync project progress & status if changed
  project.progress = req.body.progressPercentage;
  if (
    ['Planning', 'Not Started', 'In Progress', 'On Hold', 'Testing', 'Completed', 'Cancelled'].includes(
      req.body.currentStatus
    )
  ) {
    project.status = req.body.currentStatus;
  }
  await project.save();

  await recordActivity({
    userId: req.user!._id,
    action: 'PROJECT_UPDATE_POSTED',
    entityType: 'Project',
    entityId: project._id,
    summary: `Posted update "${update.title}" on ${project.name} (${update.progressPercentage}%)`,
  });

  if (req.user!.role === 'leader') {
    await notifyAllAdmins(
      'project_updated',
      'New Project Update Posted',
      `${req.user!.name} posted an update on ${project.name}: "${update.title}" (${update.progressPercentage}%).`,
      `/admin/projects/${project._id}`
    );
  }

  const populated = await ProjectUpdate.findById(update._id).populate('author', 'name role profileImage');
  res.status(201).json({ success: true, message: 'Project update posted.', data: { update: populated } });
});

export const toggleUpdatePublicApproval = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const update = await ProjectUpdate.findById(req.params.updateId);
  if (!update) throw new ApiError(404, 'Project update not found.');

  update.isApprovedForPublic = Boolean(req.body.isApprovedForPublic);
  await update.save();

  res.json({
    success: true,
    message: update.isApprovedForPublic
      ? 'Update approved for public project page.'
      : 'Update hidden from public project page.',
    data: { update },
  });
});

export const triggerProjectExpiryCheck = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const result = await scanExpiryAlerts(
      req.user!.role === 'leader' ? { leaderId: req.user!._id } : undefined
    );

    res.json({
      success: true,
      message:
        result.alertsTriggered > 0
          ? `Found ${result.alertsTriggered} new domain/hosting expiry alert(s).`
          : 'All tracked domains and hosting renewals are up to date.',
      data: result,
    });
  }
);
