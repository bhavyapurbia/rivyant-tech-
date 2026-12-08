import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Mail, MapPin, Phone, PlayCircle, Users } from 'lucide-react';
import { api } from '../../services/api';
import { Service } from '../../types';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { getTelHref, getWhatsappCommunityHref } from '../../utils/contactLinks';
import { SocialAppIcons } from '../../components/common/SocialAppIcons';
import { ContactFormSection } from '../../components/public/ContactFormSection';
import { LocationMapCard } from '../../components/public/LocationMapCard';
import { RevealOnScroll } from '../../components/common/RevealOnScroll';
import contactHeroBannerImg from '../../assets/contact-hero-banner.jpg';

export const ContactPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { settings, services: contextServices } = useSiteSettings();
  const [services, setServices] = useState<Service[]>(contextServices);

  const defaultService = searchParams.get('service') || '';

  useEffect(() => {
    api
      .get('/public/services')
      .then((svcRes) => setServices(svcRes.data.data.services || []))
      .catch(() => {});
  }, []);

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden border-b border-slate-200/80">
        <img
          src={contactHeroBannerImg}
          alt={`Get in touch with ${settings?.companyName || 'Rivyant'}`}
          className="h-40 w-full object-cover object-center sm:h-64 lg:h-72"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/75 to-slate-950/80" />
        <div className="absolute inset-0 mx-auto flex max-w-7xl flex-col items-center justify-center px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-200 sm:text-xs">
            <Link to="/" className="transition hover:text-white">
              Home
            </Link>
            <PlayCircle className="h-3.5 w-3.5 text-emerald-400" />
            <span className="text-white">Contact Us</span>
          </div>

          <h1 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-white sm:mt-3 sm:text-4xl lg:text-[42px]">
            Get In Touch With Us
          </h1>

          <div className="mt-3 flex items-center justify-center gap-3">
            <span className="h-0.5 w-9 rounded-full bg-[#10B981]" />
            <span className="h-0.5 w-9 rounded-full bg-[#38BDF8]" />
          </div>

          <p className="mt-3 max-w-xl text-xs text-slate-200 sm:text-sm">
            Start a project or share your requirements with {settings?.companyName || 'Rivyant'} — our team will reply promptly with a clear roadmap.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-3.5 py-6 sm:px-6 sm:py-12 lg:px-8">
        <RevealOnScroll className="grid gap-6 sm:gap-10 lg:grid-cols-12">
          <div className="space-y-3 sm:space-y-4 lg:col-span-5">
            <div className="nx-card flex items-start gap-3.5 p-4 sm:p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-200/70">
                <Mail className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Email</div>
                <div className="mt-0.5 break-all text-sm font-semibold text-slate-900">
                  {settings?.contactEmail || 'rivyanttech@gmail.com'}
                </div>
              </div>
            </div>
            <div className="nx-card flex items-start gap-3.5 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Phone</div>
                <a
                  href={getTelHref(settings)}
                  className="mt-0.5 block text-sm font-semibold text-slate-900 hover:text-[#2563EB]"
                >
                  {settings?.contactPhone || '+91 9660277327'}
                </a>
              </div>
            </div>
            <div className="nx-card flex items-start gap-3.5 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-violet-200/70">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Office Location</div>
                <div className="mt-0.5 text-sm font-semibold text-slate-900">
                  {settings?.address || 'Udaipur, Rajasthan, India'}
                </div>
              </div>
            </div>

            <div className="nx-card space-y-3.5 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Instant Channels & Community
              </div>
              <SocialAppIcons />
              <div>
                <a
                  href={getWhatsappCommunityHref(settings)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] px-4 py-2 text-xs font-semibold text-white shadow-soft hover:bg-[#15803D]"
                >
                  <Users className="h-4 w-4" /> Join WhatsApp Channel
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactFormSection services={services} defaultService={defaultService} />
          </div>
        </RevealOnScroll>

        <RevealOnScroll delayMs={80} className="mt-8 sm:mt-12">
          <LocationMapCard heightClassName="h-[260px] sm:h-[360px]" />
        </RevealOnScroll>
      </div>
    </div>
  );
};
