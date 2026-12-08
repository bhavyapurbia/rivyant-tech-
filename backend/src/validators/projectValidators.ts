import { z } from 'zod';
import { isSafeAssetOrHttpUrl, isSafeHttpUrl } from '../utils/security';

const safeHttpUrl = (label: string) =>
  z
    .string()
    .trim()
    .refine((val) => isSafeHttpUrl(val), `${label} must be a valid http(s) URL.`)
    .optional()
    .or(z.literal(''));

const safeAssetUrl = (label: string) =>
  z
    .string()
    .trim()
    .refine((val) => isSafeAssetOrHttpUrl(val), `${label} must be a valid image path or http(s) URL.`)
    .optional()
    .or(z.literal(''));

const stringOrArrayToStringArray = z
  .union([z.array(z.string().trim()), z.string()])
  .optional()
  .transform((val) => {
    if (val === undefined) return undefined;
    return Array.isArray(val)
      ? val.filter(Boolean)
      : val
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
  });

export const createProjectSchema = z.object({
  name: z.string().trim().min(2, 'Project name is required.').max(180),
  slug: z.string().trim().min(2).max(180).optional().or(z.literal('')),
  description: z.string().trim().min(5, 'Project description is required.').max(5000),
  client: z.string().optional().nullable().or(z.literal('')),
  clientName: z.string().trim().max(160).optional().or(z.literal('')).default('Rivyant Showcase'),
  clientContact: z.string().trim().max(240).optional().or(z.literal('')),
  ownerPhone: z.string().trim().max(60).optional().or(z.literal('')),
  ownerEmail: z.string().trim().email('Owner email must be valid.').max(160).optional().or(z.literal('')),
  ownerCity: z.string().trim().max(120).optional().or(z.literal('')),
  ownerBusiness: z.string().trim().max(180).optional().or(z.literal('')),
  developerDetails: z.string().trim().max(1500).optional().or(z.literal('')),
  billingStatus: z.enum(['Pending', 'Advance Paid', 'Partially Paid', 'Fully Paid']).optional(),
  amountPaid: z.string().trim().max(80).optional().or(z.literal('')),
  category: z.enum(['Websites', 'Applications', 'E-Commerce', 'UI/UX', 'Software']).default('Websites'),
  projectType: z.string().trim().max(120).optional().or(z.literal('')),
  startDate: z.string().optional().nullable().or(z.literal('')),
  expectedCompletionDate: z.string().optional().nullable().or(z.literal('')),
  actualCompletionDate: z.string().optional().nullable().or(z.literal('')),
  status: z
    .enum(['Planning', 'Not Started', 'In Progress', 'On Hold', 'Testing', 'Completed', 'Cancelled'])
    .default('Planning'),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).default('Medium'),
  progress: z.coerce.number().min(0).max(100).default(0),
  leader: z.string().optional().nullable().or(z.literal('')),
  teamMembers: z.array(z.string()).optional().default([]),
  technologies: stringOrArrayToStringArray.default([]),
  frontendTech: z.string().trim().optional().or(z.literal('')),
  backendTech: z.string().trim().optional().or(z.literal('')),
  databaseTech: z.string().trim().optional().or(z.literal('')),
  hosting: z
    .object({
      provider: z.string().trim().optional().or(z.literal('')),
      platform: z.string().trim().optional().or(z.literal('')),
      productionUrl: safeHttpUrl('Production URL'),
      stagingUrl: safeHttpUrl('Staging URL'),
      domainName: z.string().trim().optional().or(z.literal('')),
      domainRegistrar: z.string().trim().optional().or(z.literal('')),
      domainExpiryDate: z.string().optional().nullable().or(z.literal('')),
      hostingExpiryDate: z.string().optional().nullable().or(z.literal('')),
      sslStatus: z.enum(['Active', 'Expiring Soon', 'Expired', 'Not Configured']).optional(),
      autoRenew: z.boolean().optional(),
      deploymentNotes: z.string().trim().max(2000).optional().or(z.literal('')),
    })
    .optional(),
  repositoryUrl: safeHttpUrl('Repository URL'),
  budget: z.string().trim().optional().or(z.literal('')),
  internalNotes: z.string().trim().max(4000).optional().or(z.literal('')),
  images: z.array(z.string().trim().refine((v) => isSafeAssetOrHttpUrl(v), 'Invalid image URL')).optional().default([]),
  publicVisibility: z.enum(['private', 'internal', 'public']).default('private'),
  publicConfig: z
    .object({
      isPublished: z.boolean().optional(),
      publicTitle: z.string().trim().max(180).optional().or(z.literal('')),
      publicDescription: z.string().trim().max(5000).optional().or(z.literal('')),
      thumbnail: safeAssetUrl('Thumbnail'),
      galleryImages: z.array(z.string().trim().refine((v) => isSafeAssetOrHttpUrl(v), 'Invalid gallery image URL')).optional(),
      caseStudy: z.string().trim().max(15000).optional().or(z.literal('')),
      showClientName: z.boolean().optional(),
      publicClientName: z.string().trim().max(160).optional().or(z.literal('')),
      showProgress: z.boolean().optional(),
      showLeader: z.boolean().optional(),
      publicTeamCredits: stringOrArrayToStringArray,
      liveUrl: safeHttpUrl('Live URL'),
      publicGithubUrl: safeHttpUrl('Public GitHub URL'),
    })
    .optional(),
});

export const updateProjectSchema = createProjectSchema.partial().extend({
  isArchived: z.boolean().optional(),
  completionRequested: z.boolean().optional(),
});

export const publishProjectSchema = z.object({
  isPublished: z.boolean(),
  slug: z.string().trim().min(2).max(180).optional(),
  publicTitle: z.string().trim().min(2).max(180).optional(),
  publicDescription: z.string().trim().max(5000).optional(),
  thumbnail: safeAssetUrl('Thumbnail'),
  galleryImages: z.array(z.string().trim().refine((v) => isSafeAssetOrHttpUrl(v), 'Invalid gallery image URL')).optional(),
  caseStudy: z.string().trim().max(15000).optional().or(z.literal('')),
  showClientName: z.boolean().optional(),
  publicClientName: z.string().trim().max(160).optional().or(z.literal('')),
  showProgress: z.boolean().optional(),
  showLeader: z.boolean().optional(),
  publicTeamCredits: stringOrArrayToStringArray,
  liveUrl: safeHttpUrl('Live URL'),
  publicGithubUrl: safeHttpUrl('Public GitHub URL'),
  category: z.enum(['Websites', 'Applications', 'E-Commerce', 'UI/UX', 'Software']).optional(),
  technologies: stringOrArrayToStringArray,
  actualCompletionDate: z.string().optional().nullable().or(z.literal('')),
});

export const createMilestoneSchema = z.object({
  title: z.string().trim().min(2, 'Milestone title is required.').max(180),
  description: z.string().trim().max(1500).optional().or(z.literal('')),
  dueDate: z.string().optional().nullable().or(z.literal('')),
  status: z.enum(['Pending', 'In Progress', 'Completed']).default('Pending'),
});

export const createProjectUpdateSchema = z.object({
  title: z.string().trim().min(2, 'Update title is required.').max(200),
  description: z.string().trim().min(5, 'Update description is required.').max(4000),
  progressPercentage: z.coerce.number().min(0).max(100),
  currentStatus: z.string().trim().min(2),
  images: z.array(z.string()).optional().default([]),
  isApprovedForPublic: z.boolean().optional().default(false),
});
