import React from 'react';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';

interface LocationMapCardProps {
  heightClassName?: string;
}

export const LocationMapCard: React.FC<LocationMapCardProps> = ({
  heightClassName = 'h-[260px] sm:h-[340px]',
}) => {
  const { settings } = useSiteSettings();
  const companyName = settings?.companyName || 'Rivyant';
  const rawAddress = settings?.address?.trim() || 'Udaipur, Rajasthan, India';
  const mapQuery = rawAddress.split('•')[0].trim() || 'Udaipur, Rajasthan, India';
  const encodedQuery = encodeURIComponent(mapQuery);

  const embedUrl = `https://maps.google.com/maps?q=${encodedQuery}&t=m&z=13&output=embed&iwloc=near`;
  const openMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodedQuery}`;

  return (
    <div className="nx-card relative overflow-hidden">
      {/* Floating White Location Overlay Card */}
      <div className="absolute left-3 top-3 z-10 max-w-[245px] rounded-xl border border-slate-200/90 bg-white/95 p-3 shadow-firm backdrop-blur-sm sm:left-4 sm:top-4 sm:max-w-xs sm:p-4">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
            <MapPin className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <div className="truncate font-display text-xs font-bold text-slate-900 sm:text-sm">
              {mapQuery}
            </div>
            <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-600">
              {companyName} — {rawAddress}
            </p>
          </div>
        </div>

        <div className="mt-2.5 flex items-center gap-2 sm:mt-3">
          <a
            href={openMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-3 py-1.5 text-[11px] font-semibold text-white shadow-soft transition hover:bg-[#1D4ED8] sm:px-3.5 sm:text-xs"
          >
            <ExternalLink className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span>Open in Maps</span>
          </a>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noreferrer"
            title="Get Directions"
            aria-label="Get Directions"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-[#2563EB] shadow-soft transition hover:border-blue-300 hover:bg-blue-50 sm:h-8 sm:w-8"
          >
            <Navigation className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Interactive Map Frame */}
      <iframe
        title={`${companyName} office location map`}
        src={embedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className={`w-full border-0 bg-slate-100 ${heightClassName}`}
        allowFullScreen
      />
    </div>
  );
};
