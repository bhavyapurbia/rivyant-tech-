import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

interface HorizontalSliderProps {
  badge?: string;
  badgeClassName?: string;
  title: string;
  subtitle?: string;
  viewAllTo?: string;
  viewAllLabel?: string;
  variant?: 'default' | 'spotlight' | 'obsidian';
  children: React.ReactNode;
}

export const HorizontalSlider: React.FC<HorizontalSliderProps> = ({
  badge,
  badgeClassName = 'bg-blue-50 text-blue-700',
  title,
  subtitle,
  viewAllTo,
  viewAllLabel = 'View All',
  variant = 'default',
  children,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const updateControls = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateControls();
    const el = trackRef.current;
    if (!el) return;
    const observer = new ResizeObserver(updateControls);
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateControls, children]);

  const slide = (direction: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.78, 280);
    el.scrollBy({ left: direction === 'left' ? -step : step, behavior: 'smooth' });
  };

  const isSpotlight = variant === 'spotlight';
  const isObsidian = variant === 'obsidian';
  const isDarkSurface = isSpotlight || isObsidian;

  return (
    <div
      className={
        isSpotlight
          ? 'relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] px-4 py-7 shadow-firm sm:px-8 sm:py-9'
          : ''
      }
    >
      {/* Header row with title + circular < > arrows + View All pill */}
      <div className="flex flex-wrap items-end justify-between gap-2.5 sm:gap-4">
        <div className="min-w-0 flex-1">
          {badge && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider sm:px-3 sm:py-1 sm:text-[11px] ${
                isObsidian
                  ? 'border border-white/15 bg-white/5 text-slate-200'
                  : isSpotlight
                    ? 'bg-white/20 text-white backdrop-blur-sm'
                    : badgeClassName
              }`}
            >
              {badge}
            </span>
          )}
          <h2
            className={`mt-1.5 font-display text-lg font-extrabold tracking-tight sm:mt-2 sm:text-3xl ${
              isDarkSurface ? 'text-white' : 'text-slate-900'
            }`}
          >
            {title}
          </h2>
          {subtitle && (
            <p
              className={`mt-1 text-xs sm:text-sm ${
                isObsidian
                  ? 'text-slate-400'
                  : isSpotlight
                    ? 'text-blue-100'
                    : 'text-slate-600'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => slide('left')}
            disabled={!canLeft}
            aria-label={`Scroll ${title} left`}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition active:scale-90 sm:h-9 sm:w-9 ${
              isObsidian
                ? 'border-white/15 bg-white/5 text-white hover:border-white/30 hover:bg-white/10 disabled:opacity-35'
                : isSpotlight
                  ? 'border-white/30 bg-white text-slate-900 shadow-soft hover:bg-blue-50 disabled:opacity-45'
                  : 'border-slate-200 bg-white text-slate-700 shadow-soft hover:border-blue-300 hover:text-blue-600 disabled:opacity-40'
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => slide('right')}
            disabled={!canRight}
            aria-label={`Scroll ${title} right`}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition active:scale-90 sm:h-9 sm:w-9 ${
              isObsidian
                ? 'border-white/15 bg-white/5 text-white hover:border-white/30 hover:bg-white/10 disabled:opacity-35'
                : isSpotlight
                  ? 'border-white/30 bg-white text-slate-900 shadow-soft hover:bg-blue-50 disabled:opacity-45'
                  : 'border-slate-200 bg-white text-slate-700 shadow-soft hover:border-blue-300 hover:text-blue-600 disabled:opacity-40'
            }`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          {viewAllTo && (
            <Link
              to={viewAllTo}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-xs ${
                isObsidian
                  ? 'border border-white/15 bg-white/5 text-white hover:border-white/30 hover:bg-white/10'
                  : isSpotlight
                    ? 'bg-white text-slate-900 shadow-soft hover:bg-blue-50'
                    : 'border border-slate-200 bg-white text-slate-800 shadow-soft hover:border-blue-300 hover:text-blue-600'
              }`}
            >
              <span>{viewAllLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Smooth Touch + Arrow Horizontal Track */}
      <div
        ref={trackRef}
        onScroll={updateControls}
        className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 scroll-smooth sm:mt-6 sm:gap-5"
      >
        {children}
      </div>
    </div>
  );
};
