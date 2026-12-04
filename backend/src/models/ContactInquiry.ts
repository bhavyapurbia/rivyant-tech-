import mongoose, { Document, Schema, Types } from 'mongoose';

export type InquiryStatus = 'New' | 'In Review' | 'Contacted' | 'Converted' | 'Archived';

export interface IContactInquiry extends Document {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  serviceInterestedIn: string;
  budgetRange?: string;
  message: string;
  status: InquiryStatus;
  adminNotes?: string;
  client?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const contactInquirySchema = new Schema<IContactInquiry>(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    company: { type: String, trim: true },
    serviceInterestedIn: { type: String, required: true, trim: true },
    budgetRange: { type: String, trim: true },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    status: {
      type: String,
      enum: ['New', 'In Review', 'Contacted', 'Converted', 'Archived'],
      default: 'New',
      index: true,
    },
    adminNotes: { type: String, trim: true, maxlength: 2000 },
    client: { type: Schema.Types.ObjectId, ref: 'Client' },
  },
  { timestamps: true }
);

export const ContactInquiry = mongoose.model<IContactInquiry>('ContactInquiry', contactInquirySchema);
