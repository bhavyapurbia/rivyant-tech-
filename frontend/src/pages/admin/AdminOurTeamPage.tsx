import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Edit,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Image as ImageIcon,
  Linkedin,
  Plus,
  Search,
  Trash2,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { api, getApiErrorMessage, resolveAssetUrl } from '../../services/api';
import { User, UserRole } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Skeleton';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { useToast } from '../../context/ToastContext';

type FilterTab = 'all' | 'public' | 'hidden' | 'leader' | 'member';

interface TeamFormState {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'member' | 'leader';
  publicTitle: string;
  specialization: string;
  experience: string;
  teamOrder: number;
  skills: string;
  bio: string;
  profileImage: string;
  linkedinUrl: string;
  portfolioUrl: string;
  showOnPublicTeam: boolean;
}

const INITIAL_FORM: TeamFormState = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: 'member',
  publicTitle: '',
  specialization: '',
  experience: '',
  teamOrder: 0,
  skills: '',
  bio: '',
  profileImage: '',
  linkedinUrl: '',
  portfolioUrl: '',
  showOnPublicTeam: true,
};

const getRoleBadgeVariant = (role: UserRole): 'blue' | 'purple' | 'green' => {
  if (role === 'admin') return 'purple';
  if (role === 'leader') return 'blue';
  return 'green';
};

