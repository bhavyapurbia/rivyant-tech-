import React, { useEffect } from 'react';

export const ClickRippleLayer: React.FC = () => {
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest('a, button, [role="button"], .nx-card-interactive');
      if (!interactive) return;
      if ((interactive as HTMLButtonElement).disabled) return;

      const ripple = document.createElement('span');
      ripple.className = 'nx-click-ripple';
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);

      const cleanup = () => {
        if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
      };

      ripple.addEventListener('animationend', cleanup, { once: true });
      window.setTimeout(cleanup, 520);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  return null;
};
