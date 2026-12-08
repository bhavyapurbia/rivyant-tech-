import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export interface MobileNavTab {
  label: string;
  to?: string;
  onClick?: () => void;
  icon: React.ComponentType<{ className?: string }>;
  isCenterAction?: boolean;
  exact?: boolean;
  badgeCount?: number;
}

export const MobileBottomNav: React.FC<{ tabs: MobileNavTab[] }> = ({ tabs }) => {
  const { pathname } = useLocation();

  const isTabActive = (tab: MobileNavTab) => {
    if (!tab.to) return false;
    if (tab.exact) return pathname === tab.to;
    if (tab.to === '/') return pathname === '/';
    return pathname === tab.to || pathname.startsWith(`${tab.to}/`);
  };

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 shadow-[0_-6px_24px_rgba(15,23,42,0.08)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-end px-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isTabActive(tab);

          if (tab.isCenterAction) {
            const inner = (
              <div className="flex flex-col items-center justify-end">
                <div className="-mt-7 flex h-13 w-13 h-[52px] w-[52px] items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] via-[#4F46E5] to-[#7C3AED] text-white ring-4 ring-white shadow-firm transition active:scale-95">
                  <Icon className="h-5 w-5" />
                </div>
                <span
                  className={`mt-1 truncate text-[10px] font-bold ${
                    active ? 'text-[#2563EB]' : 'text-slate-700'
                  }`}
                >
                  {tab.label}
                </span>
              </div>
            );

            return tab.to ? (
              <Link key={tab.label} to={tab.to} className="flex justify-center">
                {inner}
              </Link>
            ) : (
              <button key={tab.label} type="button" onClick={tab.onClick} className="flex justify-center">
                {inner}
              </button>
            );
          }

          const content = (
            <div className="relative flex flex-col items-center justify-center py-1">
              <div
                className={`relative flex h-7 w-10 items-center justify-center rounded-full transition ${
                  active ? 'bg-blue-50 text-[#2563EB]' : 'text-slate-500'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                {Boolean(tab.badgeCount && tab.badgeCount > 0) && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white">
                    {tab.badgeCount}
                  </span>
                )}
              </div>
              <span
                className={`mt-0.5 max-w-full truncate text-[10px] font-semibold ${
                  active ? 'text-[#2563EB]' : 'text-slate-600'
                }`}
              >
                {tab.label}
              </span>
            </div>
          );

          return tab.to ? (
            <Link key={tab.label} to={tab.to} className="min-w-0 transition-transform duration-150 active:scale-90">
              {content}
            </Link>
          ) : (
            <button key={tab.label} type="button" onClick={tab.onClick} className="min-w-0 transition-transform duration-150 active:scale-90">
              {content}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
