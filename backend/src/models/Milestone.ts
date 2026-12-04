import mongoose, { Document, Schema, Types } from 'mongoose';

export type MilestoneStatus = 'Pending' | 'In Progress' | 'Completed';

export interface IMilestone extends Document {
  project: Types.ObjectId;
  title: string;
  description?: string;
  dueDate?: Date;
  status: MilestoneStatus;
  completedAt?: Date;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const milestoneSchema = new Schema<IMilestone>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, trim: true, maxlength: 1500 },
    dueDate: { type: Date },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Completed'],
      default: 'Pending',
      index: true,
    },
    completedAt: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const Milestone = mongoose.model<IMilestone>('Milestone', milestoneSchema);
