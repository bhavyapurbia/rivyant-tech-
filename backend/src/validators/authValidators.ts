import { z } from 'zod';
import { isSafeAssetOrHttpUrl, isSafeHttpUrl } from '../utils/security';

const safeHttpUrlField = (label: string) =>
  z
    .string()
    .trim()
    .refine((val) => isSafeHttpUrl(val), `${label} must be a valid http(s) URL.`)
    .optional()
    .or(z.literal(''));

const safeAssetOrUrlField = (label: string) =>
  z
    .string()
    .trim()
    .refine((val) => isSafeAssetOrHttpUrl(val), `${label} must be a valid image path or http(s) URL.`)
    .optional()
    .or(z.literal(''));

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export const registerLeaderSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120),
    email: z.string().trim().email('Please provide a valid email address.'),
    phone: z.string().trim().min(6, 'Phone number is required.').max(30),
    password: z.string().min(8, 'Password must be at least 8 characters.').max(100),
    confirmPassword: z.string().min(8, 'Please confirm your password.'),
    skills: z.union([z.array(z.string().trim()), z.string()]).transform((val) =>
      Array.isArray(val)
        ? val.filter(Boolean)
        : val
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
    ),
    specialization: z.string().trim().min(2, 'Specialization is required.').max(140),
    experience: z.string().trim().min(1, 'Experience is required.').max(100),
    portfolioUrl: safeHttpUrlField('Portfolio URL'),
    githubUrl: safeHttpUrlField('GitHub URL'),
    linkedinUrl: safeHttpUrlField('LinkedIn URL'),
    bio: z.string().trim().min(10, 'Short bio must be at least 10 characters.').max(1500),
    profileImage: safeAssetOrUrlField('Profile image'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  skills: z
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
    }),
  experience: z.string().trim().max(100).optional().or(z.literal('')),
  specialization: z.string().trim().max(140).optional().or(z.literal('')),
  bio: z.string().trim().max(1500).optional().or(z.literal('')),
  linkedinUrl: safeHttpUrlField('LinkedIn URL'),
  githubUrl: safeHttpUrlField('GitHub URL'),
  portfolioUrl: safeHttpUrlField('Portfolio URL'),
  profileImage: safeAssetOrUrlField('Profile image'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(100),
});
