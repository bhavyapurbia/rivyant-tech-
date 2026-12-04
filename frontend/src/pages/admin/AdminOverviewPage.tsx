import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Briefcase,
  CheckCircle2,
  Clock,
  FolderKanban,
  Inbox,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { ActivityLog } from '../../types';
import { useToast } from '../../context/ToastContext';
import { MonthlyBarChart, StatusBreakdownChart, WorkloadChart } from '../../components/common/Charts';
import { SkeletonCard } from '../../components/common/Skeleton';

interface AdminDashboardData {
  stats: {
    totalProjects: number;
    activeProjects: number;
    completedProjects: number;
    pendingProjects: number;
    inProgressProjects: number;
    totalLeaders: number;
    totalMembers: number;
    pendingLeaderApprovals: number;
    newInquiries: number;
  };
  charts: {
    statusBreakdown: { status: string; count: number }[];
    monthlyCompleted: { label: string; count: number }[];
    leaderWorkload: { leaderId: string; name: string; projectCount: number; avgProgress: number }[];
  };
  recentActivity: ActivityLog[];
}

export const AdminOverviewPage: React.FC = () => {
  const { showToast } = useToast();
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data.data))
      .catch((err) => showToast(getApiErrorMessage(err, 'Failed to load dashboard overview.'), 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  const s = data?.stats;
  const statCards = [
    { label: 'Total Projects', value: s?.totalProjects ?? 0, icon: FolderKanban, color: 'bg-blue-50 text-blue-600 ring-1 ring-blue-200/70' },
    { label: 'Active Projects', value: s?.activeProjects ?? 0, icon: Activity, color: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/70' },
    { label: 'In Progress', value: s?.inProgressProjects ?? 0, icon: Clock, color: 'bg-sky-50 text-sky-600 ring-1 ring-sky-200/70' },
    { label: 'Completed Projects', value: s?.completedProjects ?? 0, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70' },
    { label: 'Pending Projects', value: s?.pendingProjects ?? 0, icon: Briefcase, color: 'bg-amber-50 text-amber-600 ring-1 ring-amber-200/70' },
    { label: 'Team Leaders', value: s?.totalLeaders ?? 0, icon: ShieldCheck, color: 'bg-violet-50 text-violet-600 ring-1 ring-violet-200/70' },
    { label: 'Team Members', value: s?.totalMembers ?? 0, icon: Users, color: 'bg-teal-50 text-teal-600 ring-1 ring-teal-200/70' },
    { label: 'Pending Approvals', value: s?.pendingLeaderApprovals ?? 0, icon: ShieldAlert, color: 'bg-rose-50 text-rose-600 ring-1 ring-rose-200/70', to: '/admin/leaders' },
    { label: 'New Inquiries', value: s?.newInquiries ?? 0, icon: Inbox, color: 'bg-orange-50 text-orange-600 ring-1 ring-orange-200/70', to: '/admin/inquiries' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Admin Overview</h1>
          <p className="text-sm text-brand-muted">
            Real-time database insights across projects, leadership, and client inquiries.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/admin/projects" className="nx-btn-primary">
            Manage Projects
          </Link>
          <Link to="/admin/leaders" className="nx-btn-secondary">
            Leader Approvals ({s?.pendingLeaderApprovals ?? 0})
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          const inner = (
            <div className="nx-card flex items-center justify-between p-4 transition hover:border-brand-accent">
              <div>
                <p className="text-xs font-medium text-brand-muted">{card.label}</p>
                <p className="mt-1.5 text-2xl font-bold text-brand-text">{card.value}</p>
              </div>
              <div className={`rounded-xl p-2.5 ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
          return card.to ? (
            <Link key={card.label} to={card.to}>
              {inner}
            </Link>
          ) : (
            <div key={card.label}>{inner}</div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="nx-card p-6">
          <h2 className="text-base font-semibold text-brand-text">Project Status Distribution</h2>
          <p className="mb-5 text-xs text-brand-muted">Active breakdown across all non-archived projects</p>
          <StatusBreakdownChart data={data?.charts.statusBreakdown || []} />
        </div>

        <div className="nx-card p-6">
          <h2 className="text-base font-semibold text-brand-text">Projects Completed Per Month</h2>
          <p className="mb-3 text-xs text-brand-muted">Completed deliveries tracked by completion date</p>
          <MonthlyBarChart data={data?.charts.monthlyCompleted || []} />
        </div>

        <div className="nx-card p-6">
          <h2 className="text-base font-semibold text-brand-text">Team Leader Workload</h2>
          <p className="mb-4 text-xs text-brand-muted">Assigned projects and average completion progress</p>
          <WorkloadChart data={data?.charts.leaderWorkload || []} />
        </div>

        <div className="nx-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-brand-text">Recent Project Activity</h2>
              <p className="text-xs text-brand-muted">Latest audited actions across the platform</p>
            </div>
            <Link to="/admin/settings" className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
              Full Logs →
            </Link>
          </div>
          <div className="max-h-60 space-y-3 overflow-y-auto pr-1">
            {!data?.recentActivity?.length ? (
              <p className="py-8 text-center text-sm text-brand-muted">No recorded activity yet.</p>
            ) : (
              data.recentActivity.map((log) => (
                <div key={log._id} className="flex items-start justify-between gap-3 border-b pb-2.5 last:border-0">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-brand-text">{log.summary}</p>
                    <p className="mt-0.5 text-[11px] text-brand-muted">
                      {log.user?.name || 'System'} · {log.entityType}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-brand-muted">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
