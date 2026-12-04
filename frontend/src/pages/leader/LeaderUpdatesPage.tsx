import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Plus } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { Project, ProjectUpdate } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonRows } from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';

export const LeaderUpdatesPage: React.FC = () => {
  const { showToast } = useToast();
  const [updates, setUpdates] = useState<ProjectUpdate[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    projectId: '',
    title: '',
    description: '',
    progressPercentage: 50,
    currentStatus: 'In Progress',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, pRes] = await Promise.all([api.get('/leader/updates'), api.get('/projects')]);
      setUpdates(uRes.data.data.updates || []);
      const projs: Project[] = pRes.data.data.projects || [];
      setProjects(projs);
      if (projs[0]) {
        setForm((prev) => ({
          ...prev,
          projectId: prev.projectId || projs[0]._id,
          progressPercentage: projs[0].progress,
          currentStatus: projs[0].status,
        }));
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load updates.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${form.projectId}/updates`, {
        title: form.title,
        description: form.description,
        progressPercentage: form.progressPercentage,
        currentStatus: form.currentStatus,
      });
      showToast('Project update posted.', 'success');
      setModalOpen(false);
      setForm((prev) => ({ ...prev, title: '', description: '' }));
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to post update.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Project Updates</h1>
          <p className="text-sm text-brand-muted">
            Post progress reports for your assigned projects. Admin reviews which updates are shown publicly.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          disabled={projects.length === 0}
          className="nx-btn-primary text-xs"
        >
          <Plus className="h-4 w-4" /> Post Update
        </button>
      </div>

      {loading ? (
        <SkeletonRows rows={4} />
      ) : updates.length === 0 ? (
        <EmptyState
          icon={<Activity className="h-6 w-6" />}
          title="No updates posted yet"
          description="Share sprint progress updates for your assigned projects."
        />
      ) : (
        <div className="space-y-4">
          {updates.map((u) => {
            const projObj = typeof u.project === 'object' ? u.project : null;
            return (
              <div key={u._id} className="nx-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-brand-text">{u.title}</h3>
                    {projObj && (
                      <Link
                        to={`/leader/projects/${projObj._id}`}
                        className="text-xs text-[#2563EB] hover:underline"
                      >
                        {projObj.projectId} · {projObj.name}
                      </Link>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="blue">{u.progressPercentage}%</Badge>
                    <Badge variant={u.isApprovedForPublic ? 'green' : 'neutral'}>
                      {u.isApprovedForPublic ? 'Public Approved' : 'Internal'}
                    </Badge>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-brand-muted">{u.description}</p>
                <span className="mt-3 block text-xs text-brand-muted">
                  Posted {new Date(u.updateDate).toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Post Project Update">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Project *</label>
            <select
              required
              value={form.projectId}
              onChange={(e) => setForm({ ...form, projectId: e.target.value })}
              className="nx-input"
            >
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.projectId} · {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Update Title *</label>
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="nx-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-medium">Status</label>
              <select
                value={form.currentStatus}
                onChange={(e) => setForm({ ...form, currentStatus: e.target.value })}
                className="nx-input"
              >
                <option value="Planning">Planning</option>
                <option value="In Progress">In Progress</option>
                <option value="Testing">Testing</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Progress ({form.progressPercentage}%)
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={form.progressPercentage}
                onChange={(e) =>
                  setForm({ ...form, progressPercentage: Number(e.target.value) })
                }
                className="mt-2 w-full"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Description *</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="nx-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="nx-btn-primary">
              Post Update
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
