import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Plus, Trash2, Users } from 'lucide-react';
import { api, getApiErrorMessage, resolveAssetUrl } from '../../services/api';
import { User } from '../../types';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonRows } from '../../components/common/Skeleton';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { useToast } from '../../context/ToastContext';

interface LeaderProjectTeam {
  _id: string;
  projectId: string;
  name: string;
  teamMembers: User[];
}

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  password: '',
  specialization: '',
  experience: '',
  skills: '',
  bio: '',
  profileImage: '',
  linkedinUrl: '',
  githubUrl: '',
  portfolioUrl: '',
};

export const LeaderTeamPage: React.FC = () => {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<LeaderProjectTeam[]>([]);
  const [myMembers, setMyMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<User | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/leader/team');
      setProjects(res.data.data.projects || []);
      setMyMembers(res.data.data.myMembers || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load team members.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingMember(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (m: User) => {
    setEditingMember(m);
    setForm({
      name: m.name,
      email: m.email,
      phone: m.phone || '',
      password: '',
      specialization: m.specialization || '',
      experience: m.experience || '',
      skills: (m.skills || []).join(', '),
      bio: m.bio || '',
      profileImage: m.profileImage || '',
      linkedinUrl: m.linkedinUrl || '',
      githubUrl: m.githubUrl || '',
      portfolioUrl: m.portfolioUrl || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingMember) {
        const { password: _p, email: _e, ...payload } = form;
        await api.patch(`/leader/team/${editingMember._id}`, payload);
        showToast('Team member updated.', 'success');
      } else {
        await api.post('/leader/team', {
          ...form,
          role: 'member',
          accountStatus: 'approved',
        });
        showToast('Team member added to your team.', 'success');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save team member.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/leader/team/${deleteTarget._id}`);
      showToast('Team member removed.', 'success');
      setDeleteTarget(null);
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to remove team member.'), 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">My Team Members</h1>
          <p className="text-sm text-brand-muted">
            Add and manage your own team members, assign them to your projects, and sync visibility with Main Admin.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="nx-btn-primary">
          <Plus className="h-4 w-4" /> Add Team Member
        </button>
      </div>

      {loading ? (
        <SkeletonRows rows={4} />
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-muted">
              My Managed Team ({myMembers.length})
            </h2>
            {myMembers.length === 0 ? (
              <EmptyState
                icon={<Users className="h-6 w-6" />}
                title="No team members added yet"
                description="Add engineers or designers to your team so you can assign them to projects and tasks."
                action={
                  <button type="button" onClick={openCreate} className="nx-btn-primary">
                    <Plus className="h-4 w-4" /> Add Team Member
                  </button>
                }
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {myMembers.map((m) => (
                  <div key={m._id} className="nx-card flex flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {m.profileImage ? (
                            <img
                              src={resolveAssetUrl(m.profileImage)}
                              alt={m.name}
                              className="h-11 w-11 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-[#2563EB] dark:bg-blue-950/60 dark:text-[#60A5FA]">
                              {m.name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <h3 className="text-sm font-semibold text-brand-text">{m.name}</h3>
                            <p className="text-xs text-[#2563EB] dark:text-[#60A5FA]">
                              {m.specialization || 'Team Member'}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(m)}
                            className="rounded-lg border p-1.5 text-brand-muted hover:text-brand-text"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(m)}
                            className="rounded-lg border p-1.5 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-brand-muted">
                        {m.email} {m.phone ? `· ${m.phone}` : ''}
                      </p>
                      {m.bio && <p className="mt-2 text-xs text-brand-muted line-clamp-2">{m.bio}</p>}
                      {m.skills?.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1">
                          {m.skills.map((s) => (
                            <span key={s} className="rounded bg-brand-secondary px-2 py-0.5 text-[11px]">
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {projects.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-muted">
                Team Assignments by Project
              </h2>
              <div className="space-y-4">
                {projects.map((p) => (
                  <div key={p._id} className="nx-card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                      <div>
                        <span className="text-xs font-mono text-brand-muted">{p.projectId}</span>
                        <h3 className="text-base font-semibold text-brand-text">{p.name}</h3>
                      </div>
                      <Link
                        to={`/leader/projects/${p._id}`}
                        className="text-xs font-medium text-[#2563EB] hover:underline"
                      >
                        Manage Project Team →
                      </Link>
                    </div>
                    {p.teamMembers.length === 0 ? (
                      <p className="pt-3 text-xs text-brand-muted">No members assigned to this project yet.</p>
                    ) : (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {p.teamMembers.map((m) => (
                          <span
                            key={m._id}
                            className="rounded-lg border bg-brand-secondary/60 px-3 py-1.5 text-xs font-medium text-brand-text"
                          >
                            {m.name} {m.specialization ? `(${m.specialization})` : ''}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingMember ? 'Edit Team Member' : 'Add My Team Member'}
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
                disabled={Boolean(editingMember)}
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={`nx-input ${editingMember ? 'opacity-70' : ''}`}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Specialization</label>
              <input
                type="text"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                placeholder="Frontend Developer"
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
                placeholder="React, TypeScript, CSS"
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Experience</label>
              <input
                type="text"
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                placeholder="3 years"
                className="nx-input"
              />
            </div>
          </div>
          {!editingMember && (
            <div>
              <label className="mb-1 block text-xs font-medium">Login Password (min 8 chars) *</label>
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
          <ImageUploadField
            label="Member Photo"
            value={form.profileImage}
            onChange={(url) => setForm({ ...form, profileImage: url })}
          />
          <div>
            <label className="mb-1 block text-xs font-medium">Bio</label>
            <textarea
              rows={2}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="nx-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="nx-btn-primary">
              {saving ? 'Saving...' : editingMember ? 'Save Changes' : 'Add Team Member'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Remove Team Member"
        message={`Remove ${deleteTarget?.name} from your team?`}
        confirmLabel="Remove"
      />
    </div>
  );
};
