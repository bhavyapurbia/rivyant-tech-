import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, ExternalLink, FileText, Github, Users } from 'lucide-react';
import { api, resolveAssetUrl } from '../../services/api';
import { PublicProjectDetail } from '../../types';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { SkeletonCard } from '../../components/common/Skeleton';
import { sanitizeExternalUrl } from '../../utils/contactLinks';

export const PublicProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<PublicProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    api
      .get(`/public/projects/${slug}`)
      .then((res) => {
        const proj = res.data.data.project as PublicProjectDetail;
        setProject(proj);
        if (proj?.title) {
          document.title = `${proj.title} — Case Study | Rivyant Tech`;
          const desc = document.head.querySelector<HTMLMetaElement>('meta[name="description"]');
          if (desc && proj.description) {
            desc.setAttribute('content', proj.description.slice(0, 160));
          }
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-brand-text">Project Not Found</h1>
        <p className="mt-2 text-sm text-brand-muted">
          This project is either private, unpublished, or does not exist.
        </p>
        <Link to="/projects" className="nx-btn-primary mt-6">
          Back to Public Showcase
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-3.5 py-6 sm:px-6 sm:py-12 lg:px-8">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-muted hover:text-brand-text sm:text-sm"
      >
        <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Back to Projects
      </Link>

      <div className="mt-4 flex flex-col justify-between gap-4 border-b pb-5 sm:mt-6 sm:gap-6 sm:pb-8 md:flex-row md:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <Badge variant="blue">{project.category}</Badge>
            <Badge variant={getStatusVariant(project.status)}>{project.status}</Badge>
            {project.clientName && <Badge variant="neutral">Client: {project.clientName}</Badge>}
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-brand-text sm:mt-3 sm:text-4xl">
            {project.title}
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-brand-muted sm:mt-3 sm:text-base">
            {project.description}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 sm:gap-3">
          {sanitizeExternalUrl(project.liveUrl) && (
            <a href={sanitizeExternalUrl(project.liveUrl)} target="_blank" rel="noopener noreferrer" className="nx-btn-primary !px-3.5 !py-2 text-xs sm:!px-4 sm:!py-2.5 sm:text-sm">
              Live Demo <ExternalLink className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </a>
          )}
          {sanitizeExternalUrl(project.githubUrl) && (
            <a href={sanitizeExternalUrl(project.githubUrl)} target="_blank" rel="noopener noreferrer" className="nx-btn-secondary !px-3.5 !py-2 text-xs sm:!px-4 sm:!py-2.5 sm:text-sm">
              Source Code <Github className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </a>
          )}
        </div>
      </div>

      {/* Thumbnail / Gallery */}
      {(project.thumbnail || project.galleryImages?.length > 0) && (
        <div className="mt-5 space-y-3 sm:mt-8 sm:space-y-4">
          {project.thumbnail && (
            <div className="overflow-hidden rounded-xl border bg-brand-secondary sm:rounded-2xl">
              <img
                src={resolveAssetUrl(project.thumbnail)}
                alt={project.title}
                className="max-h-56 w-full object-cover sm:max-h-[460px]"
              />
            </div>
          )}
          {project.galleryImages?.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.galleryImages.map((img, i) => (
                <div key={i} className="overflow-hidden rounded-xl border bg-brand-secondary">
                  <img
                    src={resolveAssetUrl(img)}
                    alt={`${project.title} preview ${i + 1}`}
                    className="aspect-video w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        {/* Main Case Study & Approved Updates */}
        <div className="space-y-8 lg:col-span-2">
          {project.caseStudy && (
            <section className="nx-card p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-brand-text">Project Overview & Case Study</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-brand-muted">
                {project.caseStudy}
              </p>
            </section>
          )}

          {project.updates?.length > 0 && (
            <section className="nx-card p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-brand-text">Public Milestones & Updates</h2>
              <div className="mt-5 space-y-5">
                {project.updates.map((upd) => (
                  <div key={upd._id} className="border-l-2 border-[#2563EB] pl-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-brand-text">{upd.title}</h3>
                      <span className="text-xs text-brand-muted">
                        {new Date(upd.updateDate).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-brand-muted">{upd.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {project.files?.length > 0 && (
            <section className="nx-card p-6">
              <h2 className="text-base font-semibold text-brand-text">Public Resources</h2>
              <div className="mt-4 space-y-2">
                {project.files.map((file) => (
                  <a
                    key={file._id}
                    href={resolveAssetUrl(file.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-lg border bg-brand-secondary px-4 py-2.5 text-sm hover:border-brand-accent"
                  >
                    <span className="flex items-center gap-2 text-brand-text">
                      <FileText className="h-4 w-4 text-[#2563EB]" />
                      {file.originalName}
                    </span>
                    <span className="text-xs text-brand-muted">Open</span>
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar Specs */}
        <aside className="space-y-5">
          <div className="nx-card p-6">
            <h3 className="text-sm font-semibold text-brand-text">Project Snapshot</h3>
            <dl className="mt-4 space-y-3 text-sm">
              {project.completionDate && (
                <div className="flex items-center justify-between">
                  <dt className="flex items-center gap-1.5 text-brand-muted">
                    <Calendar className="h-4 w-4" /> Completion
                  </dt>
                  <dd className="font-medium text-brand-text">
                    {new Date(project.completionDate).toLocaleDateString()}
                  </dd>
                </div>
              )}
              {typeof project.progress === 'number' && (
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="text-brand-muted">Progress</span>
                    <span className="font-semibold text-brand-text">{project.progress}%</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-brand-secondary">
                    <div
                      className="h-2 rounded-full bg-[#2563EB]"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
              )}
            </dl>

            <div className="mt-5 border-t pt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                Technologies Used
              </h4>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md bg-brand-secondary px-2.5 py-1 text-xs font-medium text-brand-text"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {project.leader && (
              <div className="mt-5 border-t pt-5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Project Lead
                </h4>
                <div className="mt-2.5 flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] dark:bg-blue-950/60 dark:text-[#60A5FA]">
                    {project.leader.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-brand-text">{project.leader.name}</div>
                    <div className="text-xs text-brand-muted">{project.leader.title}</div>
                  </div>
                </div>
              </div>
            )}

            {project.teamCredits?.length > 0 && (
              <div className="mt-5 border-t pt-5">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  <Users className="h-3.5 w-3.5" /> Team Credits
                </h4>
                <ul className="mt-2 space-y-1 text-xs text-brand-text">
                  {project.teamCredits.map((credit, idx) => (
                    <li key={idx}>• {credit}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="nx-card bg-brand-secondary/70 p-6">
            <h3 className="text-sm font-semibold text-brand-text">Want Something Similar?</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-brand-muted">
              Let Rivyant build a tailored platform for your organization.
            </p>
            <Link to="/contact" className="nx-btn-primary mt-4 w-full text-xs">
              Start Your Project
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};
