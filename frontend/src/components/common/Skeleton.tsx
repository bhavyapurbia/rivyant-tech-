import React from 'react';

export const SkeletonCard: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`nx-card animate-pulse p-5 ${className}`}>
    <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-700" />
    <div className="mt-3 h-7 w-1/2 rounded bg-slate-200 dark:bg-slate-700" />
    <div className="mt-3 h-3 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
  </div>
);

export const SkeletonRows: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-14 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/70" />
    ))}
  </div>
);
