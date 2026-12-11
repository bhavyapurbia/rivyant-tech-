import React from 'react';
import { Instagram, Linkedin, MessageCircle } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { getWhatsappChatHref, sanitizeExternalUrl } from '../../utils/contactLinks';

interface SocialAppIconsProps {
  size?: 'sm' | 'md';
  primaryOnly?: boolean;
  nowrap?: boolean;
  className?: string;
}

export const SocialAppIcons: React.FC<SocialAppIconsProps> = ({
  size = 'md',
  primaryOnly = false,
  nowrap = false,
  className = '',
}) => {
  const { settings } = useSiteSettings();

  const whatsappHref = getWhatsappChatHref(settings);
  const instagramHref =
    sanitizeExternalUrl(settings?.socialLinks?.instagram) ||
    'https://www.instagram.com/rivyanttech?knvt=MThmdHJ3NHl2M2F3dA==';
  const linkedinHref = primaryOnly
    ? ''
    : sanitizeExternalUrl(settings?.socialLinks?.linkedin) ||
      'https://www.linkedin.com/in/rivyant-tech-62522b454/';

  const boxClass = size === 'sm' ? 'h-7 w-7 rounded-lg' : 'h-9 w-9 rounded-lg';
  const iconClass = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';

  return (
    <div className={`flex ${nowrap ? 'shrink-0 flex-nowrap' : 'flex-wrap'} items-center gap-2 ${className}`}>
      <a
        href={whatsappHref}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
        title="WhatsApp"
        className={`inline-flex ${boxClass} items-center justify-center border border-emerald-200 bg-emerald-50 text-emerald-700 shadow-soft transition hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60`}
      >
        <MessageCircle className={iconClass} />
      </a>

      <a
        href={instagramHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Instagram"
        title="Instagram"
        className={`inline-flex ${boxClass} items-center justify-center border border-rose-200 bg-rose-50 text-rose-600 shadow-soft transition hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60`}
      >
        <Instagram className={iconClass} />
      </a>

      {linkedinHref && (
        <a
          href={linkedinHref}
          target="_blank"
          rel="noreferrer"
          aria-label="LinkedIn"
          title="LinkedIn"
          className={`inline-flex ${boxClass} items-center justify-center border border-slate-200 bg-white text-slate-600 shadow-soft transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-300 dark:hover:border-blue-500 dark:hover:bg-slate-700`}
        >
          <Linkedin className={iconClass} />
        </a>
      )}
    </div>
  );
};
