import { Response } from 'express';
import { Project } from '../models/Project';
import { Task } from '../models/Task';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiError, asyncHandler } from '../utils/apiError';

export const getMemberOverview = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const memberId = req.user!._id;

  const [projects, tasks] = await Promise.all([
    Project.find({ teamMembers: memberId, isArchived: false })
      .select('projectId name category status priority progress expectedCompletionDate leader')
      .populate('leader', 'name email')
      .sort({ updatedAt: -1 }),
    Task.find({ assignedMember: memberId })
      .populate('project', 'name projectId')
      .sort({ dueDate: 1, createdAt: -1 }),
  ]);

  res.json({
    success: true,
    data: {
      projects,
      tasks,
    },
  });
});

export const updateMemberTaskStatus = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { status } = req.body;
    if (!['Todo', 'In Progress', 'Review', 'Completed'].includes(status)) {
      throw new ApiError(400, 'Invalid task status.');
    }

    const task = await Task.findOne({ _id: req.params.id, assignedMember: req.user!._id });
    if (!task) {
      throw new ApiError(404, 'Assigned task not found.');
    }

    task.status = status;
    if (status === 'Completed' && !task.completedAt) {
      task.completedAt = new Date();
    }
    await task.save();

    res.json({ success: true, message: 'Task status updated.', data: { task } });
  }
);
