import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IClient extends Document {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  website?: string;
  address?: string;
  notes?: string;
  status: 'Active' | 'Past' | 'Prospect';
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const clientSchema = new Schema<IClient>(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    company: { type: String, trim: true, maxlength: 140 },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true },
    website: { type: String, trim: true },
    address: { type: String, trim: true },
    notes: { type: String, trim: true, maxlength: 3000 },
    status: { type: String, enum: ['Active', 'Past', 'Prospect'], default: 'Active' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

clientSchema.index({ name: 'text', company: 'text', email: 'text' });

export const Client = mongoose.model<IClient>('Client', clientSchema);
