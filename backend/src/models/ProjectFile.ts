import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IProjectFile extends Document {
  project: Types.ObjectId;
  task?: Types.ObjectId;
  uploadedBy: Types.ObjectId;
  originalName: string;
  storedName: string;
  storageDriver: string;
  url: string;
  mimeType: string;
  size: number;
  category: 'document' | 'design' | 'image' | 'attachment';
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const projectFileSchema = new Schema<IProjectFile>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    task: { type: Schema.Types.ObjectId, ref: 'Task' },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    originalName: { type: String, required: true },
    storedName: { type: String, required: true },
    storageDriver: { type: String, default: 'local' },
    url: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    category: {
      type: String,
      enum: ['document', 'design', 'image', 'attachment'],
      default: 'document',
    },
    isPublic: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const ProjectFile = mongoose.model<IProjectFile>('ProjectFile', projectFileSchema);
