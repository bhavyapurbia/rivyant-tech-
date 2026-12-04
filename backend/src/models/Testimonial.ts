import mongoose, { Document, Schema } from 'mongoose';

export interface ITestimonial extends Document {
  authorName: string;
  authorRole: string;
  company: string;
  avatarUrl?: string;
  quote: string;
  rating: number;
  projectName?: string;
  isApproved: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const testimonialSchema = new Schema<ITestimonial>(
  {
    authorName: { type: String, required: true, trim: true, maxlength: 120 },
    authorRole: { type: String, required: true, trim: true, maxlength: 120 },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    avatarUrl: { type: String, trim: true },
    quote: { type: String, required: true, trim: true, maxlength: 1200 },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    projectName: { type: String, trim: true },
    isApproved: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Testimonial = mongoose.model<ITestimonial>('Testimonial', testimonialSchema);
