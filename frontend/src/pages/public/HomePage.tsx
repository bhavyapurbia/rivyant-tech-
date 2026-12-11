import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Code2,
  Layers,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { api, resolveAssetUrl } from '../../services/api';
import { PricingPlan, Service, SiteSettings, Testimonial, User } from '../../types';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { getTelHref, getWhatsappCommunityHref } from '../../utils/contactLinks';
import { SocialAppIcons } from '../../components/common/SocialAppIcons';
import { ServiceIcon } from '../../components/common/ServiceIcon';
import { Badge } from '../../components/common/Badge';
import { ContactFormSection } from '../../components/public/ContactFormSection';
import { LocationMapCard } from '../../components/public/LocationMapCard';
import { HorizontalSlider } from '../../components/common/HorizontalSlider';
import { RevealOnScroll } from '../../components/common/RevealOnScroll';
import { TeamMemberCard } from '../../components/public/TeamMemberCard';
import { getStudioAccent } from '../../utils/studioAccents';
import { STUDIO_VISUALS } from '../../utils/serviceVisuals';
import process01Img from '../../assets/process-01-discovery.jpg';
import process02Img from '../../assets/process-02-planning.jpg';
import process03Img from '../../assets/process-03-uiux.jpg';
import process04Img from '../../assets/process-04-development.jpg';
import process05Img from '../../assets/process-05-testing.jpg';
import process06Img from '../../assets/process-06-deployment.jpg';
import process07Img from '../../assets/process-07-maintenance.jpg';

const STEP_BG_IMAGES = [
  process01Img,
  process02Img,
  process03Img,
  process04Img,
  process05Img,
  process06Img,
  process07Img,
];

const FIRM_PILLARS = [
  {
    icon: Code2,
    label: 'Full-Stack Engineering',
    sub: 'React, TypeScript, Node & MongoDB',
    bg: 'bg-blue-50 text-blue-600 ring-blue-200/70',
  },
  {
    icon: ShieldCheck,
    label: 'Enterprise Security',
    sub: 'RBAC, Encryption & Audit Trails',
    bg: 'bg-emerald-50 text-emerald-600 ring-emerald-200/70',
  },
  {
    icon: Layers,
    label: 'Structured Delivery',
    sub: 'Clear Milestones & Weekly Updates',
    bg: 'bg-violet-50 text-violet-600 ring-violet-200/70',
  },
  {
    icon: Award,
    label: 'Long-Term Partnership',
    sub: 'Maintenance, Scaling & SLA Care',
    bg: 'bg-amber-50 text-amber-600 ring-amber-200/70',
  },
];

