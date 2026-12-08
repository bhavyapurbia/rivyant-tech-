import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { env } from '../config/env';
import { ApiError, asyncHandler } from '../utils/apiError';
import { AuthenticatedRequest, signAuthToken } from '../middleware/auth';
import { recordActivity } from '../services/auditService';
import { notifyAllAdmins } from '../services/notificationService';
import { escapeHtml } from '../utils/security';

const sanitizeUser = (user: any) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  accountStatus: user.accountStatus,
  phone: user.phone || '',
  profileImage: user.profileImage || '',
  skills: user.skills || [],
  experience: user.experience || '',
  specialization: user.specialization || '',
  bio: user.bio || '',
  linkedinUrl: user.linkedinUrl || '',
  githubUrl: user.githubUrl || '',
  portfolioUrl: user.portfolioUrl || '',
  showOnPublicTeam: Boolean(user.showOnPublicTeam),
  publicTitle: user.publicTitle || '',
  rejectionReason: user.rejectionReason || '',
  lastLoginAt: user.lastLoginAt,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const setAuthCookie = (res: Response, token: string): void => {
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
};

export const registerLeader = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const {
    name,
    email,
    phone,
    password,
    skills,
    specialization,
    experience,
    portfolioUrl,
    githubUrl,
    linkedinUrl,
    bio,
    profileImage,
  } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const leader = await User.create({
    name,
    email: email.toLowerCase(),
    phone,
    passwordHash,
    role: 'leader',
    accountStatus: 'pending',
    skills: skills || [],
    specialization,
    experience,
    portfolioUrl: portfolioUrl || '',
    githubUrl: githubUrl || '',
    linkedinUrl: linkedinUrl || '',
    bio,
    profileImage: profileImage || '',
  });

  await recordActivity({
    userId: leader._id,
    action: 'LEADER_REGISTERED',
    entityType: 'User',
    entityId: leader._id,
    summary: `New team leader registration submitted by ${leader.name} (${leader.email})`,
  });

  await notifyAllAdmins(
    'leader_registration',
    'New Team Leader Registration',
    `${leader.name} (${leader.specialization}) submitted a Team Leader registration awaiting approval.`,
    '/admin/leaders',
    `New Team Leader Registration: ${leader.name}`,
    `<p><strong>${escapeHtml(leader.name)}</strong> (${escapeHtml(leader.email)}) has applied to join Rivyant as a Team Leader.</p>
     <p>Specialization: ${escapeHtml(leader.specialization)}<br/>Experience: ${escapeHtml(leader.experience)}</p>
     <p>Please review and approve or reject this application in the Rivyant Admin Panel.</p>`
  );

  res.status(201).json({
    success: true,
    message:
      'Your registration has been submitted successfully. Your account is currently awaiting approval from the Rivyant administration team. You will receive access once your registration is approved.',
    data: {
      user: sanitizeUser(leader),
    },
  });
});

export const login = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAuthToken(user);
  setAuthCookie(res, token);

  res.json({
    success: true,
    message: 'Signed in successfully.',
    data: {
      token,
      user: sanitizeUser(user),
    },
  });
});

export const logout = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });
  res.json({ success: true, message: 'Logged out successfully.' });
});

export const getMe = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  res.json({
    success: true,
    data: { user: sanitizeUser(req.user) },
  });
});

export const updateProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const allowedFields = [
    'name',
    'phone',
    'skills',
    'experience',
    'specialization',
    'bio',
    'linkedinUrl',
    'githubUrl',
    'portfolioUrl',
    'profileImage',
  ] as const;

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      (user as any)[field] = req.body[field];
    }
  }

  await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: sanitizeUser(user) },
  });
});

export const changePassword = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user!._id).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.passwordChangedAt = new Date();
  await user.save();

  res.json({ success: true, message: 'Password updated successfully.' });
});
