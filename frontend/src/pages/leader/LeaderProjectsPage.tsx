import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Edit, ExternalLink, Plus, Search } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import {
  Project,
  ProjectCategory,
  ProjectPriority,
  ProjectStatus,
  User,
} from '../../types';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Skeleton';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { useToast } from '../../context/ToastContext';

const INITIAL_FORM = {
  name: '',
  clientName: '',
  clientContact: '',
  description: '',
  category: 'Websites' as ProjectCategory,
  projectType: '',
  startDate: '',
  expectedCompletionDate: '',
  actualCompletionDate: '',
  status: 'Planning' as ProjectStatus,
  priority: 'Medium' as ProjectPriority,
  progress: 0,
  teamMembers: [] as string[],
  technologies: '',
  frontendTech: '',
  backendTech: '',
  databaseTech: '',
  hostingProvider: '',
  hostingPlatform: '',
  productionUrl: '',
  stagingUrl: '',
  domainName: '',
  deploymentNotes: '',
  repositoryUrl: '',
  budget: '',
  internalNotes: '',
  primaryImage: '',
};

export const LeaderProjectsPage: React.FC = () => {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);
      const res = await api.get(`/projects?${params.toString()}`);
      setProjects(res.data.data.projects || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load projects.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api
      .get('/leader/team')
      .then((res) => setMembers(res.data.data.availableMembers || []))
      .catch(() => {});
  }, []);

  const openCreateModal = () => {
    setEditingProject(null);
    setForm(INITIAL_FORM);
    setFormOpen(true);
  };

  const openEditModal = (p: Project) => {
    setEditingProject(p);
    setForm({
      name: p.name,
      clientName: p.clientName,
      clientContact: p.clientContact || '',
      description: p.description,
      category: p.category,
      projectType: p.projectType || '',
      startDate: p.startDate ? p.startDate.slice(0, 10) : '',
      expectedCompletionDate: p.expectedCompletionDate ? p.expectedCompletionDate.slice(0, 10) : '',
      actualCompletionDate: p.actualCompletionDate ? p.actualCompletionDate.slice(0, 10) : '',
      status: p.status,
      priority: p.priority,
      progress: p.progress,
      teamMembers: (p.teamMembers || []).map((m) => m._id),
      technologies: (p.technologies || []).join(', '),
      frontendTech: p.frontendTech || '',
      backendTech: p.backendTech || '',
      databaseTech: p.databaseTech || '',
      hostingProvider: p.hosting?.provider || '',
      hostingPlatform: p.hosting?.platform || '',
      productionUrl: p.hosting?.productionUrl || '',
      stagingUrl: p.hosting?.stagingUrl || '',
      domainName: p.hosting?.domainName || '',
      deploymentNotes: p.hosting?.deploymentNotes || '',
      repositoryUrl: p.repositoryUrl || '',
      budget: p.budget || '',
      internalNotes: p.internalNotes || '',
      primaryImage: p.images?.[0] || '',
    });
    setFormOpen(true);
  };

  const toggleTeamMember = (memberId: string) => {
    setForm((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.includes(memberId)
        ? prev.teamMembers.filter((id) => id !== memberId)
        : [...prev.teamMembers, memberId],
    }));
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        clientName: form.clientName,
        clientContact: form.clientContact,
        description: form.description,
        category: form.category,
        projectType: form.projectType,
        startDate: form.startDate || null,
        expectedCompletionDate: form.expectedCompletionDate || null,
        actualCompletionDate: form.actualCompletionDate || null,
        status: form.status,
        priority: form.priority,
        progress: Number(form.progress),
        teamMembers: form.teamMembers,
        technologies: form.technologies,
        frontendTech: form.frontendTech,
        backendTech: form.backendTech,
        databaseTech: form.databaseTech,
        hosting: {
          provider: form.hostingProvider,
          platform: form.hostingPlatform,
          productionUrl: form.productionUrl,
          stagingUrl: form.stagingUrl,
          domainName: form.domainName,
          deploymentNotes: form.deploymentNotes,
        },
        repositoryUrl: form.repositoryUrl,
        budget: form.budget,
        internalNotes: form.internalNotes,
        images: form.primaryImage ? [form.primaryImage] : [],
      };

      if (editingProject) {
        await api.patch(`/projects/${editingProject._id}`, payload);
        showToast('Project updated successfully.', 'success');
      } else {
        await api.post('/projects', payload);
        showToast('Project created and synced to Admin Panel.', 'success');
      }
      setFormOpen(false);
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save project.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">My Projects</h1>
          <p className="text-sm text-brand-muted">
            Add projects, update status, pricing, live links, and manage team delivery. All updates sync with Main Admin.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="nx-btn-primary">
          <Plus className="h-4 w-4" /> New Project
        </button>
      </div>

      <div className="nx-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="nx-input !pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="nx-input sm:w-52"
        >
          <option value="all">All Statuses</option>
          <option value="Planning">Planning</option>
          <option value="Not Started">Not Started</option>
          <option value="In Progress">In Progress</option>
          <option value="Testing">Testing</option>
          <option value="On Hold">On Hold</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Create your first project or wait for an assignment from the Main Admin."
          action={
            <button type="button" onClick={openCreateModal} className="nx-btn-primary">
              <Plus className="h-4 w-4" /> Add Project
            </button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <div key={p._id} className="nx-card flex flex-col justify-between p-3.5 sm:p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-semibold text-brand-muted">{p.projectId}</span>
                  <div className="flex items-center gap-1.5">
                    <Badge variant={getStatusVariant(p.status)}>{p.status}</Badge>
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      title="Quick Edit Project"
                      className="rounded-lg border p-1 text-brand-muted hover:text-brand-text"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <h2 className="mt-2 text-base font-semibold text-brand-text sm:mt-2.5 sm:text-lg">{p.name}</h2>
                <p className="mt-0.5 text-[11px] text-brand-muted sm:mt-1 sm:text-xs">
                  Client: {p.clientName} · {p.category}
                  {p.budget ? ` · ${p.budget}` : ''}
                </p>
                <p className="mt-1.5 line-clamp-2 text-xs text-brand-muted sm:mt-2.5 sm:text-sm">{p.description}</p>

                {p.hosting?.productionUrl && (
                  <a
                    href={p.hosting.productionUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline sm:text-xs"
                  >
                    Live Link <ExternalLink className="h-3 w-3" />
                  </a>
                )}

                <div className="mt-3 sm:mt-4">
                  <div className="flex justify-between text-[11px] sm:text-xs">
                    <span className="text-brand-muted">Progress</span>
                    <span className="font-semibold">{p.progress}%</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-brand-secondary sm:mt-1.5 sm:h-2">
                    <div className="h-1.5 rounded-full bg-[#2563EB] sm:h-2" style={{ width: `${p.progress}%` }} />
                  </div>
                </div>
              </div>

              <div className="mt-3 border-t pt-3 sm:mt-5 sm:pt-4">
                <Link to={`/leader/projects/${p._id}`} className="nx-btn-primary w-full !py-2 text-xs">
                  Open Workspace <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Project Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingProject ? `Edit ${editingProject.projectId}` : 'Add New Project'}
        size="xl"
      >
        <form onSubmit={handleSaveProject} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium">Project Name *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Project Price / Budget</label>
              <input
                type="text"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                placeholder="$5,000"
                className="nx-input"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium">Client Name *</label>
              <input
                required
                type="text"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Client Contact</label>
              <input
                type="text"
                value={form.clientContact}
                onChange={(e) => setForm({ ...form, clientContact: e.target.value })}
                placeholder="email or phone"
                className="nx-input"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">Project Description *</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="nx-input"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ProjectCategory })}
                className="nx-input"
              >
                <option value="Websites">Websites</option>
                <option value="Applications">Applications</option>
                <option value="E-Commerce">E-Commerce</option>
                <option value="UI/UX">UI/UX</option>
                <option value="Software">Software</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Project Type</label>
              <input
                type="text"
                value={form.projectType}
                onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                placeholder="SaaS, Storefront..."
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
                className="nx-input"
              >
                <option value="Planning">Planning</option>
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="On Hold">On Hold</option>
                <option value="Testing">Testing</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as ProjectPriority })}
                className="nx-input"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium">Start Date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Expected Completion</label>
              <input
                type="date"
                value={form.expectedCompletionDate}
                onChange={(e) => setForm({ ...form, expectedCompletionDate: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Actual Completion</label>
              <input
                type="date"
                value={form.actualCompletionDate}
                onChange={(e) => setForm({ ...form, actualCompletionDate: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Progress ({form.progress}%)</label>
              <input
                type="range"
                min={0}
                max={100}
                value={form.progress}
                onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })}
                className="mt-2 w-full"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">Assign Team Members</label>
            <div className="flex flex-wrap gap-2 rounded-xl border bg-brand-secondary/50 p-3">
              {members.length === 0 ? (
                <span className="text-xs text-brand-muted">
                  No team members yet. Add your team members under Team Members.
                </span>
              ) : (
                members.map((m) => (
                  <label
                    key={m._id}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs ${
                      form.teamMembers.includes(m._id)
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-[#60A5FA]'
                        : 'bg-brand-card text-brand-muted'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={form.teamMembers.includes(m._id)}
                      onChange={() => toggleTeamMember(m._id)}
                      className="hidden"
                    />
                    {m.name}
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium">Live / Production Link</label>
              <input
                type="url"
                value={form.productionUrl}
                onChange={(e) => setForm({ ...form, productionUrl: e.target.value })}
                placeholder="https://..."
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Staging Link</label>
              <input
                type="url"
                value={form.stagingUrl}
                onChange={(e) => setForm({ ...form, stagingUrl: e.target.value })}
                placeholder="https://..."
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Repository Link</label>
              <input
                type="url"
                value={form.repositoryUrl}
                onChange={(e) => setForm({ ...form, repositoryUrl: e.target.value })}
                placeholder="https://github.com/..."
                className="nx-input"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium">Technologies (comma-separated)</label>
              <input
                type="text"
                value={form.technologies}
                onChange={(e) => setForm({ ...form, technologies: e.target.value })}
                placeholder="React, Node.js, MongoDB"
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Hosting Provider</label>
              <input
                type="text"
                value={form.hostingProvider}
                onChange={(e) => setForm({ ...form, hostingProvider: e.target.value })}
                placeholder="Vercel / Render"
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Domain Name</label>
              <input
                type="text"
                value={form.domainName}
                onChange={(e) => setForm({ ...form, domainName: e.target.value })}
                placeholder="example.com"
                className="nx-input"
              />
            </div>
          </div>

          <ImageUploadField
            label="Project Cover Image"
            value={form.primaryImage}
            onChange={(url) => setForm({ ...form, primaryImage: url })}
          />

          <div>
            <label className="mb-1.5 block text-xs font-medium">Project Notes</label>
            <textarea
              rows={2}
              value={form.internalNotes}
              onChange={(e) => setForm({ ...form, internalNotes: e.target.value })}
              className="nx-input"
            />
          </div>

          <div className="flex justify-end gap-3 border-t pt-4">
            <button type="button" onClick={() => setFormOpen(false)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="nx-btn-primary">
              {saving ? 'Saving...' : editingProject ? 'Save Project' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
