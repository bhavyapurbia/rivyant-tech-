import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Edit, Eye, PauseCircle, PlayCircle, Search, X } from 'lucide-react';
import { api, getApiErrorMessage, resolveAssetUrl } from '../../services/api';
import { ActivityLog, Project, User } from '../../types';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonRows } from '../../components/common/Skeleton';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { useToast } from '../../context/ToastContext';

export const AdminLeadersPage: React.FC = () => {
  const { showToast } = useToast();
  const [leaders, setLeaders] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [detailModal, setDetailModal] = useState<{
    leader: User;
    projects: Project[];
    managedMembers: User[];
    activity: ActivityLog[];
  } | null>(null);

  const [editLeader, setEditLeader] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    specialization: '',
    experience: '',
    skills: '',
    bio: '',
    profileImage: '',
    showOnPublicTeam: false,
    publicTitle: '',
  });

  const [confirmAction, setConfirmAction] = useState<{
    leader: User;
    action: 'approve' | 'reject' | 'suspend' | 'reactivate';
  } | null>(null);

  const loadLeaders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const res = await api.get(`/admin/leaders?${params.toString()}`);
      setLeaders(res.data.data.leaders || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load team leaders.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, showToast]);

  useEffect(() => {
    loadLeaders();
  }, [loadLeaders]);

  const openDetails = async (id: string) => {
    try {
      const res = await api.get(`/admin/leaders/${id}`);
      setDetailModal(res.data.data);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load leader profile.'), 'error');
    }
  };

  const openEdit = (l: User) => {
    setEditLeader(l);
    setEditForm({
      name: l.name,
      phone: l.phone || '',
      specialization: l.specialization || '',
      experience: l.experience || '',
      skills: (l.skills || []).join(', '),
      bio: l.bio || '',
      profileImage: l.profileImage || '',
      showOnPublicTeam: Boolean(l.showOnPublicTeam),
      publicTitle: l.publicTitle || '',
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editLeader) return;
    try {
      await api.patch(`/admin/users/${editLeader._id}`, editForm);
      showToast('Leader profile updated.', 'success');
      setEditLeader(null);
      loadLeaders();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update leader.'), 'error');
    }
  };

  const executeStatusChange = async () => {
    if (!confirmAction) return;
    try {
      await api.patch(`/admin/leaders/${confirmAction.leader._id}/${confirmAction.action}`);
      showToast(`Leader ${confirmAction.action}d successfully.`, 'success');
      setConfirmAction(null);
      loadLeaders();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Status update failed.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-text">Team Leaders Management</h1>
        <p className="text-sm text-brand-muted">
          Review pending leader registrations, approve/reject applicants, suspend accounts, and monitor project workloads.
        </p>
      </div>

      <div className="nx-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'approved', 'rejected', 'suspended'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                statusFilter === st
                  ? 'bg-[#2563EB] text-white'
                  : 'border bg-brand-secondary text-brand-muted hover:text-brand-text'
              }`}
            >
              {st === 'all' ? 'All Leaders' : st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leaders..."
            className="nx-input !pl-9"
          />
        </div>
      </div>

      {loading ? (
        <SkeletonRows rows={5} />
      ) : leaders.length === 0 ? (
        <EmptyState
          title="No team leaders found"
          description="No team leader registrations or accounts match your current filter."
        />
      ) : (
        <div className="nx-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-brand-secondary/70 text-xs uppercase text-brand-muted">
              <tr>
                <th className="px-4 py-3.5">Leader</th>
                <th className="px-4 py-3.5">Specialization & Skills</th>
                <th className="px-4 py-3.5">Workload</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Registered</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {leaders.map((l) => (
                <tr key={l._id} className="hover:bg-brand-secondary/30">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      {l.profileImage ? (
                        <img
                          src={resolveAssetUrl(l.profileImage)}
                          alt={l.name}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] dark:bg-blue-950/60 dark:text-[#60A5FA]">
                          {l.name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <div className="font-semibold text-brand-text">{l.name}</div>
                        <div className="text-xs text-brand-muted">{l.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="text-xs font-medium text-brand-text">
                      {l.specialization || 'General'} · {l.experience || 'N/A'}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {(l.skills || []).slice(0, 3).map((s) => (
                        <span
                          key={s}
                          className="rounded bg-brand-secondary px-1.5 py-0.5 text-[10px] text-brand-muted"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-brand-muted">
                    <div>
                      {l.workload?.activeAssigned || 0} active / {l.workload?.totalAssigned || 0} projects
                    </div>
                    <div className="text-[11px]">
                      {l.workload?.managedMembers || 0} team members
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={getStatusVariant(l.accountStatus)}>{l.accountStatus}</Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-brand-muted">
                    {l.createdAt ? new Date(l.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openDetails(l._id)}
                        title="View Profile & Workload"
                        className="rounded-lg border p-1.5 text-brand-muted hover:text-brand-text"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(l)}
                        title="Edit Leader"
                        className="rounded-lg border p-1.5 text-brand-muted hover:text-brand-text"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      {l.accountStatus === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => setConfirmAction({ leader: l, action: 'approve' })}
                            title="Approve Leader"
                            className="rounded-lg border border-emerald-300 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmAction({ leader: l, action: 'reject' })}
                            title="Reject Leader"
                            className="rounded-lg border border-red-300 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      {l.accountStatus === 'approved' && (
                        <button
                          type="button"
                          onClick={() => setConfirmAction({ leader: l, action: 'suspend' })}
                          title="Suspend Leader"
                          className="rounded-lg border border-amber-300 bg-amber-50 p-1.5 text-amber-700 hover:bg-amber-100"
                        >
                          <PauseCircle className="h-4 w-4" />
                        </button>
                      )}
                      {(l.accountStatus === 'suspended' || l.accountStatus === 'rejected') && (
                        <button
                          type="button"
                          onClick={() => setConfirmAction({ leader: l, action: 'reactivate' })}
                          title="Reactivate / Approve Leader"
                          className="rounded-lg border border-emerald-300 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                        >
                          <PlayCircle className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Leader Profile Details Modal */}
      <Modal
        open={Boolean(detailModal)}
        onClose={() => setDetailModal(null)}
        title={detailModal?.leader.name || 'Leader Profile'}
        size="lg"
      >
        {detailModal && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
              <div>
                <p className="text-sm font-medium text-[#2563EB] dark:text-[#60A5FA]">
                  {detailModal.leader.specialization} · {detailModal.leader.experience}
                </p>
                <p className="mt-1 text-xs text-brand-muted">
                  {detailModal.leader.email} · {detailModal.leader.phone || 'No phone'}
                </p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs">
                  {detailModal.leader.linkedinUrl && (
                    <a href={detailModal.leader.linkedinUrl} target="_blank" rel="noreferrer" className="text-[#2563EB] hover:underline">
                      LinkedIn
                    </a>
                  )}
                  {detailModal.leader.githubUrl && (
                    <a href={detailModal.leader.githubUrl} target="_blank" rel="noreferrer" className="text-[#2563EB] hover:underline">
                      GitHub
                    </a>
                  )}
                  {detailModal.leader.portfolioUrl && (
                    <a href={detailModal.leader.portfolioUrl} target="_blank" rel="noreferrer" className="text-[#2563EB] hover:underline">
                      Portfolio
                    </a>
                  )}
                </div>
              </div>
              <Badge variant={getStatusVariant(detailModal.leader.accountStatus)}>
                {detailModal.leader.accountStatus}
              </Badge>
            </div>

            {detailModal.leader.bio && (
              <div>
                <h4 className="text-xs font-semibold uppercase text-brand-muted">Bio</h4>
                <p className="mt-1 text-sm text-brand-text">{detailModal.leader.bio}</p>
              </div>
            )}

            <div>
              <h4 className="text-xs font-semibold uppercase text-brand-muted">
                Leader Projects ({detailModal.projects.length})
              </h4>
              <div className="mt-2 space-y-2">
                {detailModal.projects.length === 0 ? (
                  <p className="text-xs text-brand-muted">No projects assigned or created.</p>
                ) : (
                  detailModal.projects.map((p) => (
                    <Link
                      key={p._id}
                      to={`/admin/projects/${p._id}`}
                      onClick={() => setDetailModal(null)}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-xs hover:border-brand-accent"
                    >
                      <div>
                        <span className="font-semibold text-brand-text">
                          {p.projectId} · {p.name}
                        </span>
                        <div className="mt-0.5 text-[11px] text-brand-muted">
                          Client: {p.clientName} {p.budget ? `· Price: ${p.budget}` : ''}
                          {p.hosting?.productionUrl ? ` · ${p.hosting.productionUrl}` : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-brand-muted">{p.progress}%</span>
                        <Badge variant={getStatusVariant(p.status)}>{p.status}</Badge>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase text-brand-muted">
                Leader Team Members ({detailModal.managedMembers?.length || 0})
              </h4>
              <div className="mt-2 space-y-2">
                {!detailModal.managedMembers?.length ? (
                  <p className="text-xs text-brand-muted">This leader has not added custom team members yet.</p>
                ) : (
                  detailModal.managedMembers.map((m) => (
                    <div key={m._id} className="flex items-center justify-between rounded-lg border p-3 text-xs">
                      <div>
                        <span className="font-semibold text-brand-text">{m.name}</span>
                        <span className="ml-2 text-brand-muted">{m.email}</span>
                      </div>
                      <span className="text-brand-muted">{m.specialization || 'Member'}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase text-brand-muted">Recent Activity</h4>
              <div className="mt-2 max-h-40 space-y-2 overflow-y-auto">
                {detailModal.activity.length === 0 ? (
                  <p className="text-xs text-brand-muted">No recent activity.</p>
                ) : (
                  detailModal.activity.map((a) => (
                    <div key={a._id} className="flex justify-between text-xs text-brand-muted">
                      <span>{a.summary}</span>
                      <span>{new Date(a.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Leader Modal */}
      <Modal open={Boolean(editLeader)} onClose={() => setEditLeader(null)} title="Edit Team Leader">
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Name</label>
              <input
                required
                type="text"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Phone</label>
              <input
                type="text"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                className="nx-input"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Specialization</label>
              <input
                type="text"
                value={editForm.specialization}
                onChange={(e) => setEditForm({ ...editForm, specialization: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Experience</label>
              <input
                type="text"
                value={editForm.experience}
                onChange={(e) => setEditForm({ ...editForm, experience: e.target.value })}
                className="nx-input"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Skills (comma-separated)</label>
            <input
              type="text"
              value={editForm.skills}
              onChange={(e) => setEditForm({ ...editForm, skills: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Public Team Title</label>
            <input
              type="text"
              value={editForm.publicTitle}
              onChange={(e) => setEditForm({ ...editForm, publicTitle: e.target.value })}
              placeholder="Lead Full-Stack Architect"
              className="nx-input"
            />
          </div>
          <ImageUploadField
            label="Leader Photo"
            value={editForm.profileImage}
            onChange={(url) => setEditForm({ ...editForm, profileImage: url })}
          />
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={editForm.showOnPublicTeam}
              onChange={(e) => setEditForm({ ...editForm, showOnPublicTeam: e.target.checked })}
            />
            Display on Public "Our Team" Website Section
          </label>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setEditLeader(null)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="nx-btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={executeStatusChange}
        variant={confirmAction?.action === 'approve' || confirmAction?.action === 'reactivate' ? 'primary' : 'danger'}
        title={`Confirm Leader ${confirmAction?.action || ''}`}
        message={`Are you sure you want to ${confirmAction?.action} ${confirmAction?.leader.name}'s Team Leader account?`}
        confirmLabel={`Yes, ${confirmAction?.action}`}
      />
    </div>
  );
};
