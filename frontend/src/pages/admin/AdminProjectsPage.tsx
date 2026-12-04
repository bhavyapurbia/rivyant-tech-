import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  Copy,
  Edit,
  Eye,
  Globe,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import {
  Client,
  Project,
  ProjectCategory,
  ProjectPriority,
  ProjectStatus,
  PublicVisibility,
  User,
} from '../../types';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Pagination } from '../../components/common/Pagination';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonRows } from '../../components/common/Skeleton';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { PublishProjectModal } from '../../components/admin/PublishProjectModal';
import { useToast } from '../../context/ToastContext';

const INITIAL_FORM = {
  name: '',
  client: '',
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
  leader: '',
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
  publicVisibility: 'private' as PublicVisibility,
};

export const AdminProjectsPage: React.FC = () => {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [leaders, setLeaders] = useState<User[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & pagination
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [archivedFilter, setArchivedFilter] = useState('false');
  const [sortBy, setSortBy] = useState('createdAt');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const [publishTarget, setPublishTarget] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
        sortBy,
        archived: archivedFilter,
      });
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (categoryFilter !== 'all') params.set('category', categoryFilter);
      if (priorityFilter !== 'all') params.set('priority', priorityFilter);

      const res = await api.get(`/projects?${params.toString()}`);
      setProjects(res.data.data.projects || []);
      setTotalPages(res.data.data.pagination?.totalPages || 1);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load projects.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, categoryFilter, priorityFilter, archivedFilter, sortBy, showToast]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    Promise.all([
      api.get('/admin/users?status=approved'),
      api.get('/admin/clients'),
    ])
      .then(([userRes, clientRes]) => {
        const allUsers: User[] = userRes.data.data.users || [];
        setLeaders(allUsers.filter((u) => u.role === 'leader'));
        setMembers(allUsers.filter((u) => u.role === 'member' || u.role === 'leader'));
        setClients(clientRes.data.data.clients || []);
      })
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
      client: typeof p.client === 'object' && p.client ? p.client._id : (p.client as string) || '',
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
      leader: p.leader?._id || '',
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
      publicVisibility: p.publicVisibility,
    });
    setFormOpen(true);
  };

  const handleClientSelect = (clientId: string) => {
    const selected = clients.find((c) => c._id === clientId);
    setForm((prev) => ({
      ...prev,
      client: clientId,
      clientName: selected ? selected.company || selected.name : prev.clientName,
      clientContact: selected ? selected.email : prev.clientContact,
    }));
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
        client: form.client || null,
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
        leader: form.leader || null,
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
        publicVisibility: form.publicVisibility,
      };

      if (editingProject) {
        await api.patch(`/projects/${editingProject._id}`, payload);
        showToast('Project updated successfully.', 'success');
      } else {
        await api.post('/projects', payload);
        showToast('Project created successfully.', 'success');
      }
      setFormOpen(false);
      loadProjects();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save project.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleArchiveToggle = async (project: Project) => {
    try {
      await api.patch(`/projects/${project._id}`, { isArchived: !project.isArchived });
      showToast(project.isArchived ? 'Project restored.' : 'Project archived.', 'success');
      loadProjects();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update archive state.'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/projects/${deleteTarget._id}`);
      showToast('Project deleted.', 'success');
      setDeleteTarget(null);
      loadProjects();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete project.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const copyPublicLink = async (slug: string) => {
    const url = `${window.location.origin}/projects/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Public project link copied.', 'success');
    } catch {
      showToast(url, 'info');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Projects Management</h1>
          <p className="text-sm text-brand-muted">
            Create projects, assign approved leaders, track milestones, and publish selected showcases.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="nx-btn-primary">
          <Plus className="h-4 w-4" /> New Project
        </button>
      </div>

      {/* Filter Bar */}
      <div className="nx-card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search ID, name, client, tech..."
            className="nx-input !pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="nx-input"
        >
          <option value="all">All Statuses</option>
          <option value="Planning">Planning</option>
          <option value="Not Started">Not Started</option>
          <option value="In Progress">In Progress</option>
          <option value="On Hold">On Hold</option>
          <option value="Testing">Testing</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setPage(1);
            setCategoryFilter(e.target.value);
          }}
          className="nx-input"
        >
          <option value="all">All Categories</option>
          <option value="Websites">Websites</option>
          <option value="Applications">Applications</option>
          <option value="E-Commerce">E-Commerce</option>
          <option value="UI/UX">UI/UX</option>
          <option value="Software">Software</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => {
            setPage(1);
            setPriorityFilter(e.target.value);
          }}
          className="nx-input"
        >
          <option value="all">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Urgent">Urgent</option>
        </select>
        <select
          value={`${archivedFilter}:${sortBy}`}
          onChange={(e) => {
            const [arch, sort] = e.target.value.split(':');
            setArchivedFilter(arch);
            setSortBy(sort);
            setPage(1);
          }}
          className="nx-input"
        >
          <option value="false:createdAt">Active · Newest</option>
          <option value="false:progress">Active · Progress</option>
          <option value="false:expectedCompletionDate">Active · Deadline</option>
          <option value="true:createdAt">Archived Projects</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <SkeletonRows rows={6} />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Create your first project or adjust your active filters."
          action={
            <button type="button" onClick={openCreateModal} className="nx-btn-primary">
              <Plus className="h-4 w-4" /> Create Project
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {/* Compact Mobile Card View */}
          <div className="grid gap-2.5 md:hidden">
            {projects.map((p) => (
              <div key={p._id} className="nx-card space-y-2.5 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] font-semibold text-slate-500">{p.projectId}</span>
                      <Badge variant={getStatusVariant(p.status)}>{p.status}</Badge>
                      {p.publicConfig?.isPublished && <Badge variant="green">Published</Badge>}
                    </div>
                    <Link
                      to={`/admin/projects/${p._id}`}
                      className="mt-1 block truncate font-display text-sm font-bold text-slate-900 hover:text-[#2563EB]"
                    >
                      {p.name}
                    </Link>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {p.clientName}
                      {p.leader ? ` · Lead: ${p.leader.name}` : ''}
                      {p.budget ? ` · ${p.budget}` : ''}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                    {p.progress}%
                  </span>
                </div>

                <div className="h-1.5 w-full rounded-full bg-slate-100">
                  <div className="h-1.5 rounded-full bg-[#2563EB]" style={{ width: `${p.progress}%` }} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2">
                  <Link
                    to={`/admin/projects/${p._id}`}
                    className="nx-btn-primary !px-3 !py-1.5 text-[11px]"
                  >
                    <Eye className="h-3.5 w-3.5" /> Open
                  </Link>
                  <div className="flex items-center gap-1">
                    {p.publicConfig?.isPublished && (
                      <button
                        type="button"
                        onClick={() => copyPublicLink(p.slug)}
                        title="Copy public project link"
                        className="rounded-lg border p-1.5 text-slate-500 hover:text-slate-900"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setPublishTarget(p)}
                      title="Publish / Share Publicly"
                      className="rounded-lg border p-1.5 text-[#2563EB] hover:bg-blue-50"
                    >
                      <Globe className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      title="Edit Project"
                      className="rounded-lg border p-1.5 text-slate-600 hover:text-slate-900"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleArchiveToggle(p)}
                      title={p.isArchived ? 'Restore' : 'Archive'}
                      className="rounded-lg border p-1.5 text-slate-600 hover:text-amber-600"
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      title="Delete Project"
                      className="rounded-lg border p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="nx-card overflow-hidden">
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
              <thead className="border-b bg-brand-secondary/70 text-xs uppercase text-brand-muted">
                <tr>
                  <th className="px-4 py-3.5">Project</th>
                  <th className="px-4 py-3.5">Client</th>
                  <th className="px-4 py-3.5">Leader</th>
                  <th className="px-4 py-3.5">Status & Priority</th>
                  <th className="px-4 py-3.5">Progress</th>
                  <th className="px-4 py-3.5">Visibility</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {projects.map((p) => (
                  <tr key={p._id} className="hover:bg-brand-secondary/30">
                    <td className="px-4 py-3.5">
                      <Link
                        to={`/admin/projects/${p._id}`}
                        className="font-semibold text-brand-text hover:text-[#2563EB] dark:hover:text-[#60A5FA]"
                      >
                        {p.name}
                      </Link>
                      <div className="mt-0.5 text-xs text-brand-muted">
                        {p.projectId} · {p.category}
                        {p.budget ? ` · ${p.budget}` : ''}
                      </div>
                      {p.hosting?.productionUrl && (
                        <a
                          href={p.hosting.productionUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-0.5 inline-block text-[11px] text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                        >
                          {p.hosting.productionUrl}
                        </a>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-brand-text">{p.clientName}</td>
                    <td className="px-4 py-3.5 text-xs text-brand-muted">
                      {p.leader ? (
                        <div>
                          <div className="font-medium text-brand-text">{p.leader.name}</div>
                          <div className="text-[11px]">{p.leader.email}</div>
                        </div>
                      ) : (
                        <span className="italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant={getStatusVariant(p.status)}>{p.status}</Badge>
                        <Badge variant={getStatusVariant(p.priority)}>{p.priority}</Badge>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-20 rounded-full bg-brand-secondary">
                          <div
                            className="h-2 rounded-full bg-[#2563EB]"
                            style={{ width: `${p.progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium">{p.progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {p.publicConfig?.isPublished ? (
                        <div className="flex items-center gap-1.5">
                          <Badge variant="green">Published</Badge>
                          <button
                            type="button"
                            onClick={() => copyPublicLink(p.slug)}
                            title="Copy public project link"
                            className="rounded p-1 text-brand-muted hover:text-brand-text"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <Badge variant={getStatusVariant(p.publicVisibility)}>{p.publicVisibility}</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/admin/projects/${p._id}`}
                          title="Open Project Workspace"
                          className="rounded-lg border p-1.5 text-brand-muted hover:text-brand-text"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPublishTarget(p)}
                          title="Publish / Share Publicly"
                          className="rounded-lg border p-1.5 text-[#2563EB] hover:bg-blue-50 dark:text-[#60A5FA] dark:hover:bg-blue-950/40"
                        >
                          <Globe className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          title="Edit Project"
                          className="rounded-lg border p-1.5 text-brand-muted hover:text-brand-text"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleArchiveToggle(p)}
                          title={p.isArchived ? 'Restore' : 'Archive'}
                          className="rounded-lg border p-1.5 text-brand-muted hover:text-amber-600"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          title="Delete Project"
                          className="rounded-lg border p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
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
          <div className="px-4 pb-4">
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingProject ? `Edit ${editingProject.projectId}` : 'Create New Project'}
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
              <label className="mb-1.5 block text-xs font-medium">Link Existing Client</label>
              <select
                value={form.client}
                onChange={(e) => handleClientSelect(e.target.value)}
                className="nx-input"
              >
                <option value="">-- Optional / Manual Client --</option>
                {clients.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.company ? `${c.company} (${c.name})` : c.name}
                  </option>
                ))}
              </select>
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
              <label className="mb-1.5 block text-xs font-medium">Client Contact Information</label>
              <input
                type="text"
                value={form.clientContact}
                onChange={(e) => setForm({ ...form, clientContact: e.target.value })}
                placeholder="email or phone (kept private)"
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
                placeholder="SaaS Portal, Storefront..."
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium">Assigned Team Leader</label>
              <select
                value={form.leader}
                onChange={(e) => setForm({ ...form, leader: e.target.value })}
                className="nx-input"
              >
                <option value="">-- Unassigned --</option>
                {leaders.map((l) => (
                  <option key={l._id} value={l._id}>
                    {l.name} ({l.specialization || l.email})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Public Visibility</label>
              <select
                value={form.publicVisibility}
                onChange={(e) => setForm({ ...form, publicVisibility: e.target.value as PublicVisibility })}
                className="nx-input"
              >
                <option value="private">Private (Admin & Assigned Leader only)</option>
                <option value="internal">Internal (Company internal)</option>
                <option value="public">Public Showcase</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">Team Members</label>
            <div className="flex flex-wrap gap-2 rounded-xl border bg-brand-secondary/50 p-3">
              {members.length === 0 ? (
                <span className="text-xs text-brand-muted">No approved team members yet.</span>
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

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium">Technologies (comma-separated)</label>
              <input
                type="text"
                value={form.technologies}
                onChange={(e) => setForm({ ...form, technologies: e.target.value })}
                placeholder="React, TypeScript, Node.js, MongoDB"
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Frontend Tech</label>
              <input
                type="text"
                value={form.frontendTech}
                onChange={(e) => setForm({ ...form, frontendTech: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Backend / DB Tech</label>
              <input
                type="text"
                value={form.backendTech}
                onChange={(e) => setForm({ ...form, backendTech: e.target.value })}
                placeholder="Node.js / MongoDB"
                className="nx-input"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium">Hosting Provider</label>
              <input
                type="text"
                value={form.hostingProvider}
                onChange={(e) => setForm({ ...form, hostingProvider: e.target.value })}
                placeholder="Vercel / Render / AWS"
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Deployment URL</label>
              <input
                type="text"
                value={form.productionUrl}
                onChange={(e) => setForm({ ...form, productionUrl: e.target.value })}
                placeholder="https://..."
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium">Repository URL</label>
              <input
                type="text"
                value={form.repositoryUrl}
                onChange={(e) => setForm({ ...form, repositoryUrl: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Project Budget (Private)</label>
              <input
                type="text"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                placeholder="$15,000 (Admin only)"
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
            <label className="mb-1.5 block text-xs font-medium">Internal Notes (No secrets/passwords)</label>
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
              {saving ? 'Saving...' : editingProject ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>

      <PublishProjectModal
        open={Boolean(publishTarget)}
        project={publishTarget}
        onClose={() => setPublishTarget(null)}
        onUpdated={() => loadProjects()}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Project"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name}" (${deleteTarget?.projectId}) and all its tasks, milestones, updates, and files?`}
        confirmLabel="Delete Project"
      />
    </div>
  );
};