export const HomePage: React.FC = () => {
  const { settings: ctxSettings } = useSiteSettings();
  const [homeSettings, setHomeSettings] = useState<SiteSettings | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [team, setTeam] = useState<User[]>([]);
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  useEffect(() => {
    api
      .get('/public/home')
      .then((res) => {
        const d = res.data.data;
        setHomeSettings(d.settings || null);
        setServices(d.services || []);
        setTeam(d.team || []);
        setPlans(d.plans || []);
        setTestimonials(d.testimonials || []);
      })
      .catch(() => {});
  }, []);

  const settings = homeSettings || ctxSettings;
  const processSteps = settings?.processSteps || [];
  const companyName = settings?.companyName || 'Rivyant';
  const heroImage = settings?.heroImageUrl ? resolveAssetUrl(settings.heroImageUrl) : STUDIO_VISUALS.partnershipHero;
  const rawHeadline = settings?.heroTitle || 'Turning Ideas Into Powerful Digital Experiences.';
  const headlineWords = rawHeadline.trim().split(/\s+/);
  const splitIdx = headlineWords.length > 4 ? headlineWords.length - 3 : headlineWords.length;
  const headlineLead = headlineWords.slice(0, splitIdx).join(' ');
  const headlineAccent = headlineWords.slice(splitIdx).join(' ');

  return (
    <div className="bg-white">
      {/* Horizontal Quick Service Chips Bar (Swipeable Right-to-Left like reference) */}
      {services.length > 0 && (
        <div className="border-b border-slate-200/80 bg-white">
          <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-3.5 py-2.5 sm:gap-2.5 sm:px-6 sm:py-3 lg:px-8">
            {services.map((service, idx) => {
              const accent = getStudioAccent(idx);
              return (
                <Link
                  key={service._id}
                  to={`/services#${service.slug}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-50/80 px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white hover:text-blue-600 hover:shadow-card sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-xs"
                >
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full sm:h-6 sm:w-6 ${accent.iconBg} ${accent.iconText}`}>
                    <ServiceIcon name={service.iconName} className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  </span>
                  <span className="whitespace-nowrap">{service.title}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="nx-firm-grid relative overflow-hidden border-b border-slate-200/80 py-6 sm:py-16 lg:py-20">
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blue-100/70 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-10 h-80 w-80 rounded-full bg-violet-100/60 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-emerald-100/50 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-3.5 sm:gap-12 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div
              style={{ animationDelay: '40ms' }}
              className="nx-hero-stagger inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-white/95 px-3 py-1 text-[11px] font-semibold text-slate-700 shadow-soft ring-1 ring-slate-200/50 sm:px-3.5 sm:py-1.5 sm:text-xs"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="text-[#2563EB]">{settings?.tagline || 'Technology & Digital Solutions Firm'}</span>
            </div>

            <h1
              style={{ animationDelay: '110ms' }}
              className="nx-hero-stagger mt-3.5 font-display text-[26px] font-extrabold leading-[1.16] tracking-tight text-slate-900 sm:mt-5 sm:text-5xl lg:text-[54px] lg:leading-[1.1]"
            >
              {headlineLead}{' '}
              {headlineAccent && <span className="nx-gradient-text">{headlineAccent}</span>}
            </h1>

            <p
              style={{ animationDelay: '180ms' }}
              className="nx-hero-stagger mt-2.5 max-w-2xl text-[13px] leading-relaxed text-slate-600 sm:mt-5 sm:text-lg"
            >
              {settings?.heroSubtitle ||
                `${companyName} builds modern websites, applications, and digital solutions that help businesses grow, work smarter, and stand out in the digital world.`}
            </p>

            <div
              style={{ animationDelay: '240ms' }}
              className="nx-hero-stagger mt-5 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3"
            >
              <Link
                to="/projects"
                className="nx-btn-primary w-full justify-center whitespace-nowrap !rounded-full !px-3 !py-2.5 text-xs sm:w-auto sm:!px-7 sm:!py-3 sm:text-sm"
              >
                Explore Our Work
                <ArrowRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              </Link>
              <a
                href="#contact"
                className="nx-btn-secondary w-full justify-center whitespace-nowrap !rounded-full !px-3 !py-2.5 text-xs sm:w-auto sm:!px-7 sm:!py-3 sm:text-sm"
              >
                Start Your Project
              </a>
            </div>

            <div
              style={{ animationDelay: '300ms' }}
              className="nx-hero-stagger mt-5 flex flex-wrap items-center gap-x-3.5 gap-y-2 border-t border-slate-200/80 pt-4 text-[11px] font-medium text-slate-600 sm:mt-10 sm:gap-x-5 sm:gap-y-2.5 sm:pt-6 sm:text-xs"
            >
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 sm:h-5 sm:w-5">
                  <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </span>
                <span>Full-Stack Web & Software</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 sm:h-5 sm:w-5">
                  <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </span>
                <span>Security-First Architecture</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-600 sm:h-5 sm:w-5">
                  <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </span>
                <span>Transparent Milestone Delivery</span>
              </div>
            </div>
          </div>

          {/* Hero Showcase Frame */}
          <div style={{ animationDelay: '160ms' }} className="nx-hero-stagger lg:col-span-5">
            <div className="nx-float-slow relative rounded-2xl border border-blue-200/60 bg-gradient-to-br from-blue-100/90 via-violet-100/80 to-emerald-100/80 p-1.5 shadow-[0_24px_54px_-16px_rgba(37,99,235,0.22)] dark:border-slate-800 dark:from-blue-950/60 dark:via-violet-950/50 dark:to-emerald-950/50 sm:rounded-3xl sm:p-2.5">
              <div className="overflow-hidden rounded-xl border border-white/90 bg-white shadow-soft sm:rounded-2xl">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/90 px-3 py-1.5 sm:px-4 sm:py-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-rose-400 sm:h-2.5 sm:w-2.5" />
                    <span className="h-2 w-2 rounded-full bg-amber-400 sm:h-2.5 sm:w-2.5" />
                    <span className="h-2 w-2 rounded-full bg-emerald-400 sm:h-2.5 sm:w-2.5" />
                  </div>
                  <span className="rounded-full border border-slate-200/80 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 shadow-2xs sm:text-[11px]">
                    rivyant.com
                  </span>
                </div>
                <img
                  src={heroImage}
                  alt={`${companyName} modern website and digital platform showcase`}
                  className="aspect-[16/10] w-full object-cover sm:aspect-auto sm:h-auto"
                />
              </div>

              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/80 bg-white/95 px-3 py-1.5 text-[11px] shadow-soft backdrop-blur-sm sm:mt-2 sm:rounded-2xl sm:px-4 sm:py-2 sm:text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                  <Sparkles className="h-3.5 w-3.5 text-violet-600" /> Production-Ready Engineering
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/60 sm:px-2.5 sm:text-[11px]">
                  Verified Delivery
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Firm Engineering Pillars Sliding Strip */}
      <section className="border-b border-slate-200/80 bg-slate-50/70 py-4 sm:py-6">
        <RevealOnScroll>
          <div className="no-scrollbar mx-auto flex max-w-7xl snap-x snap-mandatory gap-2.5 overflow-x-auto px-3.5 sm:gap-3 sm:px-6 lg:grid lg:grid-cols-4 lg:gap-4 lg:px-8">
            {FIRM_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.label}
                  className="nx-card nx-card-interactive flex w-[228px] shrink-0 snap-start items-center gap-3 px-3.5 py-3 sm:w-[260px] sm:gap-3.5 sm:px-4 sm:py-3.5 lg:w-auto"
                >
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 sm:h-10 sm:w-10 ${pillar.bg}`}>
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-900">{pillar.label}</div>
                    <div className="truncate text-[10.5px] text-slate-500 sm:text-[11px]">{pillar.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </RevealOnScroll>
      </section>

      {/* Delivery Process Horizontal Sliding Roadmap */}
      {processSteps.length > 0 && (
        <section className="border-t border-slate-200/80 bg-slate-50/50 py-8 sm:py-14">
          <RevealOnScroll className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
            <HorizontalSlider
              badge="How We Work"
              badgeClassName="bg-amber-50 text-amber-800"
              title={`Our ${processSteps.length}-Step Delivery Process`}
              subtitle="Slide through each phase from initial discovery to post-launch maintenance."
            >
              {processSteps.map((step, idx) => {
                const accent = getStudioAccent(idx);
                const bgImg = STEP_BG_IMAGES[idx % STEP_BG_IMAGES.length];
                return (
                  <div
                    key={step.num}
                    className="group relative flex h-48 w-[68vw] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-900 p-4 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-firm sm:h-60 sm:w-[250px] sm:p-5"
                  >
                    <img
                      src={bgImg}
                      alt={step.title}
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/60 to-slate-900/15" />
                    <div className={`absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r ${accent.borderTop}`} />

                    <div className="relative z-10 flex items-center justify-between">
                      <span
                        className={`inline-flex h-8 items-center justify-center rounded-full bg-gradient-to-r ${accent.borderTop} px-3 text-xs font-extrabold tracking-wider text-white shadow-soft`}
                      >
                        STEP {step.num}
                      </span>
                    </div>

                    <div className="relative z-10">
                      <h3 className="font-display text-base font-bold text-white sm:text-lg">
                        {step.title}
                      </h3>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-slate-200">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </HorizontalSlider>
          </RevealOnScroll>
        </section>
      )}

      {/* Plans Horizontal Sliding Section (Refined Light Editorial Showcase) */}
      <section className="relative overflow-hidden border-t border-slate-200/80 bg-gradient-to-b from-slate-50/90 via-white to-slate-50/60 py-10 dark:from-[#0b1120] dark:via-[#0b1120] dark:to-[#0f172a] sm:py-16">
        <div className="pointer-events-none absolute left-1/2 top-0 h-56 w-[560px] -translate-x-1/2 rounded-full bg-blue-100/50 blur-3xl" />
        <RevealOnScroll className="relative mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <HorizontalSlider
            badge="Transparent Pricing"
            badgeClassName="border border-blue-200/80 bg-blue-50/90 text-[#2563EB]"
            title="Plans Built for Every Stage"
            subtitle="Clear starting packages engineered for startups, growing brands, and enterprise teams."
            viewAllTo="/plans"
            viewAllLabel="All Plans"
          >
            {plans.length > 0 ? (
              plans.map((plan) => (
                <div
                  key={plan._id}
                  className={`nx-card nx-card-interactive relative flex w-[78vw] shrink-0 snap-start flex-col overflow-hidden p-5 transition duration-300 hover:-translate-y-1 sm:w-[340px] sm:p-6 lg:w-[360px] ${
                    plan.isFeatured
                      ? 'border-blue-400/90 ring-4 ring-blue-500/10 shadow-[0_24px_50px_-16px_rgba(37,99,235,0.2)]'
                      : 'border-slate-200/90 shadow-[0_12px_34px_-14px_rgba(15,23,42,0.08)]'
                  }`}
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-1 ${
                      plan.isFeatured
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5]'
                        : 'bg-slate-200/90 dark:bg-slate-700'
                    }`}
                  />

                  {/* Crisp Framed Pricing Header */}
                  <div
                    className={`mt-1 rounded-2xl border p-4 ${
                      plan.isFeatured
                        ? 'border-blue-200/80 bg-gradient-to-br from-blue-50/90 via-indigo-50/50 to-sky-50/80 dark:border-blue-800/50 dark:from-blue-950/60 dark:via-indigo-950/40 dark:to-slate-900'
                        : 'border-slate-200/75 bg-slate-50/85 dark:border-slate-800 dark:bg-slate-900/75'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-[0.14em] ${
                            plan.isFeatured ? 'text-[#2563EB]' : 'text-slate-500'
                          }`}
                        >
                          {plan.isFeatured ? 'Most Popular' : 'Growth Package'}
                        </span>
                        <h3 className="mt-0.5 truncate font-display text-lg font-extrabold text-slate-900">
                          {plan.name}
                        </h3>
                      </div>
                      {plan.isFeatured && (
                        <span className="shrink-0 rounded-full bg-[#2563EB] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-soft">
                          Popular
                        </span>
                      )}
                    </div>

                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">{plan.subtitle}</p>

                    <div className="mt-4 flex items-baseline gap-2 border-t border-slate-200/80 pt-3">
                      <span className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        {plan.priceLabel}
                      </span>
                      {plan.billingCycle && (
                        <span className="text-xs font-medium text-slate-500">{plan.billingCycle}</span>
                      )}
                    </div>
                  </div>

                  <ul className="mt-5 flex-1 space-y-2.5 px-0.5">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href="#contact"
                    className={`mt-6 w-full !rounded-full ${
                      plan.isFeatured ? 'nx-btn-primary' : 'nx-btn-secondary hover:!border-blue-400 hover:!bg-blue-50/70'
                    }`}
                  >
                    <span>{plan.ctaText || 'Get Started'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              ))
            ) : (
              <div className="nx-card w-full bg-slate-50/80 p-7 text-center">
                <h3 className="font-display text-base font-bold text-slate-900">Tailored Project Proposals</h3>
                <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
                  Every solution is scoped around your exact requirements, timeline, and engineering goals.
                </p>
                <a href="#contact" className="nx-btn-primary mt-5 !rounded-full">
                  Request a Custom Quote <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            )}
          </HorizontalSlider>
        </RevealOnScroll>
      </section>

      {/* Architectural Tech Vision Banner */}
      <section className="border-t border-slate-200/80 bg-white py-8 sm:py-12">
        <RevealOnScroll variant="scale" className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 shadow-firm sm:rounded-3xl">
            <img
              src={STUDIO_VISUALS.skylineBanner}
              alt="Rivyant digital architecture vision"
              className="h-56 w-full object-cover sm:h-72 lg:h-80"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/65 to-slate-900/35" />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center sm:px-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-cyan-200 backdrop-blur-sm sm:text-xs">
                Engineering Excellence
              </span>
              <h2 className="mt-2.5 max-w-2xl font-display text-xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
                Revolutionizing The Future Of Digital Business
              </h2>
              <p className="mt-1.5 max-w-xl text-xs text-slate-200 sm:mt-2.5 sm:text-base">
                Beyond templates: scalable websites, cloud software, and digital platforms built to grow with your company.
              </p>
              <Link
                to="/services"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-5 py-2 text-xs font-bold text-white shadow-soft transition hover:brightness-110 sm:mt-5 sm:px-6 sm:py-2.5 sm:text-sm"
              >
                Explore Services <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </Link>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* Team Horizontal Sliding Section */}
      {team.length > 0 && (
        <section className="border-t border-slate-200/80 bg-white py-8 sm:py-14">
          <RevealOnScroll className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
            <HorizontalSlider
              badge="Leadership & Engineering"
              badgeClassName="bg-sky-50 text-sky-700"
              title={`Meet the ${companyName} Team`}
              viewAllTo="/team"
              viewAllLabel="Full Team"
            >
              {team.map((member) => (
                <div key={member._id} className="w-[62vw] shrink-0 snap-start sm:w-[260px] lg:w-[280px]">
                  <TeamMemberCard member={member} compact />
                </div>
              ))}
            </HorizontalSlider>
          </RevealOnScroll>
        </section>
      )}

      {/* Testimonials Horizontal Sliding Section */}
      {testimonials.length > 0 && (
        <section className="border-t border-slate-200/80 bg-slate-50/60 py-8 sm:py-14">
          <RevealOnScroll className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
            <HorizontalSlider
              badge="Client Feedback"
              badgeClassName="bg-rose-50 text-rose-700"
              title="Trusted by Growing Teams"
            >
              {testimonials.map((t, idx) => {
                const accent = getStudioAccent(idx);
                return (
                  <div
                    key={t._id}
                    className="nx-card nx-card-interactive relative flex w-[78vw] shrink-0 snap-start flex-col justify-between overflow-hidden p-5 sm:w-[340px] sm:p-6"
                  >
                    <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent.borderTop}`} />
                    <div>
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: t.rating || 5 }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-slate-800">“{t.quote}”</p>
                    </div>
                    <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${accent.iconBg} ${accent.iconText}`}>
                        {t.authorName ? t.authorName.charAt(0).toUpperCase() : 'R'}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-slate-900">{t.authorName}</div>
                        <div className="truncate text-xs text-slate-500">
                          {t.authorRole} · {t.company}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </HorizontalSlider>
          </RevealOnScroll>
        </section>
      )}

      {/* Contact Section */}
      <section id="contact" className="border-t border-slate-200/80 bg-white py-8 sm:py-14">
        <RevealOnScroll className="mx-auto grid max-w-7xl gap-6 px-3.5 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="nx-card relative flex h-full flex-col overflow-hidden p-5 sm:p-8">
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#10B981]" />
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-blue-50 blur-2xl dark:bg-blue-900/20" />

              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-700 shadow-soft">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Start a Conversation
                </span>
                <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Ready to Build Your Next <span className="nx-gradient-text">Digital Product?</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Share your goals, timeline, and preferred service. Our engineering leadership team reviews every inquiry and responds promptly with next steps.
                </p>
              </div>

              <div className="relative mt-6 space-y-2.5 text-sm text-slate-700">
                <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/85 px-3.5 py-2.5 shadow-2xs transition hover:border-emerald-200">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <span className="font-medium">Direct consultation with engineering leads</span>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/85 px-3.5 py-2.5 shadow-2xs transition hover:border-blue-200">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <span className="font-medium">Clear scope & milestone breakdown</span>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/85 px-3.5 py-2.5 shadow-2xs transition hover:border-violet-200">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-700">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <span className="font-medium">NDA-ready confidential project handling</span>
                </div>
              </div>

              <div className="relative mt-auto space-y-3.5 border-t border-slate-100 pt-5 mt-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={getTelHref(settings)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/70 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-soft transition hover:bg-blue-100/80"
                  >
                    <Phone className="h-3.5 w-3.5" /> {settings?.contactPhone || '+91 9660277327'}
                  </a>
                  <a
                    href={getWhatsappCommunityHref(settings)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] px-3.5 py-1.5 text-xs font-semibold text-white shadow-soft transition hover:bg-[#15803D]"
                  >
                    <Users className="h-3.5 w-3.5" /> Join WhatsApp Channel
                  </a>
                </div>
                <SocialAppIcons />
              </div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <ContactFormSection services={services} />
          </div>
        </RevealOnScroll>

        <RevealOnScroll delayMs={80} className="mx-auto mt-6 max-w-7xl px-3.5 sm:mt-10 sm:px-6 lg:px-8">
          <LocationMapCard heightClassName="h-[240px] sm:h-[320px]" />
        </RevealOnScroll>
      </section>
    </div>
  );
};
