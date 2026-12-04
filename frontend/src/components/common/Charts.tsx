import React from 'react';

const STATUS_COLORS: Record<string, string> = {
  Planning: '#8B5CF6',
  'Not Started': '#94A3B8',
  'In Progress': '#2563EB',
  'On Hold': '#F59E0B',
  Testing: '#06B6D4',
  Completed: '#16A34A',
  Cancelled: '#DC2626',
};

export const StatusBreakdownChart: React.FC<{ data: { status: string; count: number }[] }> = ({
  data,
}) => {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  if (total === 0) {
    return <p className="py-8 text-center text-sm text-brand-muted">No project data yet.</p>;
  }

  let cumulative = 0;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="var(--border-color)"
            strokeWidth="16"
          />
          {data.map((item) => {
            const fraction = item.count / total;
            const dash = fraction * circumference;
            const offset = -cumulative * circumference;
            cumulative += fraction;
            return (
              <circle
                key={item.status}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={STATUS_COLORS[item.status] || '#2563EB'}
                strokeWidth="16"
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-brand-text">{total}</span>
          <span className="text-[11px] text-brand-muted">Projects</span>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-2.5 text-xs">
        {data.map((item) => (
          <div key={item.status} className="flex items-center justify-between rounded-lg bg-brand-secondary px-3 py-2">
            <div className="flex items-center gap-2 truncate">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: STATUS_COLORS[item.status] || '#2563EB' }}
              />
              <span className="truncate text-brand-text">{item.status}</span>
            </div>
            <span className="font-semibold text-brand-text">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MonthlyBarChart: React.FC<{ data: { label: string; count: number }[] }> = ({ data }) => {
  if (!data.length) {
    return <p className="py-8 text-center text-sm text-brand-muted">No completed projects recorded yet.</p>;
  }
  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="flex h-44 items-end gap-3 pt-4">
      {data.map((item) => {
        const pct = Math.max(10, Math.round((item.count / max) * 100));
        return (
          <div key={item.label} className="flex flex-1 flex-col items-center gap-2">
            <span className="text-xs font-semibold text-brand-text">{item.count}</span>
            <div className="flex h-28 w-full max-w-[44px] items-end rounded-lg bg-brand-secondary p-1">
              <div
                className="w-full rounded-md bg-[#2563EB] transition-all duration-300 dark:bg-[#60A5FA]"
                style={{ height: `${pct}%` }}
              />
            </div>
            <span className="text-[11px] text-brand-muted whitespace-nowrap">{item.label}</span>
          </div>
        );
      })}
    </div>
  );
};

export const WorkloadChart: React.FC<{
  data: { leaderId: string; name: string; projectCount: number; avgProgress: number }[];
}> = ({ data }) => {
  if (!data.length) {
    return <p className="py-8 text-center text-sm text-brand-muted">No projects assigned to leaders yet.</p>;
  }
  const max = Math.max(...data.map((d) => d.projectCount), 1);

  return (
    <div className="space-y-3">
      {data.map((item) => {
        const widthPct = Math.round((item.projectCount / max) * 100);
        return (
          <div key={item.leaderId} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-brand-text">{item.name}</span>
              <span className="text-brand-muted">
                {item.projectCount} project{item.projectCount === 1 ? '' : 's'} · Avg {item.avgProgress}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-brand-secondary">
              <div
                className="h-full rounded-full bg-[#2563EB] dark:bg-[#60A5FA]"
                style={{ width: `${widthPct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
