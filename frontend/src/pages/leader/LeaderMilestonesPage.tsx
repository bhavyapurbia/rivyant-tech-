import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flag, Plus } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { Milestone, Project } from '../../types';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonRows } from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';

export const LeaderMilestonesPage: React.FC = () => {
  const { showToast } = useToast();
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    projectId: '',
    title: '',
    description: '',
    dueDate: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [mRes, pRes] = await Promise.all([api.get('/leader/milestones'), api.get('/projects')]);
      setMilestones(mRes.data.data.milestones || []);
      const projs: Project[] = pRes.data.data.projects || [];
      setProjects(projs);
      if (projs[0]) setForm((prev) => ({ ...prev, projectId: prev.projectId || projs[0]._id }));
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load milestones.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${form.projectId}/milestones`, {
        title: form.title,
        description: form.description,
        dueDate: form.dueDate || null,
      });
      showToast('Milestone created.', 'success');
      setModalOpen(false);
      setForm((prev) => ({ ...prev, title: '', description: '', dueDate: '' }));
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to create milestone.'), 'error');
    }
  };

  const handleStatusChange = async (m: Milestone, status: 'Pending' | 'In Progress' | 'Completed') => {
    const projectId = typeof m.project === 'object' ? m.project._id : m.project;
    try {
      await api.patch(`/projects/${projectId}/milestones/${m._id}`, { status });
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update milestone.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Milestones</h1>
          <p className="text-sm text-brand-muted">
            Track delivery checkpoints across all projects assigned to you.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          disabled={projects.length === 0}
          className="nx-btn-primary text-xs"
        >
          <Plus className="h-4 w-4" /> Add Milestone
        </button>
      </div>

      {loading ? (
        <SkeletonRows rows={4} />
      ) : milestones.length === 0 ? (
        <EmptyState
          icon={<Flag className="h-6 w-6" />}
          title="No milestones yet"
          description="Create milestones to structure delivery dates for your projects."
        />
      ) : (
        <div className="nx-card divide-y">
          {milestones.map((m) => {
            const projObj = typeof m.project === 'object' ? m.project : null;
            return (
              <div key={m._id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-brand-text">{m.title}</h3>
                    <Badge variant={getStatusVariant(m.status)}>{m.status}</Badge>
                  </div>
                  {projObj && (
                    <Link
                      to={`/leader/projects/${projObj._id}`}
                      className="mt-0.5 block text-xs text-[#2563EB] hover:underline"
                    >
                      {projObj.projectId} · {projObj.name}
                    </Link>
                  )}
                  {m.description && <p className="mt-1 text-xs text-brand-muted">{m.description}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-brand-muted">
                    {m.dueDate ? `Due ${new Date(m.dueDate).toLocaleDateString()}` : 'No due date'}
                  </span>
                  <select
                    value={m.status}
                    onChange={(e) => handleStatusChange(m, e.target.value as any)}
                    className="nx-input !w-auto !py-1 text-xs"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Milestone">
        <form onSubmit={handleCreate} className="space-y-4">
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
            <label className="mb-1 block text-xs font-medium">Milestone Title *</label>
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Due Date</label>
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="nx-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="nx-btn-primary">
              Create Milestone
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
