import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IMediaAsset extends Document {
  storedName: string;
  originalName: string;
  mimeType: string;
  size: number;
  visibility: 'public' | 'private';
  data: Buffer;
  uploadedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const mediaAssetSchema = new Schema<IMediaAsset>(
  {
    storedName: { type: String, required: true, unique: true, index: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true, default: 'application/octet-stream' },
    size: { type: Number, required: true },
    visibility: { type: String, enum: ['public', 'private'], required: true, index: true },
    data: { type: Buffer, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const MediaAsset = mongoose.model<IMediaAsset>('MediaAsset', mediaAssetSchema);
