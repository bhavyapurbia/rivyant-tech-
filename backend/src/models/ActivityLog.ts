import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IActivityLog extends Document {
  user?: Types.ObjectId;
  action: string;
  entityType: 'Project' | 'User' | 'Task' | 'Client' | 'Inquiry' | 'Service' | 'Plan' | 'Settings' | 'Testimonial';
  entityId?: string;
  summary: string;
  details?: Record<string, unknown>;
  createdAt: Date;
}

const activityLogSchema = new Schema<IActivityLog>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    action: { type: String, required: true, index: true },
    entityType: {
      type: String,
      enum: ['Project', 'User', 'Task', 'Client', 'Inquiry', 'Service', 'Plan', 'Settings', 'Testimonial'],
      required: true,
      index: true,
    },
    entityId: { type: String, index: true },
    summary: { type: String, required: true, maxlength: 400 },
    details: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

activityLogSchema.index({ createdAt: -1 });

export const ActivityLog = mongoose.model<IActivityLog>('ActivityLog', activityLogSchema);
