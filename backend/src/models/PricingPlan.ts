import mongoose, { Document, Schema } from 'mongoose';

export interface IPricingPlan extends Document {
  name: string;
  subtitle: string;
  priceLabel: string;
  billingCycle?: string;
  description?: string;
  features: string[];
  isFeatured: boolean;
  isActive: boolean;
  ctaText: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const pricingPlanSchema = new Schema<IPricingPlan>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    subtitle: { type: String, required: true, trim: true, maxlength: 200 },
    priceLabel: { type: String, required: true, trim: true, maxlength: 80 },
    billingCycle: { type: String, trim: true, default: 'Per project' },
    description: { type: String, trim: true, maxlength: 500 },
    features: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
    ctaText: { type: String, default: 'Get Started' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const PricingPlan = mongoose.model<IPricingPlan>('PricingPlan', pricingPlanSchema);