export const AdminOurTeamPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [members, setMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState<TeamFormState>(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const loadTeam = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users?status=approved');
      setMembers(res.data.data.users || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to fetch team members from database.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...INITIAL_FORM, teamOrder: members.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (m: User) => {
    setEditing(m);
    setForm({
      name: m.name,
      email: m.email,
      phone: m.phone || '',
      password: '',
      role: m.role === 'leader' ? 'leader' : 'member',
      publicTitle: m.publicTitle || '',
      specialization: m.specialization || '',
      experience: m.experience || '',
      teamOrder: m.teamOrder ?? 0,
      skills: (m.skills || []).join(', '),
      bio: m.bio || '',
      profileImage: m.profileImage || '',
      linkedinUrl: m.linkedinUrl || '',
      portfolioUrl: m.portfolioUrl || '',
      showOnPublicTeam: Boolean(m.showOnPublicTeam),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const { password: _p, email: _e, role: _r, ...updatePayload } = form;
        await api.patch(`/admin/users/${editing._id}`, {
          ...updatePayload,
          teamOrder: Number(form.teamOrder) || 0,
        });
        showToast('Our Team member saved to database.', 'success');
      } else {
        await api.post('/admin/users', {
          ...form,
          teamOrder: Number(form.teamOrder) || 0,
          accountStatus: 'approved',
        });
        showToast('New team member added to database.', 'success');
      }
      setModalOpen(false);
      loadTeam();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save team member.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublicVisibility = async (m: User) => {
    try {
      await api.patch(`/admin/users/${m._id}`, { showOnPublicTeam: !m.showOnPublicTeam });
      showToast(
        !m.showOnPublicTeam
          ? `${m.name} is now visible on the public /team page.`
          : `${m.name} hidden from the public /team page.`,
        'success'
      );
      loadTeam();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update visibility.'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/users/${deleteTarget._id}`);
      showToast('Team member removed from database.', 'success');
      setDeleteTarget(null);
      loadTeam();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to remove team member.'), 'error');
    }
  };

  const stats = useMemo(() => {
    const publicCount = members.filter((m) => m.showOnPublicTeam).length;
    const withPhoto = members.filter((m) => Boolean(m.profileImage)).length;
    return {
      total: members.length,
      publicCount,
      withPhoto,
      hiddenCount: members.length - publicCount,
    };
  }, [members]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (filterTab === 'public' && !m.showOnPublicTeam) return false;
      if (filterTab === 'hidden' && m.showOnPublicTeam) return false;
      if (filterTab === 'leader' && m.role !== 'leader') return false;
      if (filterTab === 'member' && m.role !== 'member') return false;

      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.publicTitle || '').toLowerCase().includes(q) ||
        (m.specialization || '').toLowerCase().includes(q) ||
        (m.skills || []).some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [members, filterTab, search]);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
            Our Team Page Manager
          </h1>
          <p className="text-xs text-slate-600 sm:text-sm">
            Upload member photos, edit bios & titles, set display order, and toggle visibility — all saved to & fetched from MongoDB.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/team"
            target="_blank"
            className="nx-btn-secondary !px-3 !py-1.5 text-xs"
          >
            View Live /team <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={openCreate}
            className="nx-btn-primary !px-3.5 !py-2 text-xs"
          >
            <Plus className="h-4 w-4" /> Add Team Member
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        <div className="nx-card flex items-center justify-between p-3 sm:p-4">
          <div>
            <p className="text-[11px] font-medium text-slate-500 sm:text-xs">Total Team</p>
            <p className="mt-0.5 text-lg font-bold text-slate-900 sm:mt-1 sm:text-2xl">{stats.total}</p>
          </div>
          <div className="rounded-xl bg-blue-50 p-2 text-blue-600 ring-1 ring-blue-200/70 sm:p-2.5">
            <Users className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>

        <div className="nx-card flex items-center justify-between p-3 sm:p-4">
          <div>
            <p className="text-[11px] font-medium text-slate-500 sm:text-xs">Live on /team</p>
            <p className="mt-0.5 text-lg font-bold text-emerald-700 sm:mt-1 sm:text-2xl">{stats.publicCount}</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600 ring-1 ring-emerald-200/70 sm:p-2.5">
            <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>

        <div className="nx-card flex items-center justify-between p-3 sm:p-4">
          <div>
            <p className="text-[11px] font-medium text-slate-500 sm:text-xs">DB Photos Saved</p>
            <p className="mt-0.5 text-lg font-bold text-violet-700 sm:mt-1 sm:text-2xl">{stats.withPhoto}</p>
          </div>
          <div className="rounded-xl bg-violet-50 p-2 text-violet-600 ring-1 ring-violet-200/70 sm:p-2.5">
            <ImageIcon className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>

        <div className="nx-card flex items-center justify-between p-3 sm:p-4">
          <div>
            <p className="text-[11px] font-medium text-slate-500 sm:text-xs">Hidden Profiles</p>
            <p className="mt-0.5 text-lg font-bold text-slate-700 sm:mt-1 sm:text-2xl">{stats.hiddenCount}</p>
          </div>
          <div className="rounded-xl bg-slate-100 p-2 text-slate-600 ring-1 ring-slate-200 sm:p-2.5">
            <EyeOff className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="nx-card flex flex-col justify-between gap-2.5 p-3.5 sm:p-4 md:flex-row md:items-center">
        <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5 sm:gap-2">
          {[
            { id: 'all', label: 'All Team' },
            { id: 'public', label: 'Visible on /team' },
            { id: 'hidden', label: 'Hidden' },
            { id: 'leader', label: 'Leaders' },
            { id: 'member', label: 'Members' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id as FilterTab)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                filterTab === tab.id
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white shadow-soft'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, role, skills..."
            className="nx-input !pl-9"
          />
        </div>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filteredMembers.length === 0 ? (
        <EmptyState
          title="No team profiles match this filter"
          description="Add a team member with their photo & details or clear your active filter."
          action={
            <button type="button" onClick={openCreate} className="nx-btn-primary">
              <Plus className="h-4 w-4" /> Add Team Member
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMembers.map((m) => {
            const isSelf = currentUser?._id === m._id;
            return (
              <article key={m._id} className="nx-card flex flex-col overflow-hidden transition hover:shadow-card">
                {/* Image fetched from MongoDB */}
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-200/80 bg-slate-50">
                  {m.profileImage ? (
                    <img
                      src={resolveAssetUrl(m.profileImage)}
                      alt={m.name}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-violet-50 to-emerald-50">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white bg-white text-xl font-bold text-[#2563EB] shadow-card">
                        {m.name ? m.name.charAt(0).toUpperCase() : <UserIcon className="h-7 w-7" />}
                      </div>
                      <span className="mt-2 text-[11px] font-medium text-slate-500">No photo uploaded</span>
                    </div>
                  )}

                  <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
                    <Badge variant={getRoleBadgeVariant(m.role)}>
                      {m.role === 'admin' ? 'Admin' : m.role === 'leader' ? 'Leader' : 'Member'}
                    </Badge>
                    <span className="rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-slate-700 shadow-soft">
                      Order #{m.teamOrder ?? 0}
                    </span>
                  </div>

                  <div className="absolute right-2.5 top-2.5">
                    <Badge variant={m.showOnPublicTeam ? 'green' : 'neutral'}>
                      {m.showOnPublicTeam ? 'Visible on /team' : 'Hidden'}
                    </Badge>
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-base font-bold text-slate-900">{m.name}</h2>
                      <p className="truncate text-xs font-semibold text-[#2563EB]">
                        {m.publicTitle || m.specialization || 'Team Specialist'}
                      </p>
                    </div>
                    {m.experience && (
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                        {m.experience}
                      </span>
                    )}
                  </div>

                  {m.bio && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">{m.bio}</p>
                  )}

                  {m.skills?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {m.skills.slice(0, 4).map((s) => (
                        <span
                          key={s}
                          className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}

                  {(m.linkedinUrl || m.portfolioUrl) && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                      {m.linkedinUrl && (
                        <a
                          href={m.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-0.5 text-[11px] hover:text-blue-600"
                        >
                          <Linkedin className="h-3 w-3" /> LinkedIn
                        </a>
                      )}
                      {m.portfolioUrl && (
                        <a
                          href={m.portfolioUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-0.5 text-[11px] hover:text-emerald-600"
                        >
                          <Globe className="h-3 w-3" /> Portfolio
                        </a>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-auto flex items-center gap-2 border-t border-slate-100 pt-3.5">
                    <button
                      type="button"
                      onClick={() => togglePublicVisibility(m)}
                      className={`flex-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition inline-flex items-center justify-center gap-1.5 ${
                        m.showOnPublicTeam
                          ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      {m.showOnPublicTeam ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" /> Hide
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Show on /team
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      className="nx-btn-primary !px-3 !py-1.5 text-xs"
                    >
                      <Edit className="h-3.5 w-3.5" /> Edit
                    </button>
                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(m)}
                        aria-label={`Remove ${m.name}`}
                        className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Team Profile: ${editing.name}` : 'Add Member to Our Team Page'}
        subtitle="Member details and uploaded photos are saved directly to MongoDB and displayed on the public /team page."
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <ImageUploadField
            label="Member Portrait Photo (Saved in Database)"
            value={form.profileImage}
            onChange={(url) => setForm({ ...form, profileImage: url })}
          />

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
              <label className="mb-1 block text-xs font-medium">Email Address *</label>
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

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Public Display Title</label>
              <input
                type="text"
                value={form.publicTitle}
                onChange={(e) => setForm({ ...form, publicTitle: e.target.value })}
                placeholder="Lead Architect"
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Specialization</label>
              <input
                type="text"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                placeholder="Full-Stack Engineering"
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Display Order</label>
              <input
                type="number"
                min={0}
                value={form.teamOrder}
                onChange={(e) => setForm({ ...form, teamOrder: Number(e.target.value) })}
                className="nx-input"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Experience</label>
              <input
                type="text"
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                placeholder="5 years"
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Skills (comma-separated)</label>
              <input
                type="text"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="React, TypeScript, Node.js"
                className="nx-input"
              />
            </div>
          </div>

          {!editing && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Account Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as 'member' | 'leader' })}
                  className="nx-input"
                >
                  <option value="member">Team Member</option>
                  <option value="leader">Team Leader</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Initial Password (min 8 chars) *</label>
                <input
                  required
                  minLength={8}
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="nx-input"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium">Short Public Bio</label>
            <textarea
              rows={2}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Brief overview of expertise and role on the Rivyant team..."
              className="nx-input"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">LinkedIn URL (Optional)</label>
              <input
                type="url"
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                placeholder="https://linkedin.com/in/..."
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Portfolio / Website URL (Optional)</label>
              <input
                type="url"
                value={form.portfolioUrl}
                onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                placeholder="https://..."
                className="nx-input"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-xs font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={form.showOnPublicTeam}
              onChange={(e) => setForm({ ...form, showOnPublicTeam: e.target.checked })}
            />
            Show on public Our Team (/team) page & Home team slider
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="nx-btn-primary">
              {saving ? 'Saving...' : editing ? 'Save Team Profile' : 'Add to Our Team'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Remove Team Member"
        message={`Remove ${deleteTarget?.name} from Rivyant's team database?`}
        confirmLabel="Remove"
      />
    </div>
  );
};
