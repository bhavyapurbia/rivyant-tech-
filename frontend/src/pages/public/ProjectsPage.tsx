import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ExternalLink, Github, Search } from 'lucide-react';
import { api, resolveAssetUrl } from '../../services/api';
import { PublicProjectSummary } from '../../types';
import { Badge, getCategoryVariant, getStatusVariant } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Skeleton';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { sanitizeExternalUrl } from '../../utils/contactLinks';
import { RevealOnScroll } from '../../components/common/RevealOnScroll';

const CATEGORIES = [
  { label: 'All', value: 'All' },
  { label: 'Websites', value: 'Websites' },
  { label: 'Apps', value: 'Applications' },
  { label: 'E-Commerce', value: 'E-Commerce' },
  { label: 'UI/UX', value: 'UI/UX' },
  { label: 'Software', value: 'Software' },
];

export const ProjectsPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const [projects, setProjects] = useState<PublicProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());

    api
      .get(`/public/projects?${params.toString()}`)
      .then((res) => setProjects(res.data.data.projects || []))
      .finally(() => setLoading(false));
  }, [category, search]);

  return (
    <div className="bg-white">
      <section className="nx-firm-grid border-b border-slate-200/80 py-6 sm:py-12">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-700 sm:px-3 sm:py-1 sm:text-xs">
              Public Portfolio
            </span>
            <h1 className="mt-2 font-display text-xl font-extrabold tracking-tight text-slate-900 sm:mt-3 sm:text-3xl lg:text-4xl">
              Selected <span className="nx-gradient-text">Client Work</span>
            </h1>
            <p className="mt-1.5 text-xs text-slate-600 sm:mt-2.5 sm:text-base">
              Websites, apps, and software built by {settings?.companyName || 'Rivyant'}.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-3.5 py-5 sm:px-6 sm:py-10 lg:px-8">
        {/* Compact Mobile Filters & Search */}
        <div className="flex flex-col justify-between gap-2.5 md:flex-row md:items-center md:gap-4">
          <div className="relative w-full md:order-2 md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 sm:h-4 sm:w-4" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects or tech..."
              className="nx-input !py-2 !pl-8 text-xs sm:!py-2.5 sm:!pl-9 sm:text-sm"
            />
          </div>

          <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5 md:order-1 sm:flex-wrap sm:gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setCategory(c.value)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition sm:px-4 sm:py-2 sm:text-xs ${
                  category === c.value
                    ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white shadow-soft'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-slate-900'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 sm:mt-8">
          {loading ? (
            <div className="grid gap-3 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <EmptyState
              title="No public projects match your filter"
              description="Try clearing your search or selecting another project category."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
              {projects.map((project, idx) => (
                <RevealOnScroll key={project._id} delayMs={Math.min(idx * 50, 200)} className="h-full">
                  <article
                    className="nx-card nx-card-interactive group flex h-full flex-row items-stretch gap-3 overflow-hidden p-3 transition duration-200 hover:shadow-card sm:flex-col sm:gap-0 sm:p-0 sm:hover:-translate-y-1"
                  >
                  {/* Thumbnail: compact left square on mobile, 16:10 banner on tablet/desktop */}
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 sm:aspect-[16/10] sm:h-auto sm:w-full sm:rounded-none sm:border-0 sm:border-b">
                    {project.thumbnail ? (
                      <img
                        src={resolveAssetUrl(project.thumbnail)}
                        alt={project.title}
                        className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-violet-50 to-slate-50 p-2 text-center dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 sm:p-6">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-blue-600 sm:text-xs sm:tracking-widest">
                          {project.category}
                        </span>
                        <span className="mt-0.5 line-clamp-2 font-display text-[11px] font-bold leading-tight text-slate-900 sm:mt-1 sm:text-base">
                          {project.title}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="flex min-w-0 flex-1 flex-col sm:p-5">
                    <div className="flex items-center justify-between gap-1.5">
                      <Badge variant={getCategoryVariant(project.category)}>{project.category}</Badge>
                      <Badge variant={getStatusVariant(project.status)}>{project.status}</Badge>
                    </div>

                    <h2 className="mt-1.5 truncate font-display text-sm font-bold text-slate-900 sm:mt-3 sm:whitespace-normal sm:text-lg">
                      {project.title}
                    </h2>

                    {project.clientName && (
                      <p className="hidden text-xs font-medium text-slate-500 sm:mt-1 sm:block">
                        Client: {project.clientName}
                      </p>
                    )}

                    <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-600 sm:mt-2 sm:line-clamp-3 sm:text-sm">
                      {project.description}
                    </p>

                    {project.completionDate && (
                      <div className="hidden items-center gap-1.5 text-xs text-slate-500 sm:mt-3 sm:flex">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Completed {new Date(project.completionDate).toLocaleDateString()}</span>
                      </div>
                    )}

                    <div className="mt-1.5 flex flex-wrap gap-1 sm:mt-4 sm:gap-1.5">
                      {project.technologies.slice(0, 2).map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 sm:rounded-md sm:px-2 sm:text-[11px]"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.technologies.slice(2, 5).map((tech) => (
                        <span
                          key={tech}
                          className="hidden rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:inline-block"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto flex items-center gap-1.5 pt-2 sm:gap-2 sm:pt-5">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="nx-btn-primary flex-1 !px-2.5 !py-1.5 text-[11px] sm:!px-4 sm:!py-2 sm:text-xs"
                      >
                        View
                      </Link>
                      {sanitizeExternalUrl(project.liveUrl) && (
                        <a
                          href={sanitizeExternalUrl(project.liveUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="nx-btn-secondary !px-2.5 !py-1.5 text-[11px] sm:!px-3.5 sm:!py-2 sm:text-xs"
                        >
                          Live <ExternalLink className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        </a>
                      )}
                      {sanitizeExternalUrl(project.githubUrl) && (
                        <a
                          href={sanitizeExternalUrl(project.githubUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="GitHub repository"
                          className="nx-btn-secondary !px-2 !py-1.5 text-[11px] sm:!px-2.5 sm:!py-2 sm:text-xs"
                        >
                          <Github className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
                </RevealOnScroll>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
