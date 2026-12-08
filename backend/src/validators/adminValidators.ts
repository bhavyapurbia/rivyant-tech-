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

const stringOrArray = z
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

export const createMemberSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().optional().or(z.literal('')),
  password: z.string().min(8).max(100),
  role: z.enum(['member', 'leader']).default('member'),
  accountStatus: z.enum(['pending', 'approved', 'rejected', 'suspended']).default('approved'),
  skills: stringOrArray.default([]),
  specialization: z.string().trim().optional().or(z.literal('')),
  experience: z.string().trim().optional().or(z.literal('')),
  bio: z.string().trim().optional().or(z.literal('')),
  linkedinUrl: safeHttpUrl('LinkedIn URL'),
  githubUrl: safeHttpUrl('GitHub URL'),
  portfolioUrl: safeHttpUrl('Portfolio URL'),
  showOnPublicTeam: z.boolean().default(false),
  publicTitle: z.string().trim().optional().or(z.literal('')),
  teamOrder: z.coerce.number().int().min(0).max(9999).default(0),
  profileImage: safeAssetUrl('Profile image'),
});

export const updateUserAdminSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().optional().or(z.literal('')),
  skills: stringOrArray,
  specialization: z.string().trim().optional().or(z.literal('')),
  experience: z.string().trim().optional().or(z.literal('')),
  bio: z.string().trim().optional().or(z.literal('')),
  linkedinUrl: safeHttpUrl('LinkedIn URL'),
  githubUrl: safeHttpUrl('GitHub URL'),
  portfolioUrl: safeHttpUrl('Portfolio URL'),
  showOnPublicTeam: z.boolean().optional(),
  publicTitle: z.string().trim().optional().or(z.literal('')),
  teamOrder: z.coerce.number().int().min(0).max(9999).optional(),
  profileImage: safeAssetUrl('Profile image'),
});

export const clientSchema = z.object({
  name: z.string().trim().min(2).max(140),
  company: z.string().trim().max(140).optional().or(z.literal('')),
  email: z.string().trim().email(),
  phone: z.string().trim().optional().or(z.literal('')),
  website: z.string().trim().optional().or(z.literal('')),
  address: z.string().trim().optional().or(z.literal('')),
  notes: z.string().trim().max(3000).optional().or(z.literal('')),
  status: z.enum(['Active', 'Past', 'Prospect']).default('Active'),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(2).max(140),
  shortDescription: z.string().trim().min(5).max(400),
  fullDescription: z.string().trim().max(3000).optional().or(z.literal('')),
  iconName: z.string().trim().default('Code2'),
  features: stringOrArray.default([]),
  order: z.coerce.number().default(0),
  isActive: z.boolean().default(true),
});

export const pricingPlanSchema = z.object({
  name: z.string().trim().min(2).max(100),
  subtitle: z.string().trim().min(2).max(200),
  priceLabel: z.string().trim().min(1).max(80),
  billingCycle: z.string().trim().optional().or(z.literal('')),
  description: z.string().trim().max(500).optional().or(z.literal('')),
  features: stringOrArray.default([]),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  ctaText: z.string().trim().default('Get Started'),
  order: z.coerce.number().default(0),
});

export const testimonialSchema = z.object({
  authorName: z.string().trim().min(2).max(120),
  authorRole: z.string().trim().min(2).max(120),
  company: z.string().trim().min(2).max(120),
  avatarUrl: z.string().trim().optional().or(z.literal('')),
  quote: z.string().trim().min(10).max(1200),
  rating: z.coerce.number().min(1).max(5).default(5),
  projectName: z.string().trim().optional().or(z.literal('')),
  isApproved: z.boolean().default(true),
  order: z.coerce.number().default(0),
});

export const updateInquirySchema = z.object({
  status: z.enum(['New', 'In Review', 'Contacted', 'Converted', 'Archived']).optional(),
  adminNotes: z.string().trim().max(2000).optional().or(z.literal('')),
});

export const settingsSchema = z.object({
  companyName: z.string().trim().min(2).max(100).optional(),
  tagline: z.string().trim().max(200).optional(),
  logoUrl: safeAssetUrl('Logo URL'),
  heroImageUrl: safeAssetUrl('Hero image URL'),
  contactEmail: z.string().trim().email().optional(),
  contactPhone: z.string().trim().optional(),
  whatsappNumber: z.string().trim().optional().or(z.literal('')),
  whatsappCommunityUrl: safeHttpUrl('WhatsApp channel URL'),
  address: z.string().trim().optional(),
  socialLinks: z
    .object({
      linkedin: safeHttpUrl('LinkedIn URL'),
      github: safeHttpUrl('GitHub URL'),
      twitter: safeHttpUrl('Twitter URL'),
      instagram: safeHttpUrl('Instagram URL'),
    })
    .optional(),
  defaultTheme: z.enum(['light', 'dark']).optional(),
  defaultProjectVisibility: z.enum(['private', 'internal', 'public']).optional(),
  heroTitle: z.string().trim().optional(),
  heroSubtitle: z.string().trim().optional(),
  aboutSummary: z.string().trim().optional(),
  aboutMission: z.string().trim().optional(),
  whyItems: z
    .array(
      z.object({
        iconName: z.string().trim().default('Zap'),
        title: z.string().trim().min(1).max(120),
        description: z.string().trim().min(1).max(400),
      })
    )
    .optional(),
  processSteps: z
    .array(
      z.object({
        num: z.string().trim().min(1).max(10),
        title: z.string().trim().min(1).max(120),
        description: z.string().trim().min(1).max(400),
      })
    )
    .optional(),
  emailNotificationsEnabled: z.boolean().optional(),
  notifyOnNewInquiry: z.boolean().optional(),
  notifyOnLeaderRegistration: z.boolean().optional(),
});
