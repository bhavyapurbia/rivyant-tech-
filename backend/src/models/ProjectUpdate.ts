import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IProjectUpdate extends Document {
  project: Types.ObjectId;
  author: Types.ObjectId;
  title: string;
  description: string;
  progressPercentage: number;
  currentStatus: string;
  images: string[];
  isApprovedForPublic: boolean;
  updateDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const projectUpdateSchema = new Schema<IProjectUpdate>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    progressPercentage: { type: Number, min: 0, max: 100, default: 0 },
    currentStatus: { type: String, required: true, trim: true },
    images: { type: [String], default: [] },
    isApprovedForPublic: { type: Boolean, default: false, index: true },
    updateDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const ProjectUpdate = mongoose.model<IProjectUpdate>('ProjectUpdate', projectUpdateSchema);
