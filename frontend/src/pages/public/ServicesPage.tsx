import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { api } from '../../services/api';
import { Service } from '../../types';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { ServiceIcon } from '../../components/common/ServiceIcon';
import { SkeletonCard } from '../../components/common/Skeleton';
import { getStudioAccent } from '../../utils/studioAccents';
import { assignUniqueServiceImages } from '../../utils/serviceVisuals';
import { RevealOnScroll } from '../../components/common/RevealOnScroll';

export const ServicesPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const { hash } = useLocation();

  useEffect(() => {
    api
      .get('/public/services')
      .then((res) => setServices(res.data.data.services || []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!loading && hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [loading, hash]);

  return (
    <div className="bg-white">
      <section className="nx-firm-grid border-b border-slate-200/80 py-8 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
              What We Do
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Technology & <span className="nx-gradient-text">Digital Services</span>
            </h1>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              From clean corporate websites to full-stack SaaS platforms and custom software,{' '}
              {settings?.companyName || 'Rivyant'} delivers end-to-end digital capabilities.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : (() => {
                const uniqueCovers = assignUniqueServiceImages(services);
                return services.map((service, idx) => {
                  const accent = getStudioAccent(idx);
                  const coverImg = uniqueCovers[idx];
                return (
                  <RevealOnScroll key={service._id} delayMs={Math.min(idx * 55, 220)} className="h-full">
                    <article
                      id={service.slug}
                      className={`nx-card nx-card-interactive group relative flex h-full flex-col justify-between overflow-hidden transition hover:-translate-y-1 hover:shadow-card ${accent.ringHover}`}
                    >
                    <div>
                      {/* Editorial Photo Header */}
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                        <img
                          src={coverImg}
                          alt={service.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/30 via-transparent to-transparent" />
                      </div>

                      {/* Crisp White Floating Card Overlap (Editorial Case-Card Style) */}
                      <div className="relative z-10 -mt-8 mx-3.5 rounded-2xl border border-slate-100 bg-white p-4 shadow-soft sm:mx-4 sm:p-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accent.iconBg} ${accent.iconText}`}
                          >
                            <ServiceIcon name={service.iconName} className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <span className={`block text-[10px] font-bold uppercase tracking-wider ${accent.linkColor}`}>
                              Rivyant Capability
                            </span>
                            <h2 className="truncate font-display text-base font-bold text-slate-900 sm:text-lg">
                              {service.title}
                            </h2>
                          </div>
                        </div>

                        <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {service.fullDescription || service.shortDescription}
                        </p>

                        {service.features?.length > 0 && (
                          <ul className="mt-3.5 space-y-1.5 border-t border-slate-100 pt-3">
                            {service.features.map((f, fIdx) => (
                              <li key={fIdx} className="flex items-start gap-2 text-xs text-slate-600">
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    <div className="p-4 pt-3 sm:px-5 sm:pb-5">
                      <Link
                        to={`/contact?service=${encodeURIComponent(service.title)}`}
                        className="nx-btn-secondary w-full text-xs"
                      >
                        Request This Service <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <div className={`mt-3 h-1 w-14 mx-auto rounded-full bg-gradient-to-r ${accent.borderTop}`} />
                    </div>
                  </article>
                  </RevealOnScroll>
                );
              });
              })()}
        </div>
      </div>
    </div>
  );
};
