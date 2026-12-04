import React, { useEffect, useState } from 'react';
import { Copy, ExternalLink, Globe, EyeOff } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { Project, ProjectCategory, ProjectStatus } from '../../types';
import { Modal } from '../common/Modal';
import { ImageUploadField } from '../common/ImageUploadField';
import { useToast } from '../../context/ToastContext';

interface PublishProjectModalProps {
  open: boolean;
  project: Project | null;
  onClose: () => void;
  onUpdated: (project: Project) => void;
}

const DEFAULT_FORM = {
  isPublished: true,
  slug: '',
  publicTitle: '',
  publicDescription: '',
  thumbnail: '',
  galleryImagesText: '',
  caseStudy: '',
  showClientName: false,
  publicClientName: '',
  showProgress: false,
  showLeader: false,
  publicTeamCredits: '',
  liveUrl: '',
  publicGithubUrl: '',
  category: 'Websites' as ProjectCategory,
  status: 'Completed' as ProjectStatus,
  technologies: '',
  actualCompletionDate: '',
};

export const PublishProjectModal: React.FC<PublishProjectModalProps> = ({
  open,
  project,
  onClose,
  onUpdated,
}) => {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);

  useEffect(() => {
    if (!open) return;
    if (project) {
      setForm({
        isPublished: project.publicConfig?.isPublished ?? true,
        slug: project.slug || '',
        publicTitle: project.publicConfig?.publicTitle || project.name,
        publicDescription: project.publicConfig?.publicDescription || project.description,
        thumbnail: project.publicConfig?.thumbnail || project.images?.[0] || '',
        galleryImagesText: (project.publicConfig?.galleryImages || []).join('\n'),
        caseStudy: project.publicConfig?.caseStudy || '',
        showClientName: project.publicConfig?.showClientName ?? false,
        publicClientName: project.publicConfig?.publicClientName || project.clientName || '',
        showProgress: project.publicConfig?.showProgress ?? false,
        showLeader: project.publicConfig?.showLeader ?? false,
        publicTeamCredits: (project.publicConfig?.publicTeamCredits || []).join(', '),
        liveUrl: project.publicConfig?.liveUrl || project.hosting?.productionUrl || '',
        publicGithubUrl: project.publicConfig?.publicGithubUrl || '',
        category: project.category,
        status: project.status,
        technologies: (project.technologies || []).join(', '),
        actualCompletionDate: project.actualCompletionDate
          ? project.actualCompletionDate.slice(0, 10)
          : '',
      });
    } else {
      setForm(DEFAULT_FORM);
    }
  }, [open, project]);

  if (!open) return null;

  const isCreateMode = !project;
  const publicUrl = project ? `${window.location.origin}/projects/${form.slug || project.slug}` : '';

  const handleCopyLink = async () => {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      showToast('Public project link copied to clipboard.', 'success');
    } catch {
      showToast(`Public URL: ${publicUrl}`, 'info');
    }
  };

  const handleSave = async (publishState: boolean) => {
    if (!form.publicTitle.trim() || form.publicTitle.trim().length < 2) {
      showToast('Please enter a project title (at least 2 characters).', 'error');
      return;
    }
    if (!form.publicDescription.trim() || form.publicDescription.trim().length < 5) {
      showToast('Please enter a short description for visitors (at least 5 characters).', 'error');
      return;
    }

    setSaving(true);
    try {
      const galleryImages = form.galleryImagesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      if (isCreateMode) {
        const res = await api.post('/projects', {
          name: form.publicTitle.trim(),
          slug: form.slug.trim() || undefined,
          description: form.publicDescription.trim(),
          clientName: form.publicClientName.trim() || 'Rivyant Showcase',
          category: form.category,
          status: form.status,
          progress: form.status === 'Completed' ? 100 : 50,
          technologies: form.technologies,
          actualCompletionDate: form.actualCompletionDate || null,
          images: form.thumbnail.trim() ? [form.thumbnail.trim()] : [],
          hosting: { productionUrl: form.liveUrl.trim() },
          publicVisibility: publishState ? 'public' : 'private',
          publicConfig: {
            isPublished: publishState,
            publicTitle: form.publicTitle.trim(),
            publicDescription: form.publicDescription.trim(),
            thumbnail: form.thumbnail.trim(),
            galleryImages,
            caseStudy: form.caseStudy.trim(),
            showClientName: form.showClientName,
            publicClientName: form.publicClientName.trim(),
            showProgress: form.showProgress,
            showLeader: form.showLeader,
            publicTeamCredits: form.publicTeamCredits,
            liveUrl: form.liveUrl.trim(),
            publicGithubUrl: form.publicGithubUrl.trim(),
          },
        });
        onUpdated(res.data.data.project);
        showToast(
          publishState ? 'Portfolio project added & published live!' : 'Portfolio project saved as draft.',
          'success'
        );
        onClose();
        return;
      }

      const payload = {
        isPublished: publishState,
        slug: form.slug.trim() || undefined,
        publicTitle: form.publicTitle.trim(),
        publicDescription: form.publicDescription.trim(),
        thumbnail: form.thumbnail.trim(),
        galleryImages,
        caseStudy: form.caseStudy.trim(),
        showClientName: form.showClientName,
        publicClientName: form.publicClientName.trim(),
        showProgress: form.showProgress,
        showLeader: form.showLeader,
        publicTeamCredits: form.publicTeamCredits,
        liveUrl: form.liveUrl.trim(),
        publicGithubUrl: form.publicGithubUrl.trim(),
        category: form.category,
        technologies: form.technologies,
        actualCompletionDate: form.actualCompletionDate || null,
      };
      const res = await api.patch(`/projects/${project._id}/publish`, payload);
      onUpdated(res.data.data.project);
      showToast(res.data.message, 'success');
      onClose();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save public showcase project.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isCreateMode ? 'Add Public Portfolio Project' : `Publish & Share: ${project.name}`}
      subtitle="Add the project link, banner image, and visitor description shown on Rivyant's public website. Internal notes & budgets stay hidden."
      size="lg"
    >
      <div className="space-y-4">
        {project?.publicConfig?.isPublished && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-50/70 p-3.5 text-xs dark:bg-emerald-950/30">
            <div>
              <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                Currently Live on Public Portfolio
              </div>
              <div className="mt-0.5 text-emerald-700 dark:text-emerald-400 break-all">
                {publicUrl}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={handleCopyLink} className="nx-btn-secondary !py-1.5 text-xs">
                <Copy className="h-3.5 w-3.5" /> Copy Link
              </button>
              <a
                href={`/projects/${project.slug}`}
                target="_blank"
                rel="noreferrer"
                className="nx-btn-secondary !py-1.5 text-xs"
              >
                Open <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium">Public Project Name *</label>
            <input
              type="text"
              value={form.publicTitle}
              onChange={(e) => setForm({ ...form, publicTitle: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium">Public URL Slug (Optional)</label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="auto-generated-from-title"
              className="nx-input"
            />
          </div>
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
          {isCreateMode && (
            <div>
              <label className="mb-1.5 block text-xs font-medium">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
                className="nx-input"
              >
                <option value="Completed">Completed</option>
                <option value="In Progress">In Progress</option>
                <option value="Testing">Testing</option>
                <option value="Planning">Planning</option>
              </select>
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-medium">Completion Date</label>
            <input
              type="date"
              value={form.actualCompletionDate}
              onChange={(e) => setForm({ ...form, actualCompletionDate: e.target.value })}
              className="nx-input"
            />
          </div>
          <div className={isCreateMode ? '' : 'sm:col-span-2'}>
            <label className="mb-1.5 block text-xs font-medium">Technologies (comma-separated)</label>
            <input
              type="text"
              value={form.technologies}
              onChange={(e) => setForm({ ...form, technologies: e.target.value })}
              placeholder="React, Node.js, MongoDB"
              className="nx-input"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium">Description for Visitors *</label>
          <textarea
            rows={2}
            value={form.publicDescription}
            onChange={(e) => setForm({ ...form, publicDescription: e.target.value })}
            placeholder="Describe what this project does so visitors can understand our work..."
            className="nx-input"
          />
        </div>

        <ImageUploadField
          label="Project Banner / Cover Image"
          value={form.thumbnail}
          onChange={(url) => setForm({ ...form, thumbnail: url })}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium">Live Website / Demo Link</label>
            <input
              type="url"
              value={form.liveUrl}
              onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
              placeholder="https://live-project-url.com"
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium">Public GitHub URL (Optional)</label>
            <input
              type="url"
              value={form.publicGithubUrl}
              onChange={(e) => setForm({ ...form, publicGithubUrl: e.target.value })}
              placeholder="https://github.com/..."
              className="nx-input"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium">Case Study</label>
          <textarea
            rows={3}
            value={form.caseStudy}
            onChange={(e) => setForm({ ...form, caseStudy: e.target.value })}
            placeholder="Share the challenge, engineering solution, and measurable impact..."
            className="nx-input"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium">
              Public Team Credits (comma-separated)
            </label>
            <input
              type="text"
              value={form.publicTeamCredits}
              onChange={(e) => setForm({ ...form, publicTeamCredits: e.target.value })}
              placeholder="Elena Rostova (Lead), Daniel Kim (Frontend)"
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium">
              Gallery Image URLs (one per line)
            </label>
            <textarea
              rows={2}
              value={form.galleryImagesText}
              onChange={(e) => setForm({ ...form, galleryImagesText: e.target.value })}
              className="nx-input"
            />
          </div>
        </div>

        <div className="grid gap-3 rounded-xl border bg-brand-secondary/60 p-4 sm:grid-cols-3">
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={form.showClientName}
              onChange={(e) => setForm({ ...form, showClientName: e.target.checked })}
            />
            Show Client Name
          </label>
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={form.showLeader}
              onChange={(e) => setForm({ ...form, showLeader: e.target.checked })}
            />
            Show Project Leader
          </label>
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={form.showProgress}
              onChange={(e) => setForm({ ...form, showProgress: e.target.checked })}
            />
            Show Progress %
          </label>
        </div>

        {form.showClientName && (
          <div>
            <label className="mb-1.5 block text-xs font-medium">Public Client Display Name</label>
            <input
              type="text"
              value={form.publicClientName}
              onChange={(e) => setForm({ ...form, publicClientName: e.target.value })}
              className="nx-input"
            />
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-3 border-t pt-4">
          {project?.publicConfig?.isPublished ? (
            <button
              type="button"
              onClick={() => handleSave(false)}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300"
            >
              <EyeOff className="h-4 w-4" /> Unpublish from Public
            </button>
          ) : isCreateMode ? (
            <button
              type="button"
              onClick={() => handleSave(false)}
              disabled={saving}
              className="nx-btn-secondary"
            >
              Save as Draft
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onClose} className="nx-btn-secondary">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleSave(true)}
              disabled={saving}
              className="nx-btn-primary"
            >
              <Globe className="h-4 w-4" />
              {saving
                ? 'Saving...'
                : isCreateMode
                  ? 'Add & Publish to Website'
                  : project?.publicConfig?.isPublished
                    ? 'Update Public Showcase'
                    : 'Publish Project'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
