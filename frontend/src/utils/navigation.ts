import { User } from '../types';

export const getDashboardPath = (user: User | null | undefined): string => {
  if (!user) return '/login';
  if (user.accountStatus !== 'approved') return '/leader-status';
  if (user.role === 'admin') return '/admin';
  if (user.role === 'leader') return '/leader';
  if (user.role === 'member') return '/member';
  return '/';
};

export const getRoleLabel = (role: User['role']): string => {
  if (role === 'admin') return 'Main Admin';
  if (role === 'leader') return 'Team Leader';
  return 'Team Member';
};
