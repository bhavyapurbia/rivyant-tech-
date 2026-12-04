import { SiteSettings } from '../types';

export const sanitizePhoneDigits = (raw?: string): string =>
  (raw || '').replace(/[^\d]/g, '');

export const getTelHref = (settings?: SiteSettings | null): string => {
  const phone = settings?.contactPhone || '+91 9660277327';
  const cleaned = phone.replace(/[^\d+]/g, '');
  if (!cleaned) return 'tel:+919660277327';
  if (/^\d{10}$/.test(cleaned)) return `tel:+91${cleaned}`;
  return `tel:${cleaned}`;
};

export const getWhatsappChatHref = (settings?: SiteSettings | null, customText?: string): string => {
  let digits = sanitizePhoneDigits(settings?.whatsappNumber || settings?.contactPhone || '919660277327') || '919660277327';
  if (digits.length === 10) digits = `91${digits}`;
  const company = settings?.companyName || 'Rivyant';
  const text = encodeURIComponent(
    customText || `Hello ${company}, I would like to discuss a project.`
  );
  return `https://wa.me/${digits}?text=${text}`;
};

export const getWhatsappCommunityHref = (settings?: SiteSettings | null): string => {
  if (settings?.whatsappCommunityUrl?.trim()) {
    return settings.whatsappCommunityUrl.trim();
  }
  return 'https://whatsapp.com/channel/0029Vb9G7487NoZydsuOwY2W';
};
