import { Types } from 'mongoose';
import { ActivityLog } from '../models/ActivityLog';

interface LogParams {
  userId?: string | Types.ObjectId;
  action: string;
  entityType: 'Project' | 'User' | 'Task' | 'Client' | 'Inquiry' | 'Service' | 'Plan' | 'Settings' | 'Testimonial';
  entityId?: string | Types.ObjectId;
  summary: string;
  details?: Record<string, unknown>;
}

export const recordActivity = async (params: LogParams): Promise<void> => {
  try {
    await ActivityLog.create({
      user: params.userId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId ? params.entityId.toString() : undefined,
      summary: params.summary,
      details: params.details,
    });
  } catch (err) {
    console.error('[AuditLog Error]', err);
  }
};
