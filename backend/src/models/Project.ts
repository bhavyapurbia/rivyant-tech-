import mongoose, { Document, Schema, Types } from 'mongoose';

export type ProjectCategory =
  | 'Websites'
  | 'Applications'
  | 'E-Commerce'
  | 'UI/UX'
  | 'Software';

export type ProjectStatus =
  | 'Planning'
  | 'Not Started'
  | 'In Progress'
  | 'On Hold'
  | 'Testing'
  | 'Completed'
  | 'Cancelled';

export type ProjectPriority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type PublicVisibility = 'private' | 'internal' | 'public';

export interface IProject extends Document {
  projectId: string;
  name: string;
  slug: string;
  description: string;
  client?: Types.ObjectId;
  clientName: string;
  clientContact?: string;
  ownerPhone?: string;
  ownerEmail?: string;
  ownerCity?: string;
  ownerBusiness?: string;
  developerDetails?: string;
  billingStatus?: 'Pending' | 'Advance Paid' | 'Partially Paid' | 'Fully Paid';
  amountPaid?: string;
  category: ProjectCategory;
  projectType?: string;
  startDate?: Date;
  expectedCompletionDate?: Date;
  actualCompletionDate?: Date;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number;
  leader?: Types.ObjectId | null;
  teamMembers: Types.ObjectId[];
  technologies: string[];
  frontendTech?: string;
  backendTech?: string;
  databaseTech?: string;
  hosting: {
    provider?: string;
    platform?: string;
    productionUrl?: string;
    stagingUrl?: string;
    domainName?: string;
    domainRegistrar?: string;
    domainExpiryDate?: Date | null;
    hostingExpiryDate?: Date | null;
    sslStatus?: 'Active' | 'Expiring Soon' | 'Expired' | 'Not Configured';
    autoRenew?: boolean;
    deploymentNotes?: string;
    lastDomainAlertThreshold?: number | null;
    lastHostingAlertThreshold?: number | null;
  };
  repositoryUrl?: string;
  budget?: string;
  internalNotes?: string;
  images: string[];
  isArchived: boolean;
  completionRequested: boolean;
  completionRequestedAt?: Date;
  publicVisibility: PublicVisibility;
  publicConfig: {
    isPublished: boolean;
    publicTitle?: string;
    publicDescription?: string;
    thumbnail?: string;
    galleryImages: string[];
    caseStudy?: string;
    showClientName: boolean;
    publicClientName?: string;
    showProgress: boolean;
    showLeader: boolean;
    publicTeamCredits: string[];
    liveUrl?: string;
    publicGithubUrl?: string;
    publishedAt?: Date;
  };
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    projectId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    client: { type: Schema.Types.ObjectId, ref: 'Client', index: true },
    clientName: { type: String, required: true, trim: true, maxlength: 160 },
    clientContact: { type: String, trim: true, maxlength: 240 },
    ownerPhone: { type: String, trim: true, maxlength: 60 },
    ownerEmail: { type: String, trim: true, lowercase: true, maxlength: 160 },
    ownerCity: { type: String, trim: true, maxlength: 120 },
    ownerBusiness: { type: String, trim: true, maxlength: 180 },
    developerDetails: { type: String, trim: true, maxlength: 1500 },
    billingStatus: {
      type: String,
      enum: ['Pending', 'Advance Paid', 'Partially Paid', 'Fully Paid'],
      default: 'Pending',
    },
    amountPaid: { type: String, trim: true, maxlength: 80 },
    category: {
      type: String,
      enum: ['Websites', 'Applications', 'E-Commerce', 'UI/UX', 'Software'],
      default: 'Websites',
      index: true,
    },
    projectType: { type: String, trim: true, maxlength: 120 },
    startDate: { type: Date },
    expectedCompletionDate: { type: Date },
    actualCompletionDate: { type: Date },
    status: {
      type: String,
      enum: ['Planning', 'Not Started', 'In Progress', 'On Hold', 'Testing', 'Completed', 'Cancelled'],
      default: 'Planning',
      index: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
      index: true,
    },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    leader: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    teamMembers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    technologies: { type: [String], default: [] },
    frontendTech: { type: String, trim: true },
    backendTech: { type: String, trim: true },
    databaseTech: { type: String, trim: true },
    hosting: {
      provider: { type: String, trim: true },
      platform: { type: String, trim: true },
      productionUrl: { type: String, trim: true },
      stagingUrl: { type: String, trim: true },
      domainName: { type: String, trim: true },
      domainRegistrar: { type: String, trim: true },
      domainExpiryDate: { type: Date, default: null, index: true },
      hostingExpiryDate: { type: Date, default: null, index: true },
      sslStatus: {
        type: String,
        enum: ['Active', 'Expiring Soon', 'Expired', 'Not Configured'],
        default: 'Active',
      },
      autoRenew: { type: Boolean, default: false },
      deploymentNotes: { type: String, trim: true, maxlength: 2000 },
      lastDomainAlertThreshold: { type: Number, default: null },
      lastHostingAlertThreshold: { type: Number, default: null },
    },
    repositoryUrl: { type: String, trim: true },
    budget: { type: String, trim: true },
    internalNotes: { type: String, trim: true, maxlength: 4000 },
    images: { type: [String], default: [] },
    isArchived: { type: Boolean, default: false, index: true },
    completionRequested: { type: Boolean, default: false },
    completionRequestedAt: { type: Date },
    publicVisibility: {
      type: String,
      enum: ['private', 'internal', 'public'],
      default: 'private',
      index: true,
    },
    publicConfig: {
      isPublished: { type: Boolean, default: false, index: true },
      publicTitle: { type: String, trim: true, maxlength: 180 },
      publicDescription: { type: String, trim: true, maxlength: 5000 },
      thumbnail: { type: String, trim: true },
      galleryImages: { type: [String], default: [] },
      caseStudy: { type: String, trim: true, maxlength: 15000 },
      showClientName: { type: Boolean, default: false },
      publicClientName: { type: String, trim: true, maxlength: 160 },
      showProgress: { type: Boolean, default: false },
      showLeader: { type: Boolean, default: false },
      publicTeamCredits: { type: [String], default: [] },
      liveUrl: { type: String, trim: true },
      publicGithubUrl: { type: String, trim: true },
      publishedAt: { type: Date },
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

projectSchema.index({ name: 'text', projectId: 'text', clientName: 'text', technologies: 'text' });

export const Project = mongoose.model<IProject>('Project', projectSchema);
