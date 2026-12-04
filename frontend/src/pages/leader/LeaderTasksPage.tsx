import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Edit, Kanban, List, Paperclip, Plus, Search, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { Project, Task, TaskPriority, TaskStatus, User } from '../../types';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonRows } from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';

export const LeaderTasksPage: React.FC = () => {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    project: '',
    assignedMember: '',
    dueDate: '',
    priority: 'Medium' as TaskPriority,
    status: 'Todo' as TaskStatus,
  });

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (projectFilter !== 'all') params.set('project', projectFilter);
      if (priorityFilter !== 'all') params.set('priority', priorityFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await api.get(`/tasks?${params.toString()}`);
      setTasks(res.data.data.tasks || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load tasks.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [projectFilter, priorityFilter, search, showToast]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    Promise.all([api.get('/projects'), api.get('/leader/team')])
      .then(([projRes, teamRes]) => {
        const projs: Project[] = projRes.data.data.projects || [];
        setProjects(projs);
        if (projs[0]) {
          setForm((prev) => ({ ...prev, project: prev.project || projs[0]._id }));
        }
        setMembers(teamRes.data.data.availableMembers || []);
      })
      .catch(() => {});
  }, []);

  const openCreateModal = () => {
    setEditingTask(null);
    setForm((prev) => ({
      title: '',
      description: '',
      project: projects[0]?._id || prev.project,
      assignedMember: '',
      dueDate: '',
      priority: 'Medium',
      status: 'Todo',
    }));
    setModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      project: typeof task.project === 'object' ? task.project._id : task.project,
      assignedMember: task.assignedMember?._id || '',
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      priority: task.priority,
      status: task.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await api.patch(`/tasks/${editingTask._id}`, form);
        showToast('Task updated.', 'success');
      } else {
        await api.post('/tasks', form);
        showToast('Task created.', 'success');
      }
      setModalOpen(false);
      loadTasks();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save task.'), 'error');
    }
  };

  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingTask) return;
    const projectId =
      typeof editingTask.project === 'object' ? editingTask.project._id : editingTask.project;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('projectId', projectId);
    fd.append('taskId', editingTask._id);
    fd.append('category', 'attachment');
    fd.append('isPublic', 'false');

    setUploadingAttachment(true);
    try {
      const res = await api.post('/files/project', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploadedFile = res.data.data.file;
      setEditingTask((prev) =>
        prev
          ? {
              ...prev,
              attachments: [
                ...(prev.attachments || []),
                {
                  name: uploadedFile.originalName,
                  url: uploadedFile.url,
                  size: uploadedFile.size,
                  mimeType: uploadedFile.mimeType,
                  uploadedAt: new Date().toISOString(),
                },
              ],
            }
          : null
      );
      showToast('Attachment added to task.', 'success');
      loadTasks();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Attachment upload failed.'), 'error');
    } finally {
      setUploadingAttachment(false);
      e.target.value = '';
    }
  };

  const handleDownloadAttachment = async (url: string, name: string) => {
    try {
      const storedName = url.split('/').pop();
      const res = await api.get(`/files/stored/${storedName}`, { responseType: 'blob' });
      const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Download failed.'), 'error');
    }
  };

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    try {
      await api.patch(`/tasks/${taskId}`, { status });
      loadTasks();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update task status.'), 'error');
    }
  };

  const handleDelete = async (taskId: string) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      showToast('Task deleted.', 'success');
      loadTasks();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete task.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Task Management</h1>
          <p className="text-sm text-brand-muted">
            Create, assign, attach files, and track deliverables across your assigned projects.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setView('kanban')}
            className={`nx-btn-secondary !py-1.5 text-xs ${view === 'kanban' ? '!border-[#2563EB] !text-[#2563EB]' : ''}`}
          >
            <Kanban className="h-3.5 w-3.5" /> Kanban
          </button>
          <button
            type="button"
            onClick={() => setView('list')}
            className={`nx-btn-secondary !py-1.5 text-xs ${view === 'list' ? '!border-[#2563EB] !text-[#2563EB]' : ''}`}
          >
            <List className="h-3.5 w-3.5" /> List
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            disabled={projects.length === 0}
            className="nx-btn-primary text-xs"
          >
            <Plus className="h-4 w-4" /> New Task
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="nx-card grid gap-3 p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="nx-input !pl-9"
          />
        </div>
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="nx-input"
        >
          <option value="all">All My Projects</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.projectId} · {p.name}
            </option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="nx-input"
        >
          <option value="all">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Urgent">Urgent</option>
        </select>
      </div>

      {loading ? (
        <SkeletonRows rows={5} />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No tasks found"
          description="Create a task for one of your assigned projects to get started."
        />
      ) : view === 'kanban' ? (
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
                        <button
                          type="button"
                          onClick={() => openEditModal(t)}
                          className="text-left text-xs font-semibold text-brand-text hover:text-[#2563EB]"
                        >
                          {t.title}
                        </button>
                        <Badge variant={getStatusVariant(t.priority)}>{t.priority}</Badge>
                      </div>
                      <p className="mt-1 text-[11px] font-medium text-[#2563EB] dark:text-[#60A5FA]">
                        {typeof t.project === 'object' ? t.project.name : ''}
                      </p>
                      {t.description && (
                        <p className="mt-1.5 line-clamp-2 text-[11px] text-brand-muted">{t.description}</p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-brand-muted">
                        {t.dueDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(t.dueDate).toLocaleDateString()}
                          </span>
                        )}
                        {t.attachments && t.attachments.length > 0 && (
                          <span className="flex items-center gap-1">
                            <Paperclip className="h-3 w-3" /> {t.attachments.length}
                          </span>
                        )}
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t pt-2.5 text-[11px]">
                        <span className="text-brand-muted">{t.assignedMember?.name || 'Unassigned'}</span>
                        <select
                          value={t.status}
                          onChange={(e) => handleStatusChange(t._id, e.target.value as TaskStatus)}
                          className="rounded border bg-brand-secondary px-1.5 py-0.5 text-[11px]"
                        >
                          <option value="Todo">Todo</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Review">Review</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    </div>
                  ))}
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
                <th className="px-4 py-3.5">Task</th>
                <th className="px-4 py-3.5">Project</th>
                <th className="px-4 py-3.5">Assignee</th>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-4 py-3.5">Due Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {tasks.map((t) => (
                <tr key={t._id}>
                  <td className="px-4 py-3.5 font-semibold text-brand-text">
                    {t.title}
                    {t.attachments && t.attachments.length > 0 && (
                      <span className="ml-2 inline-flex items-center gap-0.5 text-[11px] font-normal text-brand-muted">
                        <Paperclip className="h-3 w-3" /> {t.attachments.length}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-brand-muted">
                    {typeof t.project === 'object' ? t.project.name : '—'}
                  </td>
                  <td className="px-4 py-3.5 text-brand-muted">{t.assignedMember?.name || 'Unassigned'}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant={getStatusVariant(t.priority)}>{t.priority}</Badge>
                  </td>
                  <td className="px-4 py-3.5 text-brand-muted">
                    {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3.5">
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
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(t)}
                        className="rounded border p-1.5 text-brand-muted hover:text-brand-text"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(t._id)}
                        className="rounded border p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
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
        title={editingTask ? 'Edit Task & Attachments' : 'Create Task'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Project *</label>
            <select
              required
              disabled={Boolean(editingTask)}
              value={form.project}
              onChange={(e) => setForm({ ...form, project: e.target.value })}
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
            <label className="mb-1 block text-xs font-medium">Task Title *</label>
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
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="nx-input"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Assign Team Member</label>
              <select
                value={form.assignedMember}
                onChange={(e) => setForm({ ...form, assignedMember: e.target.value })}
                className="nx-input"
              >
                <option value="">-- Unassigned --</option>
                {members.map((m) => (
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
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="nx-input"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}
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
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as TaskStatus })}
                className="nx-input"
              >
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Review">Review</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {editingTask && (
            <div className="rounded-xl border bg-brand-secondary/50 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-brand-text">Task Attachments</span>
                <label className="nx-btn-secondary !py-1 text-xs cursor-pointer">
                  <Paperclip className="h-3.5 w-3.5" />
                  {uploadingAttachment ? 'Uploading...' : 'Attach File'}
                  <input
                    type="file"
                    onChange={handleAttachmentUpload}
                    className="hidden"
                    disabled={uploadingAttachment}
                  />
                </label>
              </div>
              {editingTask.attachments && editingTask.attachments.length > 0 ? (
                <div className="space-y-1.5">
                  {editingTask.attachments.map((att, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleDownloadAttachment(att.url, att.name)}
                      className="flex w-full items-center justify-between rounded-lg border bg-brand-card px-3 py-1.5 text-xs hover:border-brand-accent"
                    >
                      <span className="truncate text-brand-text">{att.name}</span>
                      <span className="text-[#2563EB]">Download</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-brand-muted">No attachments yet.</p>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="nx-btn-primary">
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
