import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FolderKanban, ListTodo, LogOut } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { Project, Task, TaskStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Logo } from '../../components/common/Logo';
import { ThemeToggle } from '../../components/common/ThemeToggle';
import { Badge, getStatusVariant } from '../../components/common/Badge';

export const MemberDashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/member/overview');
      setProjects(res.data.data.projects || []);
      setTasks(res.data.data.tasks || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load workspace.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    try {
      await api.patch(`/member/tasks/${taskId}/status`, { status });
      showToast('Task status updated.', 'success');
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Update failed.'), 'error');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-brand-secondary/50 text-brand-text">
      <header className="border-b bg-brand-card px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link to="/">
            <Logo size="sm" />
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-brand-muted sm:inline">
              {user?.name} · Team Member
            </span>
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              className="nx-btn-secondary !py-1.5 text-xs text-red-600 dark:text-red-400"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-8">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Team Member Workspace</h1>
          <p className="text-sm text-brand-muted">
            View projects you are part of and update your assigned task progress.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="nx-card p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <FolderKanban className="h-4 w-4 text-[#2563EB]" /> Assigned Projects ({projects.length})
            </h2>
            <div className="mt-4 space-y-3">
              {loading ? (
                <p className="text-xs text-brand-muted">Loading...</p>
              ) : projects.length === 0 ? (
                <p className="text-xs text-brand-muted">No projects assigned to you yet.</p>
              ) : (
                projects.map((p) => (
                  <div key={p._id} className="rounded-xl border p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">{p.name}</span>
                      <Badge variant={getStatusVariant(p.status)}>{p.status}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-brand-muted">
                      {p.projectId} · Leader: {p.leader?.name || 'Unassigned'} · {p.progress}%
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="nx-card p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <ListTodo className="h-4 w-4 text-[#2563EB]" /> My Tasks ({tasks.length})
            </h2>
            <div className="mt-4 space-y-3">
              {loading ? (
                <p className="text-xs text-brand-muted">Loading...</p>
              ) : tasks.length === 0 ? (
                <p className="text-xs text-brand-muted">No tasks assigned to you yet.</p>
              ) : (
                tasks.map((t) => (
                  <div key={t._id} className="flex items-center justify-between gap-3 rounded-xl border p-3.5 text-xs">
                    <div>
                      <div className="font-semibold text-brand-text">{t.title}</div>
                      <div className="text-brand-muted">
                        {typeof t.project === 'object' ? t.project.name : ''} · {t.priority}
                      </div>
                    </div>
                    <select
                      value={t.status}
                      onChange={(e) => handleStatusChange(t._id, e.target.value as TaskStatus)}
                      className="nx-input !w-auto !py-1 text-xs"
                    >
                      <option value="Todo">Todo</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Review">Review</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
