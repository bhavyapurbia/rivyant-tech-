export type UserRole = 'admin' | 'leader' | 'member';
export type AccountStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  phone?: string;
  profileImage?: string;
  skills: string[];
  experience?: string;
  specialization?: string;
  bio?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  showOnPublicTeam?: boolean;
  publicTitle?: string;
  teamOrder?: number;
  rejectionReason?: string;
  managedByLeader?: { _id: string; name: string; email?: string; specialization?: string } | string | null;
  lastLoginAt?: string;
  createdAt?: string;
  updatedAt?: string;
  workload?: {
    totalAssigned: number;
    activeAssigned: number;
    managedMembers?: number;
  };
}

export type ProjectCategory = 'Websites' | 'Applications' | 'E-Commerce' | 'UI/UX' | 'Software';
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

export interface Project {
  _id: string;
  projectId: string;
  name: string;
  slug: string;
  description: string;
  client?: Client | string | null;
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
  startDate?: string;
  expectedCompletionDate?: string;
  actualCompletionDate?: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number;
  leader?: User | null;
  teamMembers: User[];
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
    domainExpiryDate?: string | null;
    hostingExpiryDate?: string | null;
    sslStatus?: 'Active' | 'Expiring Soon' | 'Expired' | 'Not Configured';
    autoRenew?: boolean;
    deploymentNotes?: string;
  };
  repositoryUrl?: string;
  budget?: string;
  internalNotes?: string;
  images: string[];
  isArchived: boolean;
  completionRequested: boolean;
  completionRequestedAt?: string;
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
    publishedAt?: string;
  };
  createdBy?: { _id: string; name: string; role: string } | string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicProjectSummary {
  _id: string;
  slug: string;
  title: string;
  description: string;
  thumbnail: string;
  category: ProjectCategory;
  technologies: string[];
  status: ProjectStatus;
  completionDate?: string | null;
  liveUrl?: string;
  githubUrl?: string;
  clientName?: string;
  progress?: number;
  publishedAt?: string;
}

export interface PublicProjectDetail extends PublicProjectSummary {
  galleryImages: string[];
  caseStudy: string;
  teamCredits: string[];
  leader?: {
    name: string;
    title: string;
    profileImage?: string;
  };
  updates: ProjectUpdate[];
  files: ProjectFile[];
}

export type TaskStatus = 'Todo' | 'In Progress' | 'Review' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface Task {
  _id: string;
  title: string;
  description?: string;
  project: { _id: string; name: string; projectId: string; status?: string } | string;
  assignedMember?: User | null;
  assignedLeader?: User | null;
  createdBy?: User | string;
  dueDate?: string;
  priority: TaskPriority;
  status: TaskStatus;
  attachments?: { name: string; url: string; size?: number; mimeType?: string; uploadedAt: string }[];
  completedAt?: string;
  createdAt: string;
}

export interface Milestone {
  _id: string;
  project: { _id: string; name: string; projectId: string } | string;
  title: string;
  description?: string;
  dueDate?: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  completedAt?: string;
  createdAt: string;
}

export interface ProjectUpdate {
  _id: string;
  project: { _id: string; name: string; projectId: string } | string;
  author?: { _id: string; name: string; role: string; profileImage?: string };
  title: string;
  description: string;
  progressPercentage: number;
  currentStatus: string;
  images: string[];
  isApprovedForPublic: boolean;
  updateDate: string;
}

export interface ProjectFile {
  _id: string;
  project: { _id: string; name: string; projectId: string } | string;
  uploadedBy?: { _id: string; name: string; role: string };
  originalName: string;
  storedName: string;
  url: string;
  mimeType: string;
  size: number;
  category: 'document' | 'design' | 'image' | 'attachment';
  isPublic: boolean;
  createdAt: string;
}

export interface Client {
  _id: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  website?: string;
  address?: string;
  notes?: string;
  status: 'Active' | 'Past' | 'Prospect';
  projects?: { _id: string; name: string; projectId: string; status: string }[];
  createdAt: string;
}

export interface Service {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription?: string;
  iconName: string;
  features: string[];
  order: number;
  isActive: boolean;
}

export interface PricingPlan {
  _id: string;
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
}

export interface Testimonial {
  _id: string;
  authorName: string;
  authorRole: string;
  company: string;
  avatarUrl?: string;
  quote: string;
  rating: number;
  projectName?: string;
  isApproved: boolean;
  order: number;
}

export interface ContactInquiry {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  serviceInterestedIn: string;
  budgetRange?: string;
  message: string;
  status: 'New' | 'In Review' | 'Contacted' | 'Converted' | 'Archived';
  adminNotes?: string;
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ActivityLog {
  _id: string;
  user?: { _id: string; name: string; role: string; profileImage?: string };
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  createdAt: string;
}

export interface WhyItem {
  iconName: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  num: string;
  title: string;
  description: string;
}

export interface SiteSettings {
  _id?: string;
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
  defaultProjectVisibility?: 'private' | 'internal' | 'public';
  heroTitle: string;
  heroSubtitle: string;
  aboutSummary: string;
  aboutMission: string;
  whyItems?: WhyItem[];
  processSteps?: ProcessStep[];
  emailNotificationsEnabled?: boolean;
  notifyOnNewInquiry?: boolean;
  notifyOnLeaderRegistration?: boolean;
}
