import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ScrollProgressBar } from '../components/common/ScrollProgressBar';
import { BackToTopButton } from '../components/common/BackToTopButton';
import { FloatingEdgeDocks } from '../components/common/FloatingEdgeDocks';
import {
  ArrowRight,
  Briefcase,
  ChevronDown,
  CreditCard,
  FolderKanban,
  Home,
  Info,
  LayoutGrid,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MessageSquarePlus,
  Phone,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { MobileBottomNav, MobileNavTab } from '../components/common/MobileBottomNav';
import { SocialAppIcons } from '../components/common/SocialAppIcons';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { getTelHref, getWhatsappChatHref, getWhatsappCommunityHref } from '../utils/contactLinks';
import { getStudioAccent } from '../utils/studioAccents';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/projects' },
  { label: 'Our Team', to: '/team' },
  { label: 'Plans', to: '/plans' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

const MOBILE_MENU_CARDS = [
  { label: 'Home', to: '/', desc: 'Overview & highlights', icon: Home, accent: 'bg-blue-50 text-blue-600' },
  { label: 'Services', to: '/services', desc: 'Our capabilities', icon: Wrench, accent: 'bg-violet-50 text-violet-600' },
  { label: 'Projects', to: '/projects', desc: 'Public portfolio', icon: FolderKanban, accent: 'bg-emerald-50 text-emerald-600' },
  { label: 'Our Team', to: '/team', desc: 'Engineers & leads', icon: Users, accent: 'bg-sky-50 text-sky-600' },
  { label: 'Plans', to: '/plans', desc: 'Packages & quotes', icon: CreditCard, accent: 'bg-amber-50 text-amber-600' },
  { label: 'About Us', to: '/about', desc: 'Mission & culture', icon: Info, accent: 'bg-indigo-50 text-indigo-600' },
  { label: 'Contact', to: '/contact', desc: 'Start a project', icon: Briefcase, accent: 'bg-rose-50 text-rose-600' },
];

export const PublicLayout: React.FC = () => {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openFooterSection, setOpenFooterSection] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const { settings, services } = useSiteSettings();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const phoneLabel = settings?.contactPhone || '+91 9660277327';
  const emailLabel = settings?.contactEmail || 'rivyanttech@gmail.com';
  const telHref = getTelHref(settings);
  const whatsappChatHref = getWhatsappChatHref(settings);
  const communityHref = getWhatsappCommunityHref(settings);

  const toggleFooterSection = (key: string) => {
    setOpenFooterSection((prev) => (prev === key ? null : key));
  };

  const bottomTabs: MobileNavTab[] = [
    { label: 'Home', to: '/', icon: Home, exact: true },
    { label: 'Services', to: '/services', icon: LayoutGrid },
    { label: 'Start Work', to: '/contact', icon: MessageSquarePlus, isCenterAction: true },
    { label: 'Projects', to: '/projects', icon: FolderKanban },
    { label: 'Menu', onClick: () => setMobileOpen(true), icon: Menu },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-white pb-16 text-slate-900 lg:pb-0">
      <ScrollProgressBar />
      {/* Main Sticky Navigation Bar */}
      <header
        className={`sticky top-0 z-40 w-full overflow-x-hidden border-b transition-all duration-200 backdrop-blur-md ${
          scrolled
            ? 'border-slate-200/95 bg-white/98 shadow-[0_8px_28px_-8px_rgba(15,23,42,0.12)]'
            : 'border-slate-200/80 bg-white/95 shadow-[0_2px_12px_-3px_rgba(15,23,42,0.06)]'
        }`}
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#2563EB] via-[#7C3AED] via-50% to-[#10B981]" />
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-[72px] sm:px-6 lg:px-8">
          <Link to="/" className="min-w-0 shrink-0" onClick={() => setMobileOpen(false)}>
            <Logo size="sm" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-50 text-[#2563EB] ring-1 ring-blue-200/70'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:text-[#2563EB]"
            >
              <Phone className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>{phoneLabel}</span>
            </a>
            <SocialAppIcons size="sm" />
            <Link to="/contact" className="nx-btn-primary !rounded-full !px-5">
              Contact Us <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Mobile Header: Clean Single-Row Quick Actions + Menu */}
          <div className="flex shrink-0 flex-nowrap items-center gap-1.5 lg:hidden">
            <a
              href={telHref}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50/90 text-[#2563EB] shadow-soft transition hover:bg-blue-100 sm:h-auto sm:w-auto sm:gap-1.5 sm:rounded-full sm:px-2.5 sm:py-1 sm:text-[11px] sm:font-semibold"
              title={`Call ${phoneLabel}`}
              aria-label={`Call ${phoneLabel}`}
            >
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden whitespace-nowrap sm:inline">{phoneLabel}</span>
            </a>

            <SocialAppIcons size="sm" primaryOnly nowrap className="!gap-1.5" />

            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="nx-btn-primary hidden shrink-0 whitespace-nowrap !rounded-full !px-3 !py-1.5 text-[11px] sm:inline-flex"
            >
              Contact
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 shadow-soft sm:h-9 sm:w-9 sm:rounded-xl"
            >
              {mobileOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Phone-Style App Menu Drawer / Bottom Sheet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden">
          <div
            className="nx-backdrop-enter fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="nx-sheet-enter relative z-10 max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-slate-200 bg-white px-5 pb-8 pt-4 shadow-2xl">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-200" />
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <Logo size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close mobile menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {MOBILE_MENU_CARDS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-2xl border p-3 transition ${
                        isActive
                          ? 'border-blue-300 bg-blue-50/70'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`
                    }
                  >
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.accent}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900">{item.label}</div>
                      <div className="truncate text-[10px] text-slate-500">{item.desc}</div>
                    </div>
                  </NavLink>
                );
              })}
            </div>

            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs">
              <div className="font-bold text-slate-800">Connect With Us</div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 font-semibold text-blue-700"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {phoneLabel}
                </a>
                <a
                  href={`mailto:${emailLabel}`}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <span className="truncate">{emailLabel}</span>
                </a>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <SocialAppIcons />
                <ThemeToggle showLabel />
              </div>
              <a
                href={communityHref}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-xs font-bold text-white shadow-soft"
              >
                <Users className="h-4 w-4" /> Join WhatsApp Channel
              </a>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 bg-white">
        <div key={pathname} className="nx-page-enter">
          <Outlet />
        </div>
      </main>

      <footer className="relative border-t border-slate-200 bg-slate-50/70">
        <div className="h-1 w-full bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#10B981]" />

        {/* Mobile & Tablet Opening (Accordion) Footer */}
        <div className="mx-auto max-w-2xl px-4 py-7 lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <Logo size="sm" />
            <SocialAppIcons size="sm" />
          </div>

          <div className="mt-4 space-y-2.5">
            <a
              href={whatsappChatHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 transition hover:border-emerald-300 hover:bg-emerald-50/40"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold uppercase tracking-wide text-slate-900">
                    Chat on WhatsApp
                  </div>
                  <div className="truncate text-[11px] text-slate-500">
                    Discuss projects, pricing & instant support
                  </div>
                </div>
              </div>
              <span className="shrink-0 text-xs font-extrabold uppercase tracking-wider text-[#16A34A]">
                Chat
              </span>
            </a>

            <a
              href={communityHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 transition hover:border-blue-300 hover:bg-blue-50/40"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-[#2563EB]">
                  <Users className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold uppercase tracking-wide text-slate-900">
                    WhatsApp Channel
                  </div>
                  <div className="truncate text-[11px] text-slate-500">
                    Launches, digital solutions & company updates
                  </div>
                </div>
              </div>
              <span className="shrink-0 text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
                Join
              </span>
            </a>
          </div>

          <div className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
            {/* Section 1: Capabilities */}
            <div>
              <button
                type="button"
                onClick={() => toggleFooterSection('services')}
                aria-expanded={openFooterSection === 'services'}
                className="flex w-full items-center justify-between py-3.5 text-left"
              >
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                  Services & Capabilities
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
                    openFooterSection === 'services' ? 'rotate-180 text-[#2563EB]' : ''
                  }`}
                />
              </button>
              {openFooterSection === 'services' && (
                <ul className="grid grid-cols-1 gap-2 pb-4 text-xs text-slate-600 sm:grid-cols-2">
                  {services.slice(0, 8).map((service, idx) => {
                    const accent = getStudioAccent(idx);
                    return (
                      <li key={service._id} className="flex items-center gap-2">
                        <span className={`h-1.5 w-1.5 rounded-full ${accent.dotColor}`} />
                        <Link to={`/services#${service.slug}`} className="hover:text-[#2563EB]">
                          {service.title}
                        </Link>
                      </li>
                    );
                  })}
                  {services.length === 0 && (
                    <li>
                      <Link to="/services" className="hover:text-[#2563EB]">
                        Explore All Services
                      </Link>
                    </li>
                  )}
                </ul>
              )}
            </div>

            {/* Section 2: Quick Links */}
            <div>
              <button
                type="button"
                onClick={() => toggleFooterSection('company')}
                aria-expanded={openFooterSection === 'company'}
                className="flex w-full items-center justify-between py-3.5 text-left"
              >
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                  Company & Pages
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
                    openFooterSection === 'company' ? 'rotate-180 text-[#2563EB]' : ''
                  }`}
                />
              </button>
              {openFooterSection === 'company' && (
                <ul className="grid grid-cols-2 gap-2 pb-4 text-xs text-slate-600">
                  {NAV_ITEMS.map((item) => (
                    <li key={item.to}>
                      <Link to={item.to} className="hover:text-[#2563EB]">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Section 3: Policies & Portals */}
            <div>
              <button
                type="button"
                onClick={() => toggleFooterSection('policies')}
                aria-expanded={openFooterSection === 'policies'}
                className="flex w-full items-center justify-between py-3.5 text-left"
              >
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                  Policies & Team Portal
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
                    openFooterSection === 'policies' ? 'rotate-180 text-[#2563EB]' : ''
                  }`}
                />
              </button>
              {openFooterSection === 'policies' && (
                <ul className="grid grid-cols-2 gap-2 pb-4 text-xs text-slate-600">
                  <li>
                    <Link to="/privacy-policy" className="hover:text-[#2563EB]">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link to="/terms" className="hover:text-[#2563EB]">
                      Terms & Conditions
                    </Link>
                  </li>
                  <li>
                    <Link to="/login" className="hover:text-[#2563EB]">
                      Admin / Team Login
                    </Link>
                  </li>
                  <li>
                    <Link to="/register-leader" className="hover:text-[#2563EB]">
                      Join as Team Leader
                    </Link>
                  </li>
                </ul>
              )}
            </div>

            {/* Section 4: Contact Us */}
            <div>
              <button
                type="button"
                onClick={() => toggleFooterSection('contact')}
                aria-expanded={openFooterSection === 'contact'}
                className="flex w-full items-center justify-between py-3.5 text-left"
              >
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                  Contact Us
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
                    openFooterSection === 'contact' ? 'rotate-180 text-[#2563EB]' : ''
                  }`}
                />
              </button>
              {openFooterSection === 'contact' && (
                <div className="space-y-2.5 pb-4 text-xs text-slate-600">
                  <a href={telHref} className="flex items-center gap-2 font-semibold text-slate-800 hover:text-[#2563EB]">
                    <Phone className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{phoneLabel}</span>
                  </a>
                  <a href={`mailto:${emailLabel}`} className="flex items-center gap-2 hover:text-[#2563EB]">
                    <Mail className="h-3.5 w-3.5 text-blue-600" />
                    <span>{emailLabel}</span>
                  </a>
                  <div className="flex items-center gap-2 text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-violet-600" />
                    <span>{settings?.address || 'Udaipur, Rajasthan, India'}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <p className="mt-4 text-center text-[11px] text-slate-500">
            © {new Date().getFullYear()} {settings?.companyName || 'Rivyant'}. All rights reserved.
          </p>
        </div>

        {/* Desktop Expanded Footer */}
        <div className="mx-auto hidden max-w-7xl px-4 py-12 sm:px-6 lg:block lg:px-8">
          <div className="grid gap-10 lg:grid-cols-4">
            <div>
              <Logo size="lg" />
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                {settings?.aboutSummary ||
                  'Rivyant builds modern websites, full-stack applications, and reliable software systems for ambitious businesses.'}
              </p>
              <SocialAppIcons className="mt-5" />

              <a
                href={communityHref}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#16A34A] px-4 py-2 text-xs font-semibold text-white shadow-soft transition hover:bg-[#15803D]"
              >
                <Users className="h-3.5 w-3.5" /> Join WhatsApp Channel
              </a>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Company</h4>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="transition hover:text-[#2563EB]">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Capabilities</h4>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                {services.slice(0, 6).map((service, idx) => {
                  const accent = getStudioAccent(idx);
                  return (
                    <li key={service._id} className="flex items-center gap-2">
                      <span className={`h-1.5 w-1.5 rounded-full ${accent.dotColor}`} />
                      <Link to={`/services#${service.slug}`} className="transition hover:text-slate-900">
                        {service.title}
                      </Link>
                    </li>
                  );
                })}
                {services.length === 0 && (
                  <li>
                    <Link to="/services" className="hover:text-[#2563EB]">
                      View Services
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Contact Office</h4>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                  <a href={`mailto:${emailLabel}`} className="pt-1 hover:text-[#2563EB]">
                    {emailLabel}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <Phone className="h-3.5 w-3.5" />
                  </span>
                  <a href={telHref} className="pt-1 hover:text-[#2563EB]">
                    {phoneLabel}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                    <MapPin className="h-3.5 w-3.5" />
                  </span>
                  <span className="pt-1">{settings?.address || 'Udaipur, Rajasthan, India'}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
            <p>© {new Date().getFullYear()} {settings?.companyName || 'Rivyant'}. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link to="/privacy-policy" className="transition hover:text-slate-900">
                Privacy Policy
              </Link>
              <Link to="/terms" className="transition hover:text-slate-900">
                Terms & Conditions
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <FloatingEdgeDocks />
      <ThemeToggle floating />
      <BackToTopButton />

      {/* Fixed Phone-Style Bottom Navigation Bar */}
      <MobileBottomNav tabs={bottomTabs} />
    </div>
  );
};
