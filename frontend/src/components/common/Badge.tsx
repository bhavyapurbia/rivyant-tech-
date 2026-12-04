import React from 'react';

export type BadgeVariant = 'neutral' | 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'pink' | 'teal';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200/80',
  blue: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200/80',
  green: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80',
  amber: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200/80',
  red: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80',
  purple: 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200/80',
  pink: 'bg-pink-50 text-pink-700 ring-1 ring-inset ring-pink-200/80',
  teal: 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200/80',
};

export const Badge: React.FC<{ children: React.ReactNode; variant?: BadgeVariant; className?: string }> = ({
  children,
  variant = 'neutral',
  className = '',
}) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${VARIANT_CLASSES[variant]} ${className}`}
  >
    {children}
  </span>
);

export const getStatusVariant = (status: string): BadgeVariant => {
  switch (status) {
    case 'Completed':
    case 'approved':
    case 'Active':
    case 'Converted':
    case 'public':
      return 'green';
    case 'In Progress':
    case 'Contacted':
    case 'internal':
      return 'blue';
    case 'Testing':
    case 'Review':
    case 'In Review':
    case 'Planning':
    case 'New':
      return 'purple';
    case 'On Hold':
    case 'Pending':
    case 'pending':
    case 'Not Started':
    case 'Todo':
      return 'amber';
    case 'Cancelled':
    case 'rejected':
    case 'suspended':
    case 'Urgent':
    case 'High':
      return 'red';
    default:
      return 'neutral';
  }
};

export const getCategoryVariant = (category: string): BadgeVariant => {
  switch (category) {
    case 'Websites':
      return 'blue';
    case 'Applications':
      return 'purple';
    case 'E-Commerce':
      return 'green';
    case 'UI/UX':
      return 'pink';
    case 'Software':
      return 'amber';
    default:
      return 'teal';
  }
};
