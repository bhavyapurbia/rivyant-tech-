import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IWhyItem {
  iconName: string;
  title: string;
  description: string;
}

export interface IProcessStep {
  num: string;
  title: string;
  description: string;
}

export const DEFAULT_WHY_ITEMS: IWhyItem[] = [
  {
    iconName: 'Zap',
    title: 'Modern Technology',
    description: 'Built on proven, scalable stacks like React, TypeScript, Node.js, and cloud-native databases.',
  },
  {
    iconName: 'Layers',
    title: 'Transparent Process',
    description: 'Clear milestones, structured task tracking, and regular progress visibility from kickoff to launch.',
  },
  {
    iconName: 'Users',
    title: 'Skilled Team',
    description: 'Dedicated project leaders, architects, and designers aligned with your business goals.',
  },
  {
    iconName: 'Clock',
    title: 'Reliable Delivery',
    description: 'Disciplined sprint execution and automated testing so launches happen on schedule.',
  },
  {
    iconName: 'Sparkles',
    title: 'Client-Focused Solutions',
    description: 'Every interface and workflow is engineered around real user needs—never bloated templates.',
  },
  {
    iconName: 'HeartHandshake',
    title: 'Long-Term Support',
    description: 'Ongoing maintenance, security updates, and product evolution well after go-live.',
  },
];

export const DEFAULT_PROCESS_STEPS: IProcessStep[] = [
  { num: '01', title: 'Discovery', description: 'Aligning on business goals, users, and technical scope.' },
  { num: '02', title: 'Planning', description: 'Architecture blueprints, milestones, and sprint roadmap.' },
  { num: '03', title: 'UI/UX Design', description: 'Clean, accessible wireframes and modern design systems.' },
  { num: '04', title: 'Development', description: 'Modular frontend, secure APIs, and database engineering.' },
  { num: '05', title: 'Testing', description: 'Cross-device QA, security checks, and performance tuning.' },
  { num: '06', title: 'Deployment', description: 'Zero-downtime production rollout and monitoring.' },
  { num: '07', title: 'Maintenance', description: 'Continuous updates, backups, and feature scaling.' },
];

export interface ISiteSettings extends Document {
  singletonKey: string;
  companyName: string;
  tagline: string;
  logoUrl?: string;
  heroImageUrl?: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber?: string;
  whatsappCommunityUrl?: string;
  address: string;
  socialLinks: {
    linkedin?: string;
    github?: string;
    twitter?: string;
    instagram?: string;
  };
  defaultTheme: 'light' | 'dark';
  defaultProjectVisibility: 'private' | 'internal' | 'public';
  heroTitle: string;
  heroSubtitle: string;
  aboutSummary: string;
  aboutMission: string;
  whyItems: IWhyItem[];
  processSteps: IProcessStep[];
  emailNotificationsEnabled: boolean;
  notifyOnNewInquiry: boolean;
  notifyOnLeaderRegistration: boolean;
  updatedBy?: Types.ObjectId;
  updatedAt: Date;
}

const whyItemSchema = new Schema<IWhyItem>(
  {
    iconName: { type: String, default: 'Zap' },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const processStepSchema = new Schema<IProcessStep>(
  {
    num: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const siteSettingsSchema = new Schema<ISiteSettings>(
  {
    singletonKey: { type: String, default: 'nexorvy_main', unique: true },
    companyName: { type: String, default: 'Rivyant' },
    tagline: { type: String, default: 'Technology & Digital Solutions' },
    logoUrl: { type: String, default: '' },
    heroImageUrl: { type: String, default: '' },
    contactEmail: { type: String, default: 'rivyanttech@gmail.com' },
    contactPhone: { type: String, default: '+91 9660277327' },
    whatsappNumber: { type: String, default: '+91 9660277327' },
    whatsappCommunityUrl: {
      type: String,
      default: 'https://whatsapp.com/channel/0029Vb9G7487NoZydsuOwY2W',
    },
    address: { type: String, default: 'Udaipur, Rajasthan, India' },
    socialLinks: {
      linkedin: { type: String, default: 'https://www.linkedin.com/in/rivyant-tech-62522b454/' },
      github: { type: String, default: '' },
      twitter: { type: String, default: '' },
      instagram: { type: String, default: 'https://www.instagram.com/rivyanttech?knvt=MThmdHJ3NHl2M2F3dA==' },
    },
    defaultTheme: { type: String, enum: ['light', 'dark'], default: 'light' },
    defaultProjectVisibility: {
      type: String,
      enum: ['private', 'internal', 'public'],
      default: 'private',
    },
    heroTitle: { type: String, default: 'Turning Ideas Into Powerful Digital Experiences.' },
    heroSubtitle: {
      type: String,
      default:
        'Rivyant builds modern websites, applications, and digital solutions that help businesses grow, work smarter, and stand out in the digital world.',
    },
    aboutSummary: {
      type: String,
      default:
        'Rivyant is a technology and digital solutions company partnering with ambitious startups and enterprises to engineer reliable web platforms, software systems, and product experiences.',
    },
    aboutMission: {
      type: String,
      default:
        'We combine clean architecture, thoughtful design, and transparent project delivery to turn complex business ideas into scalable digital products.',
    },
    whyItems: { type: [whyItemSchema], default: () => DEFAULT_WHY_ITEMS },
    processSteps: { type: [processStepSchema], default: () => DEFAULT_PROCESS_STEPS },
    emailNotificationsEnabled: { type: Boolean, default: true },
    notifyOnNewInquiry: { type: Boolean, default: true },
    notifyOnLeaderRegistration: { type: Boolean, default: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model<ISiteSettings>('SiteSettings', siteSettingsSchema);
