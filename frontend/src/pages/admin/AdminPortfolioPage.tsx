import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, ExternalLink, EyeOff, Globe, Plus, Settings2, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage, resolveAssetUrl } from '../../services/api';
import { Project } from '../../types';
import { Badge } from '../../components/common/Badge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { PublishProjectModal } from '../../components/admin/PublishProjectModal';
import { SkeletonRows } from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';

export const AdminPortfolioPage: React.FC = () => {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [publishTarget, setPublishTarget] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects?limit=100');
      setProjects(res.data.data.projects || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load projects.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const copyLink = async (slug: string) => {
    const url = `${window.location.origin}/projects/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Public project link copied.', 'success');
    } catch {
      showToast(url, 'info');
    }
  };

  const quickUnpublish = async (project: Project) => {
    try {
      await api.patch(`/projects/${project._id}/publish`, { isPublished: false });
      showToast(`${project.name} unpublished from public showcase.`, 'success');
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to unpublish.'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/projects/${deleteTarget._id}`);
      showToast('Portfolio project deleted.', 'success');
      setDeleteTarget(null);
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete project.'), 'error');
    }
  };

  const openCreateModal = () => {
    setPublishTarget(null);
    setModalOpen(true);
  };

  const openEditModal = (project: Project) => {
    setPublishTarget(project);
    setModalOpen(true);
  };

  const published = projects.filter((p) => p.publicConfig?.isPublished);
  const unpublished = projects.filter((p) => !p.publicConfig?.isPublished);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Public Portfolio Manager</h1>
          <p className="text-sm text-brand-muted">
            Add showcase projects directly with a live link, banner image, and visitor description—or publish existing internal projects.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/projects" target="_blank" className="nx-btn-secondary">
            View Public Projects Page <ExternalLink className="h-4 w-4" />
          </Link>
          <button type="button" onClick={openCreateModal} className="nx-btn-primary">
            <Plus className="h-4 w-4" /> Add Portfolio Project
          </button>
        </div>
      </div>

      {loading ? (
        <SkeletonRows rows={5} />
      ) : (
        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-muted">
              Published Publicly ({published.length})
            </h2>
            {published.length === 0 ? (
              <div className="nx-card flex flex-col items-center justify-center gap-3 p-8 text-center">
                <p className="text-sm text-brand-muted">
                  No projects are currently published to the public website. Add one directly so visitors can see your work!
                </p>
                <button type="button" onClick={openCreateModal} className="nx-btn-primary">
                  <Plus className="h-4 w-4" /> Add First Showcase Project
                </button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {published.map((p) => {
                  const liveHref = p.publicConfig?.liveUrl || p.hosting?.productionUrl;
                  return (
                    <div key={p._id} className="nx-card flex flex-col overflow-hidden">
                      <div className="aspect-video w-full border-b bg-brand-secondary">
                        {p.publicConfig?.thumbnail || p.images?.[0] ? (
                          <img
                            src={resolveAssetUrl(p.publicConfig?.thumbnail || p.images?.[0])}
                            alt={p.publicConfig?.publicTitle || p.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs font-semibold text-brand-muted">
                            {p.category}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="green">Live Public</Badge>
                          <span className="text-xs font-mono text-brand-muted">/projects/{p.slug}</span>
                        </div>
                        <h3 className="mt-2 font-semibold text-brand-text">
                          {p.publicConfig?.publicTitle || p.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-brand-muted">
                          {p.publicConfig?.publicDescription || p.description}
                        </p>
                        {liveHref && (
                          <a
                            href={liveHref}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline dark:text-[#60A5FA]"
                          >
                            {liveHref} <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        )}

                        <div className="mt-auto flex flex-wrap gap-2 pt-4">
                          <button
                            type="button"
                            onClick={() => copyLink(p.slug)}
                            className="nx-btn-secondary !py-1.5 text-xs"
                          >
                            <Copy className="h-3.5 w-3.5" /> Copy Link
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="nx-btn-primary !py-1.5 text-xs"
                          >
                            <Settings2 className="h-3.5 w-3.5" /> Edit Public
                          </button>
                          <button
                            type="button"
                            onClick={() => quickUnpublish(p)}
                            className="rounded-lg border px-2.5 py-1.5 text-xs text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                            title="Unpublish"
                          >
                            <EyeOff className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            className="rounded-lg border px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-muted">
              Private / Draft Projects ({unpublished.length})
            </h2>
            {unpublished.length === 0 ? (
              <div className="nx-card p-5 text-sm text-brand-muted">
                No private or draft projects waiting to be published.
              </div>
            ) : (
              <div className="nx-card divide-y">
                {unpublished.map((p) => (
                  <div key={p._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-brand-text">{p.name}</span>
                        <Badge variant="neutral">{p.publicVisibility}</Badge>
                      </div>
                      <p className="text-xs text-brand-muted">
                        {p.projectId} · {p.category} · {p.clientName}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="nx-btn-primary !py-1.5 text-xs"
                      >
                        <Globe className="h-3.5 w-3.5" /> Configure & Publish
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="rounded-lg border px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <PublishProjectModal
        open={modalOpen}
        project={publishTarget}
        onClose={() => {
          setModalOpen(false);
          setPublishTarget(null);
        }}
        onUpdated={() => load()}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Portfolio Project"
        message={`Remove "${deleteTarget?.name}" permanently from the database and public showcase?`}
        confirmLabel="Delete Project"
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};
