import { Response } from 'express';
import { Notification } from '../models/Notification';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiError, asyncHandler } from '../utils/apiError';

export const getNotifications = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ recipient: req.user!._id }).sort({ createdAt: -1 }).limit(50),
    Notification.countDocuments({ recipient: req.user!._id, isRead: false }),
  ]);

  res.json({
    success: true,
    data: { notifications, unreadCount },
  });
});

export const markNotificationRead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user!._id },
    { isRead: true },
    { new: true }
  );
  if (!notification) {
    throw new ApiError(404, 'Notification not found.');
  }
  res.json({ success: true, data: { notification } });
});

export const markAllNotificationsRead = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    await Notification.updateMany({ recipient: req.user!._id, isRead: false }, { isRead: true });
    res.json({ success: true, message: 'All notifications marked as read.' });
  }
);
