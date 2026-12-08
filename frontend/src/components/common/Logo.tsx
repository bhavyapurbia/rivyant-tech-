import React from 'react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { resolveAssetUrl } from '../../services/api';
import defaultFullLogo from '../../assets/rivyant-logo-full.png';
import defaultIconLogo from '../../assets/rivyant-icon.png';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  iconOnly?: boolean;
  layout?: 'horizontal' | 'stacked';
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  showTagline = true,
  iconOnly = false,
  layout = 'horizontal',
}) => {
  const { settings } = useSiteSettings();
  const companyName = settings?.companyName || 'Rivyant';
  const tagline = settings?.tagline || 'Digital Solutions';
  const customLogo = settings?.logoUrl ? resolveAssetUrl(settings.logoUrl) : '';

  if (iconOnly) {
    const iconDims = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
    return (
      <img
        src={customLogo || defaultIconLogo}
        alt={companyName}
        className={`${iconDims} rounded-lg object-contain mix-blend-multiply select-none`}
      />
    );
  }

  if (layout === 'stacked' && !customLogo) {
    const lockupHeight =
      size === 'sm' ? 'h-11' : size === 'lg' ? 'h-16 sm:h-[72px]' : 'h-12 sm:h-[52px]';
    return (
      <div className="inline-flex items-center select-none">
        <img
          src={defaultFullLogo}
          alt={`${companyName} — ${tagline}`}
          className={`${lockupHeight} w-auto object-contain mix-blend-multiply`}
        />
      </div>
    );
  }

  const markDims =
    size === 'sm'
      ? 'h-7 w-7 sm:h-9 sm:w-9'
      : size === 'lg'
        ? 'h-12 w-12'
        : 'h-10 w-10';
  const textSize =
    size === 'sm'
      ? 'text-sm sm:text-lg'
      : size === 'lg'
        ? 'text-2xl'
        : 'text-lg sm:text-xl';
  const taglineSize =
    size === 'sm'
      ? 'text-[7.5px] tracking-[0.1em] sm:text-[9px] sm:tracking-[0.14em]'
      : size === 'lg'
        ? 'text-[10px] tracking-[0.14em]'
        : 'text-[9px] tracking-[0.14em]';

  return (
    <div className="inline-flex items-center gap-1.5 select-none sm:gap-2.5">
      <img
        src={customLogo || defaultIconLogo}
        alt={`${companyName} logo`}
        className={`${markDims} shrink-0 object-contain mix-blend-multiply`}
      />
      <div className="flex flex-col leading-none">
        <span className={`${textSize} font-display font-extrabold tracking-tight text-[#0B1F3A]`}>
          {companyName}
        </span>
        {showTagline && (
          <span
            className={`mt-0.5 ${taglineSize} font-semibold uppercase text-slate-500`}
          >
            {tagline}
          </span>
        )}
      </div>
    </div>
  );
};
