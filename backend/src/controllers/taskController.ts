import { Response } from 'express';
import { Task } from '../models/Task';
import { Project } from '../models/Project';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiError, asyncHandler } from '../utils/apiError';
import { ensureProjectAccess } from './projectController';
import { recordActivity } from '../services/auditService';
import { createNotification, notifyAllAdmins } from '../services/notificationService';

export const getTasks = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { project, status, priority, assignedMember, search } = req.query;
  const query: Record<string, any> = {};

  if (req.user!.role === 'leader') {
    const leaderProjects = await Project.find({ leader: req.user!._id }).select('_id');
    const leaderProjectIds = leaderProjects.map((p) => p._id);
    if (project && project !== 'all') {
      const hasAccess = leaderProjectIds.some((id) => id.toString() === String(project));
      if (!hasAccess) {
        throw new ApiError(403, 'You do not have permission to view tasks for this project.');
      }
      query.project = project;
    } else {
      query.project = { $in: leaderProjectIds };
    }
  } else if (project && project !== 'all') {
    query.project = project;
  }

  if (status && status !== 'all') query.status = status;
  if (priority && priority !== 'all') query.priority = priority;
  if (assignedMember && assignedMember !== 'all') query.assignedMember = assignedMember;

  if (search && typeof search === 'string' && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ title: regex }, { description: regex }];
  }

  const tasks = await Task.find(query)
    .populate('project', 'name projectId status')
    .populate('assignedMember', 'name email profileImage')
    .populate('assignedLeader', 'name email')
    .populate('createdBy', 'name role')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: { tasks } });
});

export const createTask = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const project = await ensureProjectAccess(req.body.project, req.user);

  const task = await Task.create({
    ...req.body,
    assignedMember: req.body.assignedMember || null,
    assignedLeader: req.body.assignedLeader || project.leader || null,
    dueDate: req.body.dueDate || undefined,
    createdBy: req.user!._id,
  });

  await recordActivity({
    userId: req.user!._id,
    action: 'TASK_CREATED',
    entityType: 'Task',
    entityId: task._id,
    summary: `Created task "${task.title}" in ${project.name}`,
  });

  if (task.assignedMember) {
    await createNotification({
      recipientId: task.assignedMember,
      type: 'task_assigned',
      title: 'New Task Assigned',
      message: `You were assigned "${task.title}" on ${project.name}.`,
      link: `/leader/tasks`,
    });
  }

  if (req.user!.role === 'leader') {
    await notifyAllAdmins(
      'task_updated',
      'New Project Task Created',
      `${req.user!.name} created task "${task.title}" on ${project.name}.`,
      `/admin/projects/${project._id}`
    );
  }

  const populated = await Task.findById(task._id)
    .populate('project', 'name projectId status')
    .populate('assignedMember', 'name email profileImage')
    .populate('assignedLeader', 'name email');

  res.status(201).json({ success: true, message: 'Task created.', data: { task: populated } });
});

export const updateTask = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found.');

  const project = await ensureProjectAccess(task.project.toString(), req.user);
  const wasCompleted = task.status === 'Completed';

  const updates = { ...req.body };
  if (updates.assignedMember === '') updates.assignedMember = null;
  if (updates.assignedLeader === '') updates.assignedLeader = null;
  if (updates.status === 'Completed' && !wasCompleted) {
    updates.completedAt = new Date();
  }

  const updated = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  })
    .populate('project', 'name projectId status')
    .populate('assignedMember', 'name email profileImage')
    .populate('assignedLeader', 'name email');

  if (!wasCompleted && updated?.status === 'Completed') {
    await recordActivity({
      userId: req.user!._id,
      action: 'TASK_COMPLETED',
      entityType: 'Task',
      entityId: updated._id,
      summary: `Completed task "${updated.title}" in ${project.name}`,
    });
  }

  res.json({ success: true, message: 'Task updated.', data: { task: updated } });
});

export const deleteTask = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found.');

  await ensureProjectAccess(task.project.toString(), req.user);
  await task.deleteOne();

  res.json({ success: true, message: 'Task deleted.' });
});
