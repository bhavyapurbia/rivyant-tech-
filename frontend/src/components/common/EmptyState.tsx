import React from 'react';
import { FolderOpen } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action, icon }) => (
  <div className="nx-card flex flex-col items-center justify-center px-6 py-12 text-center">
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-secondary text-brand-muted">
      {icon || <FolderOpen className="h-6 w-6" />}
    </div>
    <h3 className="text-base font-semibold text-brand-text">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-brand-muted">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);
