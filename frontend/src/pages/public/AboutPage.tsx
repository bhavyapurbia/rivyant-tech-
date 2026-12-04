import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck, Target } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { SocialAppIcons } from '../../components/common/SocialAppIcons';
import { STUDIO_VISUALS } from '../../utils/serviceVisuals';

export const AboutPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const companyName = settings?.companyName || 'Rivyant';

  return (
    <div className="bg-white">
      <section className="nx-firm-grid border-b border-slate-200/80 py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                About {companyName}
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Building Software That <span className="nx-gradient-text">Businesses Depend On</span>
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                {settings?.aboutSummary ||
                  `${companyName} is a technology and digital solutions company partnering with startups and growing enterprises to build modern websites, web applications, and custom software.`}
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-card">
                <img
                  src={STUDIO_VISUALS.partnershipHero}
                  alt={`${companyName} human-centered technology collaboration`}
                  className="aspect-[16/10] w-full rounded-xl object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mb-8 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-soft">
          <img
            src={STUDIO_VISUALS.skylineBanner}
            alt="Rivyant architectural engineering team"
            className="h-44 w-full rounded-xl object-cover sm:h-64"
          />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="nx-card relative overflow-hidden p-7">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 to-violet-500" />
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-200/70">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-slate-900">Our Mission</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {settings?.aboutMission ||
                'We combine clean engineering, intuitive UI/UX design, and disciplined project leadership to turn ambitious concepts into secure, scalable digital products.'}
            </p>
          </div>

          <div className="nx-card relative overflow-hidden p-7">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-slate-900">How We Operate</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>Dedicated project leadership with verified team leaders</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <span>Security-first architecture with strict privacy boundaries</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
                <span>Transparent milestones, updates, and long-term maintenance</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="nx-card mt-10 flex flex-col items-start justify-between gap-6 border-blue-100 bg-gradient-to-r from-blue-50/70 via-white to-emerald-50/50 p-8 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">Ready to collaborate with {companyName}?</h3>
            <p className="mt-1 text-sm text-slate-600">
              Tell us about your project goals and timeline to get started with our engineering team.
            </p>
            <SocialAppIcons className="mt-4" />
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/contact" className="nx-btn-primary">
              Start a Project <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
