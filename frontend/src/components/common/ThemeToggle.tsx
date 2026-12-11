import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface ThemeToggleProps {
  floating?: boolean;
  showLabel?: boolean;
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  floating = false,
  showLabel = false,
  className = '',
}) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const sliderSwitch = (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Dark Mode On — Click for Light Mode' : 'Light Mode On — Click for Dark Mode'}
      className={`group relative inline-flex h-8 w-[62px] shrink-0 items-center rounded-full border p-1 transition-all duration-300 active:scale-95 ${
        isDark
          ? 'border-slate-700 bg-slate-900/95 shadow-[0_8px_22px_-6px_rgba(2,6,23,0.75)]'
          : 'border-slate-200/90 bg-white/95 shadow-[0_8px_22px_-6px_rgba(15,23,42,0.16)]'
      } backdrop-blur-md ${!showLabel ? className : ''}`}
    >
      {/* Background Track Icons */}
      <span className="pointer-events-none flex w-full items-center justify-between px-1.5">
        <Sun
          className={`h-3.5 w-3.5 transition-opacity duration-200 ${
            isDark ? 'text-slate-500 opacity-70' : 'opacity-0'
          }`}
        />
        <Moon
          className={`h-3.5 w-3.5 transition-opacity duration-200 ${
            isDark ? 'opacity-0' : 'text-slate-400 opacity-80'
          }`}
        />
      </span>

      {/* Sliding Thumb */}
      <span
        className={`pointer-events-none absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full text-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          isDark
            ? 'translate-x-[30px] bg-gradient-to-br from-[#2563EB] to-[#7C3AED]'
            : 'translate-x-0 bg-gradient-to-br from-amber-400 to-orange-500'
        }`}
      >
        {isDark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      </span>
    </button>
  );

  if (showLabel) {
    return (
      <div className={`inline-flex items-center gap-2.5 ${className}`}>
        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          {isDark ? 'Dark' : 'Light'}
        </span>
        {sliderSwitch}
      </div>
    );
  }

  if (floating) {
    return (
      <div className="fixed right-3.5 top-[70px] z-30 sm:right-6 sm:top-[84px]">
        {sliderSwitch}
      </div>
    );
  }

  return sliderSwitch;
};
