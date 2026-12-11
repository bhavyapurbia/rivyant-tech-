import React from 'react';
import { Link } from 'react-router-dom';
import {
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  MessagesSquare,
  Phone,
  Users,
} from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import {
  getTelHref,
  getWhatsappChatHref,
  getWhatsappCommunityHref,
  sanitizeExternalUrl,
} from '../../utils/contactLinks';

const DOCK_SURFACE_CLASS =
  'border backdrop-blur-xl transition-all duration-200 ' +
  'border-blue-200/80 bg-white/92 text-slate-700 shadow-[0_14px_34px_-10px_rgba(37,99,235,0.18),inset_0_1px_0_rgba(255,255,255,0.98)] ' +
  'dark:border-sky-300/20 dark:bg-gradient-to-b dark:from-[#1b3358]/90 dark:to-[#10203a]/92 dark:text-slate-100 dark:shadow-[0_18px_40px_-10px_rgba(2,6,23,0.8),inset_0_1px_1px_rgba(255,255,255,0.2)]';

const DOCK_ITEM_CLASS =
  'group relative flex h-7 w-7 items-center justify-center rounded-full transition-all duration-200 hover:scale-110 active:scale-95 sm:h-8 sm:w-8 lg:h-10 lg:w-10';

const DOCK_ICON_CLASS = 'h-3.5 w-3.5 sm:h-4 sm:w-4 lg:h-[18px] lg:w-[18px]';

export const FloatingEdgeDocks: React.FC = () => {
  const { settings } = useSiteSettings();

  const phoneLabel = settings?.contactPhone || '+91 9660277327';
  const emailLabel = settings?.contactEmail || 'rivyanttech@gmail.com';
  const telHref = getTelHref(settings);
  const whatsappChatHref = getWhatsappChatHref(settings);
  const communityHref = getWhatsappCommunityHref(settings);
  const instagramHref =
    sanitizeExternalUrl(settings?.socialLinks?.instagram) ||
    'https://www.instagram.com/rivyanttech?knvt=MThmdHJ3NHl2M2F3dA==';
  const linkedinHref =
    sanitizeExternalUrl(settings?.socialLinks?.linkedin) ||
    'https://www.linkedin.com/in/rivyant-tech-62522b454/';
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    settings?.address || 'Udaipur, Rajasthan, India'
  )}`;

  const socialItems = [
    {
      label: 'Instagram',
      href: instagramHref,
      icon: Instagram,
      hoverClass:
        'bg-rose-50/90 text-rose-600 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/30',
    },
    {
      label: 'LinkedIn',
      href: linkedinHref,
      icon: Linkedin,
      hoverClass:
        'bg-blue-50/90 text-[#2563EB] hover:bg-blue-100 dark:bg-sky-500/15 dark:text-sky-300 dark:hover:bg-sky-500/30',
    },
    {
      label: 'WhatsApp Channel',
      href: communityHref,
      icon: Users,
      hoverClass:
        'bg-emerald-50/90 text-[#16A34A] hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/30',
    },
  ];

  const contactItems = [
    {
      label: 'Contact Form',
      to: '/contact',
      icon: MessagesSquare,
      hoverClass:
        'bg-indigo-50/90 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/30',
    },
    {
      label: `Call ${phoneLabel}`,
      href: telHref,
      external: false,
      icon: Phone,
      hoverClass:
        'bg-blue-50/90 text-[#2563EB] hover:bg-blue-100 dark:bg-sky-500/15 dark:text-sky-300 dark:hover:bg-sky-500/30',
    },
    {
      label: 'Chat on WhatsApp',
      href: whatsappChatHref,
      external: true,
      icon: MessageCircle,
      hoverClass:
        'bg-emerald-50/90 text-[#16A34A] hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/30',
    },
    {
      label: emailLabel,
      href: `mailto:${emailLabel}`,
      external: false,
      icon: Mail,
      hoverClass:
        'bg-violet-50/90 text-violet-600 hover:bg-violet-100 dark:bg-violet-500/15 dark:text-violet-300 dark:hover:bg-violet-500/30',
    },
    {
      label: 'Udaipur Office Map',
      href: mapsHref,
      external: true,
      icon: MapPin,
      hoverClass:
        'bg-amber-50/90 text-amber-600 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/30',
    },
  ];

  return (
    <>
      {/* Left Edge Frosted Pill Dock (Social Links — compact on mobile, full on laptop) */}
      <aside
        aria-label="Quick social links"
        className={`fixed left-1 top-1/2 z-30 flex -translate-y-1/2 flex-col items-center gap-1 rounded-full px-0.5 py-1.5 sm:left-2 sm:gap-1.5 sm:px-1 sm:py-2 lg:left-3.5 lg:gap-2 lg:px-1.5 lg:py-2.5 ${DOCK_SURFACE_CLASS}`}
      >
        {socialItems.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              title={item.label}
              className={`${DOCK_ITEM_CLASS} ${item.hoverClass}`}
            >
              <Icon className={DOCK_ICON_CLASS} />
              <span className="pointer-events-none absolute left-12 hidden whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 dark:bg-slate-800 lg:block">
                {item.label}
              </span>
            </a>
          );
        })}
      </aside>

      {/* Right Edge Frosted Pill Dock (Quick Contact — compact on mobile, full on laptop) */}
      <aside
        aria-label="Quick contact links"
        className={`fixed right-1 top-1/2 z-30 flex -translate-y-1/2 flex-col items-center gap-1 rounded-full px-0.5 py-1.5 sm:right-2 sm:gap-1.5 sm:px-1 sm:py-2 lg:right-3.5 lg:gap-2 lg:px-1.5 lg:py-2.5 ${DOCK_SURFACE_CLASS}`}
      >
        {contactItems.map((item) => {
          const Icon = item.icon;
          const tooltip = (
            <span className="pointer-events-none absolute right-12 hidden whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 dark:bg-slate-800 lg:block">
              {item.label}
            </span>
          );

          if (item.to) {
            return (
              <Link
                key={item.label}
                to={item.to}
                aria-label={item.label}
                title={item.label}
                className={`${DOCK_ITEM_CLASS} ${item.hoverClass}`}
              >
                <Icon className={DOCK_ICON_CLASS} />
                {tooltip}
              </Link>
            );
          }

          return (
            <a
              key={item.label}
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              aria-label={item.label}
              title={item.label}
              className={`${DOCK_ITEM_CLASS} ${item.hoverClass}`}
            >
              <Icon className={DOCK_ICON_CLASS} />
              {tooltip}
            </a>
          );
        })}
      </aside>
    </>
  );
};
