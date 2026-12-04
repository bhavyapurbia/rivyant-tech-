import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileUp,
  Globe,
  Kanban,
  List,
  Lock,
  Plus,
  Send,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { api, getApiErrorMessage, resolveAssetUrl } from '../../services/api';
import {
  ActivityLog,
  Milestone,
  Project,
  ProjectFile,
  ProjectPriority,
  ProjectStatus,
  ProjectUpdate,
  Task,
  TaskPriority,
  TaskStatus,
  User,
} from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SkeletonCard } from '../../components/common/Skeleton';
import { PublishProjectModal } from '../../components/admin/PublishProjectModal';

const TABS = [
  'Overview',
  'Team',
  'Timeline',
  'Tasks',
  'Updates',
  'Files',
  'Deployment',
  'Activity History',
  'Settings',
] as const;

type TabName = (typeof TABS)[number];

export const ProjectDetailDashboardPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';
  const basePrefix = isAdmin ? '/admin' : '/leader';

  const [activeTab, setActiveTab] = useState<TabName>('Overview');
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<Project | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [updates, setUpdates] = useState<ProjectUpdate[]>([]);
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [allMembers, setAllMembers] = useState<User[]>([]);

  // Modals & local forms
  const [publishOpen, setPublishOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [taskView, setTaskView] = useState<'kanban' | 'list'>('kanban');
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assignedMember: '',
    dueDate: '',
    priority: 'Medium' as TaskPriority,
    status: 'Todo' as TaskStatus,
  });

  const [milestoneModalOpen, setMilestoneModalOpen] = useState(false);
  const [milestoneForm, setMilestoneForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    status: 'Pending' as 'Pending' | 'In Progress' | 'Completed',
  });

  const [updateForm, setUpdateForm] = useState({
    title: '',
    description: '',
    progressPercentage: 0,
    currentStatus: 'In Progress',
    isApprovedForPublic: false,
  });

  const [deployForm, setDeployForm] = useState({
    provider: '',
    platform: '',
    productionUrl: '',
    stagingUrl: '',
    domainName: '',
    deploymentNotes: '',
  });

  const [settingsForm, setSettingsForm] = useState({
    status: 'Planning' as ProjectStatus,
    priority: 'Medium' as ProjectPriority,
    progress: 0,
    budget: '',
    clientName: '',
    clientContact: '',
    repositoryUrl: '',
    technologies: '',
    internalNotes: '',
  });

  const [timelineForm, setTimelineForm] = useState({
    startDate: '',
    expectedCompletionDate: '',
    actualCompletionDate: '',
  });

  const [uploadingFile, setUploadingFile] = useState(false);

  const loadProject = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await api.get(`/projects/${id}`);
      const d = res.data.data;
      setProject(d.project);
      setMilestones(d.milestones || []);
      setTasks(d.tasks || []);
      setUpdates(d.updates || []);
      setFiles(d.files || []);
      setActivities(d.activities || []);

      setUpdateForm((prev) => ({
        ...prev,
        progressPercentage: d.project.progress ?? 0,
        currentStatus: d.project.status || 'In Progress',
      }));

      setDeployForm({
        provider: d.project.hosting?.provider || '',
        platform: d.project.hosting?.platform || '',
        productionUrl: d.project.hosting?.productionUrl || '',
        stagingUrl: d.project.hosting?.stagingUrl || '',
        domainName: d.project.hosting?.domainName || '',
        deploymentNotes: d.project.hosting?.deploymentNotes || '',
      });

      setSettingsForm({
        status: d.project.status,
        priority: d.project.priority || 'Medium',
        progress: d.project.progress,
        budget: d.project.budget || '',
        clientName: d.project.clientName || '',
        clientContact: d.project.clientContact || '',
        repositoryUrl: d.project.repositoryUrl || '',
        technologies: (d.project.technologies || []).join(', '),
        internalNotes: d.project.internalNotes || '',
      });

      setTimelineForm({
        startDate: d.project.startDate ? d.project.startDate.slice(0, 10) : '',
        expectedCompletionDate: d.project.expectedCompletionDate
          ? d.project.expectedCompletionDate.slice(0, 10)
          : '',
        actualCompletionDate: d.project.actualCompletionDate
          ? d.project.actualCompletionDate.slice(0, 10)
          : '',
      });
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load project workspace.'), 'error');
      navigate(`${basePrefix}/projects`);
    } finally {
      setLoading(false);
    }
  }, [id, basePrefix, navigate, showToast]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  useEffect(() => {
    const endpoint = isAdmin ? '/admin/users?status=approved' : '/leader/team';
    api
      .get(endpoint)
      .then((res) => {
        if (isAdmin) {
          setAllMembers(res.data.data.users || []);
        } else {
          setAllMembers(res.data.data.availableMembers || []);
        }
      })
      .catch(() => {});
  }, [isAdmin]);

  if (loading || !project) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const handleToggleTeamMember = async (memberId: string) => {
    const currentIds = (project.teamMembers || []).map((m) => m._id);
    const nextIds = currentIds.includes(memberId)
      ? currentIds.filter((x) => x !== memberId)
      : [...currentIds, memberId];
    try {
      await api.patch(`/projects/${project._id}`, { teamMembers: nextIds });
      showToast('Project team updated.', 'success');
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update team.'), 'error');
    }
  };

  const handleAssignLeader = async (leaderId: string) => {
    try {
      await api.patch(`/projects/${project._id}`, { leader: leaderId || null });
      showToast('Project leader assignment updated.', 'success');
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to assign leader.'), 'error');
    }
  };

  const handleSaveTimeline = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.patch(`/projects/${project._id}`, {
        startDate: timelineForm.startDate || null,
        expectedCompletionDate: timelineForm.expectedCompletionDate || null,
        actualCompletionDate: timelineForm.actualCompletionDate || null,
      });
      showToast('Project timeline updated.', 'success');
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update timeline.'), 'error');
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/tasks', { ...taskForm, project: project._id });
      showToast('Task created.', 'success');
      setTaskModalOpen(false);
      setTaskForm({
        title: '',
        description: '',
        assignedMember: '',
        dueDate: '',
        priority: 'Medium',
        status: 'Todo',
      });
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to create task.'), 'error');
    }
  };

  const handleTaskStatusChange = async (taskId: string, status: TaskStatus) => {
    try {
      await api.patch(`/tasks/${taskId}`, { status });
      showToast(`Task moved to ${status}.`, 'success');
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update task.'), 'error');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      showToast('Task deleted.', 'success');
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete task.'), 'error');
    }
  };

  const handleCreateMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${project._id}/milestones`, milestoneForm);
      showToast('Milestone added.', 'success');
      setMilestoneModalOpen(false);
      setMilestoneForm({ title: '', description: '', dueDate: '', status: 'Pending' });
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to add milestone.'), 'error');
    }
  };

  const handleMilestoneStatus = async (milestoneId: string, status: 'Pending' | 'In Progress' | 'Completed') => {
    try {
      await api.patch(`/projects/${project._id}/milestones/${milestoneId}`, { status });
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update milestone.'), 'error');
    }
  };

  const handleDeleteMilestone = async (milestoneId: string) => {
    try {
      await api.delete(`/projects/${project._id}/milestones/${milestoneId}`);
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete milestone.'), 'error');
    }
  };

  const handlePostUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${project._id}/updates`, updateForm);
      showToast('Project update posted.', 'success');
      setUpdateForm((prev) => ({ ...prev, title: '', description: '' }));
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to post update.'), 'error');
    }
  };

  const handleApprovePublicUpdate = async (updateId: string, current: boolean) => {
    try {
      await api.patch(`/projects/${project._id}/updates/${updateId}/approve-public`, {
        isApprovedForPublic: !current,
      });
      showToast(!current ? 'Update approved for public view.' : 'Update hidden from public.', 'success');
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update visibility.'), 'error');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectId', project._id);
    formData.append('category', 'document');
    formData.append('isPublic', 'false');

    setUploadingFile(true);
    try {
      await api.post('/files/project', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('File uploaded securely.', 'success');
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'File upload failed.'), 'error');
    } finally {
      setUploadingFile(false);
      e.target.value = '';
    }
  };

  const handleDownloadFile = async (file: ProjectFile) => {
    if (file.isPublic) {
      window.open(resolveAssetUrl(file.url), '_blank');
      return;
    }
    try {
      const res = await api.get(`/files/stored/${file.storedName}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = file.originalName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to download file.'), 'error');
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    try {
      await api.delete(`/files/${fileId}`);
      showToast('File deleted.', 'success');
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete file.'), 'error');
    }
  };

  const handleSaveDeployment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.patch(`/projects/${project._id}`, { hosting: deployForm });
      showToast('Deployment metadata saved.', 'success');
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save deployment details.'), 'error');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.patch(`/projects/${project._id}`, settingsForm);
      showToast('Project settings updated.', 'success');
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update settings.'), 'error');
    }
  };

  const handleRequestCompletion = async () => {
    try {
      await api.post(`/projects/${project._id}/request-completion`);
      showToast('Project submitted for admin completion review.', 'success');
      loadProject();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to submit completion request.'), 'error');
    }
  };

  const handleDeleteProject = async () => {
    try {
      await api.delete(`/projects/${project._id}`);
      showToast('Project deleted.', 'success');
      navigate('/admin/projects');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete project.'), 'error');
    }
  };

  const copyPublicLink = async () => {
    const url = `${window.location.origin}/projects/${project.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Public showcase link copied.', 'success');
    } catch {
      showToast(url, 'info');
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div>
        <Link
          to={`${basePrefix}/projects`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-muted hover:text-brand-text"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
        </Link>
        <div className="mt-3 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-brand-secondary px-2 py-0.5 text-xs font-mono font-semibold text-brand-muted">
                {project.projectId}
              </span>
              <Badge variant={getStatusVariant(project.status)}>{project.status}</Badge>
              <Badge variant={getStatusVariant(project.priority)}>{project.priority}</Badge>
              {project.publicConfig?.isPublished && <Badge variant="green">Published Publicly</Badge>}
            </div>
            <h1 className="mt-2 text-2xl font-bold text-brand-text">{project.name}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAdmin ? (
              <>
                {project.publicConfig?.isPublished && (
                  <button type="button" onClick={copyPublicLink} className="nx-btn-secondary text-xs">
                    <Copy className="h-3.5 w-3.5" /> Copy Public Link
                  </button>
                )}
                <button type="button" onClick={() => setPublishOpen(true)} className="nx-btn-primary text-xs">
                  <Globe className="h-3.5 w-3.5" />
                  {project.publicConfig?.isPublished ? 'Manage Public Page' : 'Publish Project'}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleRequestCompletion}
                disabled={project.completionRequested || project.status === 'Completed'}
                className="nx-btn-primary text-xs"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {project.completionRequested ? 'Completion Review Submitted' : 'Submit for Completion'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 9-Tab Bar */}
      <div className="flex gap-1 overflow-x-auto border-b pb-1">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition ${
              activeTab === tab
                ? 'bg-[#2563EB] text-white'
                : 'text-brand-muted hover:bg-brand-secondary hover:text-brand-text'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'Overview' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="nx-card p-6">
              <h2 className="text-base font-semibold text-brand-text">Project Summary</h2>
              <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-brand-muted">
                {project.description}
              </p>

              <div className="mt-6">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-brand-muted">Overall Progress</span>
                  <span className="text-brand-text">{project.progress}%</span>
                </div>
                <div className="mt-2 h-2.5 w-full rounded-full bg-brand-secondary">
                  <div
                    className="h-2.5 rounded-full bg-[#2563EB]"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="nx-card p-6">
              <h2 className="text-base font-semibold text-brand-text">Technology Stack</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {(project.technologies || []).map((t) => (
                  <span key={t} className="rounded-md bg-brand-secondary px-3 py-1 text-xs font-medium">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-5 grid gap-4 border-t pt-4 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-brand-muted">Frontend:</span>{' '}
                  <strong className="text-brand-text">{project.frontendTech || '—'}</strong>
                </div>
                <div>
                  <span className="text-brand-muted">Backend:</span>{' '}
                  <strong className="text-brand-text">{project.backendTech || '—'}</strong>
                </div>
                <div>
                  <span className="text-brand-muted">Database:</span>{' '}
                  <strong className="text-brand-text">{project.databaseTech || '—'}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="nx-card p-6 text-sm space-y-3">
              <h3 className="font-semibold text-brand-text">Key Metadata</h3>
              <div className="flex justify-between">
                <span className="text-brand-muted">Client</span>
                <span className="font-medium text-brand-text">{project.clientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-muted">Category</span>
                <span className="font-medium text-brand-text">{project.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-muted">Team Leader</span>
                <span className="font-medium text-brand-text">{project.leader?.name || 'Unassigned'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-muted">Start Date</span>
                <span className="font-medium text-brand-text">
                  {project.startDate ? new Date(project.startDate).toLocaleDateString() : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-muted">Expected End</span>
                <span className="font-medium text-brand-text">
                  {project.expectedCompletionDate
                    ? new Date(project.expectedCompletionDate).toLocaleDateString()
                    : '—'}
                </span>
              </div>
              {project.budget && (
                <div className="flex justify-between border-t pt-3">
                  <span className="text-brand-muted">Project Price / Budget</span>
                  <span className="font-semibold text-brand-text">{project.budget}</span>
                </div>
              )}
              {project.hosting?.productionUrl && (
                <div className="flex justify-between">
                  <span className="text-brand-muted">Live Link</span>
                  <a
                    href={project.hosting.productionUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                  >
                    Open URL
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Team */}
      {activeTab === 'Team' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="nx-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-brand-text">Assigned Team Leader</h2>
              {isAdmin && (
                <select
                  value={project.leader?._id || ''}
                  onChange={(e) => handleAssignLeader(e.target.value)}
                  className="nx-input !w-auto !py-1.5 text-xs"
                >
                  <option value="">-- Unassigned --</option>
                  {allMembers
                    .filter((u) => u.role === 'leader')
                    .map((l) => (
                      <option key={l._id} value={l._id}>
                        {l.name}
                      </option>
                    ))}
                </select>
              )}
            </div>
            {project.leader ? (
              <div className="mt-4 flex items-center gap-4 rounded-xl border bg-brand-secondary/50 p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2563EB] text-base font-bold text-white">
                  {project.leader.name.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-brand-text">{project.leader.name}</div>
                  <div className="text-xs text-brand-muted">{project.leader.email}</div>
                  <div className="mt-1 text-xs text-[#2563EB] dark:text-[#60A5FA]">
                    {project.leader.specialization || 'Team Leader'}
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-brand-muted">No Team Leader assigned yet.</p>
            )}

            <h3 className="mt-6 text-sm font-semibold text-brand-text">Assigned Team Members</h3>
            <div className="mt-3 space-y-2.5">
              {project.teamMembers?.length === 0 ? (
                <p className="text-xs text-brand-muted">No members assigned to this project.</p>
              ) : (
                project.teamMembers.map((m) => (
                  <div key={m._id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <div className="text-sm font-medium text-brand-text">{m.name}</div>
                      <div className="text-xs text-brand-muted">{m.specialization || m.email}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleTeamMember(m._id)}
                      className="text-xs font-medium text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="nx-card p-6">
            <h2 className="text-base font-semibold text-brand-text">Manage Project Members</h2>
            <p className="mt-1 text-xs text-brand-muted">
              Click to add or remove approved team members on this project.
            </p>
            <div className="mt-4 space-y-2">
              {allMembers.map((m) => {
                const isAssigned = (project.teamMembers || []).some((tm) => tm._id === m._id);
                return (
                  <div key={m._id} className="flex items-center justify-between rounded-lg border px-3.5 py-2.5">
                    <div>
                      <div className="text-sm font-medium text-brand-text">{m.name}</div>
                      <div className="text-xs text-brand-muted">
                        {m.specialization || m.role} · {m.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleTeamMember(m._id)}
                      className={isAssigned ? 'nx-btn-secondary !py-1 text-xs' : 'nx-btn-primary !py-1 text-xs'}
                    >
                      {isAssigned ? 'Assigned' : 'Add'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Timeline & Milestones */}
      {activeTab === 'Timeline' && (
        <div className="space-y-5">
          <form onSubmit={handleSaveTimeline} className="nx-card flex flex-wrap items-end justify-between gap-4 p-5">
            <div className="grid flex-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-brand-muted">Start Date</label>
                <input
                  type="date"
                  value={timelineForm.startDate}
                  onChange={(e) => setTimelineForm({ ...timelineForm, startDate: e.target.value })}
                  className="nx-input !py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-brand-muted">Expected Completion</label>
                <input
                  type="date"
                  value={timelineForm.expectedCompletionDate}
                  onChange={(e) =>
                    setTimelineForm({ ...timelineForm, expectedCompletionDate: e.target.value })
                  }
                  className="nx-input !py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-brand-muted">Actual Completion</label>
                <input
                  type="date"
                  value={timelineForm.actualCompletionDate}
                  onChange={(e) =>
                    setTimelineForm({ ...timelineForm, actualCompletionDate: e.target.value })
                  }
                  className="nx-input !py-1.5 text-xs"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="submit" className="nx-btn-secondary !py-2 text-xs">
                Save Dates
              </button>
              <button type="button" onClick={() => setMilestoneModalOpen(true)} className="nx-btn-primary text-xs">
                <Plus className="h-4 w-4" /> Add Milestone
              </button>
            </div>
          </form>

          <div className="nx-card divide-y">
            {milestones.length === 0 ? (
              <p className="p-8 text-center text-sm text-brand-muted">No milestones created yet.</p>
            ) : (
              milestones.map((m) => (
                <div key={m._id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-brand-text">{m.title}</h3>
                      <Badge variant={getStatusVariant(m.status)}>{m.status}</Badge>
                    </div>
                    {m.description && <p className="mt-1 text-xs text-brand-muted">{m.description}</p>}
                    {m.dueDate && (
                      <p className="mt-1 text-[11px] text-brand-muted">
                        Due: {new Date(m.dueDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={m.status}
                      onChange={(e) => handleMilestoneStatus(m._id, e.target.value as any)}
                      className="nx-input !w-auto !py-1 text-xs"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteMilestone(m._id)}
                      className="rounded-lg border p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Tasks */}
      {activeTab === 'Tasks' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTaskView('kanban')}
                className={`nx-btn-secondary !py-1.5 text-xs ${taskView === 'kanban' ? '!border-[#2563EB] !text-[#2563EB]' : ''}`}
              >
                <Kanban className="h-3.5 w-3.5" /> Kanban
              </button>
              <button
                type="button"
                onClick={() => setTaskView('list')}
                className={`nx-btn-secondary !py-1.5 text-xs ${taskView === 'list' ? '!border-[#2563EB] !text-[#2563EB]' : ''}`}
              >
                <List className="h-3.5 w-3.5" /> List
              </button>
            </div>
            <button type="button" onClick={() => setTaskModalOpen(true)} className="nx-btn-primary text-xs">
              <Plus className="h-4 w-4" /> New Task
            </button>
          </div>

          {taskView === 'kanban' ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {(['Todo', 'In Progress', 'Review', 'Completed'] as TaskStatus[]).map((col) => {
                const colTasks = tasks.filter((t) => t.status === col);
                return (
                  <div key={col} className="nx-card flex flex-col bg-brand-secondary/50 p-3.5">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-brand-text">
                        {col}
                      </span>
                      <Badge variant={getStatusVariant(col)}>{colTasks.length}</Badge>
                    </div>
                    <div className="space-y-2.5">
                      {colTasks.map((t) => (
                        <div key={t._id} className="rounded-xl border bg-brand-card p-3.5 shadow-sm">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-xs font-semibold text-brand-text">{t.title}</h4>
                            <Badge variant={getStatusVariant(t.priority)}>{t.priority}</Badge>
                          </div>
                          {t.description && (
                            <p className="mt-1.5 line-clamp-2 text-[11px] text-brand-muted">{t.description}</p>
                          )}
                          <div className="mt-3 flex items-center justify-between border-t pt-2.5 text-[11px] text-brand-muted">
                            <span>{t.assignedMember?.name || 'Unassigned'}</span>
                            <select
                              value={t.status}
                              onChange={(e) => handleTaskStatusChange(t._id, e.target.value as TaskStatus)}
                              className="rounded border bg-brand-secondary px-1.5 py-0.5 text-[11px] text-brand-text"
                            >
                              <option value="Todo">Todo</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Review">Review</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </div>
                        </div>
                      ))}
                      {colTasks.length === 0 && (
                        <p className="py-6 text-center text-xs text-brand-muted">No tasks</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="nx-card overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b bg-brand-secondary/70 uppercase text-brand-muted">
                  <tr>
                    <th className="px-4 py-3">Task</th>
                    <th className="px-4 py-3">Assignee</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Due</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {tasks.map((t) => (
                    <tr key={t._id}>
                      <td className="px-4 py-3 font-medium text-brand-text">{t.title}</td>
                      <td className="px-4 py-3 text-brand-muted">{t.assignedMember?.name || '—'}</td>
                      <td className="px-4 py-3"><Badge variant={getStatusVariant(t.priority)}>{t.priority}</Badge></td>
                      <td className="px-4 py-3 text-brand-muted">
                        {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={t.status}
                          onChange={(e) => handleTaskStatusChange(t._id, e.target.value as TaskStatus)}
                          className="nx-input !w-auto !py-1 text-xs"
                        >
                          <option value="Todo">Todo</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Review">Review</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(t._id)}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Updates */}
      {activeTab === 'Updates' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handlePostUpdate} className="nx-card space-y-4 p-6 lg:col-span-5 h-fit">
            <h2 className="text-base font-semibold text-brand-text">Post Project Update</h2>
            <div>
              <label className="mb-1 block text-xs font-medium">Update Title *</label>
              <input
                required
                type="text"
                value={updateForm.title}
                onChange={(e) => setUpdateForm({ ...updateForm, title: e.target.value })}
                placeholder="Sprint 3 API integration complete"
                className="nx-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Current Status</label>
                <select
                  value={updateForm.currentStatus}
                  onChange={(e) => setUpdateForm({ ...updateForm, currentStatus: e.target.value })}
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
                  Progress ({updateForm.progressPercentage}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={updateForm.progressPercentage}
                  onChange={(e) =>
                    setUpdateForm({ ...updateForm, progressPercentage: Number(e.target.value) })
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
                value={updateForm.description}
                onChange={(e) => setUpdateForm({ ...updateForm, description: e.target.value })}
                className="nx-input"
              />
            </div>
            {isAdmin && (
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={updateForm.isApprovedForPublic}
                  onChange={(e) =>
                    setUpdateForm({ ...updateForm, isApprovedForPublic: e.target.checked })
                  }
                />
                Approve for public project showcase
              </label>
            )}
            <button type="submit" className="nx-btn-primary w-full">
              <Send className="h-4 w-4" /> Post Update
            </button>
          </form>

          <div className="space-y-4 lg:col-span-7">
            {updates.length === 0 ? (
              <div className="nx-card p-8 text-center text-sm text-brand-muted">
                No updates posted for this project yet.
              </div>
            ) : (
              updates.map((u) => (
                <div key={u._id} className="nx-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-brand-text">{u.title}</h3>
                      <p className="text-xs text-brand-muted">
                        By {u.author?.name || 'Team'} · {new Date(u.updateDate).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="blue">{u.progressPercentage}%</Badge>
                      <Badge variant={u.isApprovedForPublic ? 'green' : 'neutral'}>
                        {u.isApprovedForPublic ? 'Public Approved' : 'Internal Only'}
                      </Badge>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-brand-muted">{u.description}</p>
                  {isAdmin && (
                    <div className="mt-4 border-t pt-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleApprovePublicUpdate(u._id, u.isApprovedForPublic)}
                        className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                      >
                        {u.isApprovedForPublic ? 'Hide from Public Page' : 'Approve for Public Page'}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 6: Files */}
      {activeTab === 'Files' && (
        <div className="space-y-4">
          <div className="nx-card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <h2 className="text-base font-semibold text-brand-text">Protected Project Files</h2>
              <p className="text-xs text-brand-muted">
                Private files require authenticated Admin or assigned Team Leader authorization to download.
              </p>
            </div>
            <label className="nx-btn-primary cursor-pointer text-xs">
              <FileUp className="h-4 w-4" />
              {uploadingFile ? 'Uploading...' : 'Upload File'}
              <input type="file" onChange={handleFileUpload} className="hidden" disabled={uploadingFile} />
            </label>
          </div>

          <div className="nx-card divide-y">
            {files.length === 0 ? (
              <p className="p-8 text-center text-sm text-brand-muted">No project files uploaded yet.</p>
            ) : (
              files.map((f) => (
                <div key={f._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-brand-text">{f.originalName}</span>
                      <Badge variant={f.isPublic ? 'green' : 'amber'}>
                        {f.isPublic ? 'Public' : 'Private'}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-brand-muted">
                      {(f.size / 1024).toFixed(1)} KB · Uploaded by {f.uploadedBy?.name || 'User'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadFile(f)}
                      className="nx-btn-secondary !py-1.5 text-xs"
                    >
                      <Download className="h-3.5 w-3.5" /> Download
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFile(f._id)}
                      className="rounded-lg border p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 7: Deployment */}
      {activeTab === 'Deployment' && (
        <form onSubmit={handleSaveDeployment} className="nx-card max-w-3xl space-y-4 p-6">
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-50/70 p-4 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <strong>Security Policy:</strong> Store only hosting metadata and safe deployment URLs here. Never paste passwords, API keys, SSH keys, or server tokens into project notes.
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium">Hosting Provider</label>
              <input
                type="text"
                value={deployForm.provider}
                onChange={(e) => setDeployForm({ ...deployForm, provider: e.target.value })}
                placeholder="Vercel, Render, AWS..."
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Hosting Platform</label>
              <input
                type="text"
                value={deployForm.platform}
                onChange={(e) => setDeployForm({ ...deployForm, platform: e.target.value })}
                placeholder="Static Edge / Node Container"
                className="nx-input"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium">Production URL</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={deployForm.productionUrl}
                  onChange={(e) => setDeployForm({ ...deployForm, productionUrl: e.target.value })}
                  className="nx-input"
                />
                {deployForm.productionUrl && (
                  <a
                    href={deployForm.productionUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="nx-btn-secondary shrink-0 !px-3"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Staging URL</label>
              <input
                type="url"
                value={deployForm.stagingUrl}
                onChange={(e) => setDeployForm({ ...deployForm, stagingUrl: e.target.value })}
                className="nx-input"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">Domain Name</label>
            <input
              type="text"
              value={deployForm.domainName}
              onChange={(e) => setDeployForm({ ...deployForm, domainName: e.target.value })}
              className="nx-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">Safe Deployment Notes</label>
            <textarea
              rows={3}
              value={deployForm.deploymentNotes}
              onChange={(e) => setDeployForm({ ...deployForm, deploymentNotes: e.target.value })}
              placeholder="Build command, region, CDN notes (no secrets)"
              className="nx-input"
            />
          </div>

          <button type="submit" className="nx-btn-primary">
            Save Deployment Metadata
          </button>
        </form>
      )}

      {/* Tab 8: Activity History */}
      {activeTab === 'Activity History' && (
        <div className="nx-card divide-y">
          {activities.length === 0 ? (
            <p className="p-8 text-center text-sm text-brand-muted">No recorded activity for this project.</p>
          ) : (
            activities.map((a) => (
              <div key={a._id} className="flex items-center justify-between gap-4 p-4 text-sm">
                <div>
                  <p className="font-medium text-brand-text">{a.summary}</p>
                  <p className="text-xs text-brand-muted">
                    {a.user?.name || 'System'} · {a.action}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-brand-muted">
                  {new Date(a.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 9: Settings */}
      {activeTab === 'Settings' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={handleSaveSettings} className="nx-card space-y-4 p-6">
            <h2 className="text-base font-semibold text-brand-text">Project Details, Status & Price</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium">Status</label>
                <select
                  value={settingsForm.status}
                  onChange={(e) => setSettingsForm({ ...settingsForm, status: e.target.value as ProjectStatus })}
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
                  value={settingsForm.priority}
                  onChange={(e) => setSettingsForm({ ...settingsForm, priority: e.target.value as ProjectPriority })}
                  className="nx-input"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium">Project Price / Budget</label>
                <input
                  type="text"
                  value={settingsForm.budget}
                  onChange={(e) => setSettingsForm({ ...settingsForm, budget: e.target.value })}
                  placeholder="$5,000"
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium">
                  Progress ({settingsForm.progress}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settingsForm.progress}
                  onChange={(e) => setSettingsForm({ ...settingsForm, progress: Number(e.target.value) })}
                  className="mt-2 w-full"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium">Client Name</label>
                <input
                  type="text"
                  value={settingsForm.clientName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, clientName: e.target.value })}
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium">Client Contact</label>
                <input
                  type="text"
                  value={settingsForm.clientContact}
                  onChange={(e) => setSettingsForm({ ...settingsForm, clientContact: e.target.value })}
                  className="nx-input"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium">Repository Link</label>
                <input
                  type="text"
                  value={settingsForm.repositoryUrl}
                  onChange={(e) => setSettingsForm({ ...settingsForm, repositoryUrl: e.target.value })}
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium">Technologies (comma-separated)</label>
                <input
                  type="text"
                  value={settingsForm.technologies}
                  onChange={(e) => setSettingsForm({ ...settingsForm, technologies: e.target.value })}
                  className="nx-input"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Project Notes</label>
              <textarea
                rows={3}
                value={settingsForm.internalNotes}
                onChange={(e) => setSettingsForm({ ...settingsForm, internalNotes: e.target.value })}
                className="nx-input"
              />
            </div>
            <button type="submit" className="nx-btn-primary">
              Save Project Details
            </button>
          </form>

          {isAdmin && (
            <div className="nx-card space-y-4 p-6">
              <h2 className="text-base font-semibold text-brand-text">Admin Controls</h2>
              <p className="text-xs text-brand-muted">
                Publish this project to the public portfolio or permanently delete it.
              </p>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => setPublishOpen(true)} className="nx-btn-primary">
                  <Globe className="h-4 w-4" /> Configure Public Showcase
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300"
                >
                  <ShieldAlert className="h-4 w-4" /> Delete Project
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Task Modal */}
      <Modal open={taskModalOpen} onClose={() => setTaskModalOpen(false)} title="Create Project Task">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Task Title *</label>
            <input
              required
              type="text"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Description</label>
            <textarea
              rows={3}
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              className="nx-input"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Assign Member</label>
              <select
                value={taskForm.assignedMember}
                onChange={(e) => setTaskForm({ ...taskForm, assignedMember: e.target.value })}
                className="nx-input"
              >
                <option value="">-- Unassigned --</option>
                {(project.teamMembers?.length ? project.teamMembers : allMembers).map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Due Date</label>
              <input
                type="date"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                className="nx-input"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Priority</label>
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as TaskPriority })}
                className="nx-input"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Status</label>
              <select
                value={taskForm.status}
                onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value as TaskStatus })}
                className="nx-input"
              >
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Review">Review</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setTaskModalOpen(false)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="nx-btn-primary">
              Create Task
            </button>
          </div>
        </form>
      </Modal>

      {/* Milestone Modal */}
      <Modal
        open={milestoneModalOpen}
        onClose={() => setMilestoneModalOpen(false)}
        title="Add Milestone"
        size="sm"
      >
        <form onSubmit={handleCreateMilestone} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Milestone Title *</label>
            <input
              required
              type="text"
              value={milestoneForm.title}
              onChange={(e) => setMilestoneForm({ ...milestoneForm, title: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Description</label>
            <textarea
              rows={2}
              value={milestoneForm.description}
              onChange={(e) => setMilestoneForm({ ...milestoneForm, description: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Due Date</label>
            <input
              type="date"
              value={milestoneForm.dueDate}
              onChange={(e) => setMilestoneForm({ ...milestoneForm, dueDate: e.target.value })}
              className="nx-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setMilestoneModalOpen(false)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="nx-btn-primary">
              Add Milestone
            </button>
          </div>
        </form>
      </Modal>

      {isAdmin && (
        <>
          <PublishProjectModal
            open={publishOpen}
            project={project}
            onClose={() => setPublishOpen(false)}
            onUpdated={(updated) => setProject(updated)}
          />
          <ConfirmDialog
            open={deleteOpen}
            onClose={() => setDeleteOpen(false)}
            onConfirm={handleDeleteProject}
            title="Delete Project"
            message={`Permanently delete ${project.name} (${project.projectId})? This cannot be undone.`}
            confirmLabel="Delete Project"
          />
        </>
      )}
    </div>
  );
};
