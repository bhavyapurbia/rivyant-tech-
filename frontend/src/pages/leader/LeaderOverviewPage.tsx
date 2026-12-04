import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FolderKanban,
  ListTodo,
  Users,
} from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { Milestone, Project, Task } from '../../types';
import { useToast } from '../../context/ToastContext';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { SkeletonCard } from '../../components/common/Skeleton';

interface LeaderDashboardData {
  stats: {
    assignedProjects: number;
    activeProjects: number;
    completedProjects: number;
    pendingTasks: number;
    overdueTasks: number;
    teamMembers: number;
  };
  projects: Project[];
  recentTasks: Task[];
  upcomingMilestones: Milestone[];
}

export const LeaderOverviewPage: React.FC = () => {
  const { showToast } = useToast();
  const [data, setData] = useState<LeaderDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/leader/dashboard')
      .then((res) => setData(res.data.data))
      .catch((err) => showToast(getApiErrorMessage(err, 'Failed to load leader overview.'), 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  const s = data?.stats;
  const kpis = [
    { label: 'Assigned Projects', value: s?.assignedProjects ?? 0, icon: FolderKanban, color: 'bg-blue-50 text-blue-600 ring-1 ring-blue-200/70' },
    { label: 'Active Projects', value: s?.activeProjects ?? 0, icon: Activity, color: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/70' },
    { label: 'Completed Projects', value: s?.completedProjects ?? 0, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70' },
    { label: 'Pending Tasks', value: s?.pendingTasks ?? 0, icon: ListTodo, color: 'bg-amber-50 text-amber-600 ring-1 ring-amber-200/70' },
    { label: 'Overdue Tasks', value: s?.overdueTasks ?? 0, icon: AlertTriangle, color: 'bg-rose-50 text-rose-600 ring-1 ring-rose-200/70' },
    { label: 'Team Members', value: s?.teamMembers ?? 0, icon: Users, color: 'bg-teal-50 text-teal-600 ring-1 ring-teal-200/70' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Team Leader Overview</h1>
          <p className="text-sm text-brand-muted">
            Monitor your assigned projects, team tasks, and upcoming milestones.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link to="/leader/projects" className="nx-btn-primary">
            My Projects
          </Link>
          <Link to="/leader/tasks" className="nx-btn-secondary">
            Manage Tasks
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="nx-card flex items-center justify-between p-4">
              <div>
                <p className="text-xs font-medium text-brand-muted">{k.label}</p>
                <p className="mt-1 text-2xl font-bold text-brand-text">{k.value}</p>
              </div>
              <div className={`rounded-xl p-2.5 ${k.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="nx-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-brand-text">Assigned Projects</h2>
            <Link to="/leader/projects" className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
              View All →
            </Link>
          </div>
          <div className="space-y-3">
            {!data?.projects?.length ? (
              <p className="py-6 text-center text-sm text-brand-muted">No projects assigned to you yet.</p>
            ) : (
              data.projects.map((p) => (
                <Link
                  key={p._id}
                  to={`/leader/projects/${p._id}`}
                  className="block rounded-xl border p-4 transition hover:border-brand-accent"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-brand-text">{p.name}</span>
                    <Badge variant={getStatusVariant(p.status)}>{p.status}</Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-brand-muted">
                    <span>{p.projectId} · {p.category}</span>
                    <span>{p.progress}% complete</span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-brand-secondary">
                    <div className="h-1.5 rounded-full bg-[#2563EB]" style={{ width: `${p.progress}%` }} />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="nx-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-brand-text">Recent Tasks</h2>
              <Link to="/leader/tasks" className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
                Task Board →
              </Link>
            </div>
            <div className="space-y-2.5">
              {!data?.recentTasks?.length ? (
                <p className="py-4 text-center text-xs text-brand-muted">No tasks yet.</p>
              ) : (
                data.recentTasks.map((t) => (
                  <div key={t._id} className="flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs">
                    <div>
                      <div className="font-semibold text-brand-text">{t.title}</div>
                      <div className="text-brand-muted">
                        {typeof t.project === 'object' ? t.project.name : ''} ·{' '}
                        {t.assignedMember?.name || 'Unassigned'}
                      </div>
                    </div>
                    <Badge variant={getStatusVariant(t.status)}>{t.status}</Badge>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="nx-card p-6">
            <h2 className="mb-3 text-base font-semibold text-brand-text">Upcoming Milestones</h2>
            <div className="space-y-2.5">
              {!data?.upcomingMilestones?.length ? (
                <p className="py-4 text-center text-xs text-brand-muted">No upcoming milestones.</p>
              ) : (
                data.upcomingMilestones.map((m) => (
                  <div key={m._id} className="flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs">
                    <div>
                      <div className="font-semibold text-brand-text">{m.title}</div>
                      <div className="text-brand-muted">
                        {typeof m.project === 'object' ? m.project.name : ''}
                      </div>
                    </div>
                    <span className="text-brand-muted">
                      {m.dueDate ? new Date(m.dueDate).toLocaleDateString() : 'No due date'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
