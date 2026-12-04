import React, { useCallback, useEffect, useState } from 'react';
import { Edit, Globe, Plus, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage, resolveAssetUrl } from '../../services/api';
import { User } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SkeletonRows } from '../../components/common/Skeleton';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { useToast } from '../../context/ToastContext';

export const AdminTeamMembersPage: React.FC = () => {
  const { showToast } = useToast();
  const [members, setMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    specialization: '',
    experience: '',
    skills: '',
    bio: '',
    publicTitle: '',
    profileImage: '',
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    showOnPublicTeam: true,
  });

  const loadMembers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users?role=member');
      setMembers(res.data.data.users || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load team members.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      email: '',
      phone: '',
      password: '',
      specialization: '',
      experience: '',
      skills: '',
      bio: '',
      publicTitle: '',
      profileImage: '',
      linkedinUrl: '',
      githubUrl: '',
      portfolioUrl: '',
      showOnPublicTeam: true,
    });
    setModalOpen(true);
  };

  const openEdit = (m: User) => {
    setEditing(m);
    setForm({
      name: m.name,
      email: m.email,
      phone: m.phone || '',
      password: '',
      specialization: m.specialization || '',
      experience: m.experience || '',
      skills: (m.skills || []).join(', '),
      bio: m.bio || '',
      publicTitle: m.publicTitle || '',
      profileImage: m.profileImage || '',
      linkedinUrl: m.linkedinUrl || '',
      githubUrl: m.githubUrl || '',
      portfolioUrl: m.portfolioUrl || '',
      showOnPublicTeam: Boolean(m.showOnPublicTeam),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        const { password: _p, email: _e, ...updatePayload } = form;
        await api.patch(`/admin/users/${editing._id}`, updatePayload);
        showToast('Team member updated.', 'success');
      } else {
        await api.post('/admin/users', {
          ...form,
          role: 'member',
          accountStatus: 'approved',
        });
        showToast('Team member added.', 'success');
      }
      setModalOpen(false);
      loadMembers();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save member.'), 'error');
    }
  };

  const togglePublicTeam = async (user: User) => {
    try {
      await api.patch(`/admin/users/${user._id}`, { showOnPublicTeam: !user.showOnPublicTeam });
      showToast('Public team visibility updated.', 'success');
      loadMembers();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Update failed.'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/users/${deleteTarget._id}`);
      showToast('Team member removed.', 'success');
      setDeleteTarget(null);
      loadMembers();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to remove member.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Team Members</h1>
          <p className="text-sm text-brand-muted">
            Manage engineering team members assignable to projects and public team profiles.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="nx-btn-primary">
          <Plus className="h-4 w-4" /> Add Team Member
        </button>
      </div>

      {loading ? (
        <SkeletonRows rows={4} />
      ) : (
        <div className="nx-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-brand-secondary/70 text-xs uppercase text-brand-muted">
              <tr>
                <th className="px-4 py-3.5">Member</th>
                <th className="px-4 py-3.5">Team Leader</th>
                <th className="px-4 py-3.5">Specialization</th>
                <th className="px-4 py-3.5">Skills</th>
                <th className="px-4 py-3.5">Public Website</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {members.map((m) => (
                <tr key={m._id}>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      {m.profileImage ? (
                        <img
                          src={resolveAssetUrl(m.profileImage)}
                          alt={m.name}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] dark:bg-blue-950/60 dark:text-[#60A5FA]">
                          {m.name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <div className="font-semibold text-brand-text">{m.name}</div>
                        <div className="text-xs text-brand-muted">{m.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {m.managedByLeader && typeof m.managedByLeader === 'object' ? (
                      <div>
                        <span className="font-medium text-[#2563EB] dark:text-[#60A5FA]">
                          {m.managedByLeader.name}
                        </span>
                        <div className="text-[11px] text-brand-muted">{m.managedByLeader.email}</div>
                      </div>
                    ) : (
                      <span className="text-brand-muted">Admin / Company</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-brand-text">
                    {m.publicTitle || m.specialization || '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {(m.skills || []).slice(0, 4).map((s) => (
                        <span key={s} className="rounded bg-brand-secondary px-2 py-0.5 text-[11px]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <button type="button" onClick={() => togglePublicTeam(m)}>
                      <Badge variant={m.showOnPublicTeam ? 'green' : 'neutral'}>
                        <Globe className="mr-1 h-3 w-3" />
                        {m.showOnPublicTeam ? 'Visible' : 'Hidden'}
                      </Badge>
                    </button>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(m)}
                        title="Edit Team Member"
                        className="rounded-lg border p-1.5 text-brand-muted hover:text-brand-text"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(m)}
                        title="Remove Team Member"
                        className="rounded-lg border p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Team Member' : 'Add Team Member'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Full Name *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Email *</label>
              <input
                required
                disabled={Boolean(editing)}
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={`nx-input ${editing ? 'opacity-70' : ''}`}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Specialization</label>
              <input
                type="text"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                placeholder="Frontend Engineer"
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Public Display Title</label>
              <input
                type="text"
                value={form.publicTitle}
                onChange={(e) => setForm({ ...form, publicTitle: e.target.value })}
                placeholder="Senior Frontend Engineer"
                className="nx-input"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Skills (comma-separated)</label>
              <input
                type="text"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                className="nx-input"
              />
            </div>
            {!editing && (
              <div>
                <label className="mb-1 block text-xs font-medium">Initial Password (min 8) *</label>
                <input
                  required
                  minLength={8}
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="nx-input"
                />
              </div>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Short Bio</label>
            <textarea
              rows={2}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="nx-input"
            />
          </div>
          <ImageUploadField
            label="Member Photo"
            value={form.profileImage}
            onChange={(url) => setForm({ ...form, profileImage: url })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Experience</label>
              <input
                type="text"
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                placeholder="4 years"
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">LinkedIn URL</label>
              <input
                type="url"
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                className="nx-input"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Portfolio URL</label>
              <input
                type="url"
                value={form.portfolioUrl}
                onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                className="nx-input"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.showOnPublicTeam}
              onChange={(e) => setForm({ ...form, showOnPublicTeam: e.target.checked })}
            />
            Show on public website team section
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="nx-btn-primary">
              {editing ? 'Save Changes' : 'Add Member'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Remove Team Member"
        message={`Remove ${deleteTarget?.name} from Rivyant?`}
        confirmLabel="Remove"
      />
    </div>
  );
};
