import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { useApp } from './AppProvider';

// Smooth scroll for reading pages only; game routes disable it so canvas drag stays precise.
const DISABLED_PREFIXES = ['/g/'];

export function SmoothScroll() {
  const { reducedMotion } = useApp();
  const { pathname } = useLocation();
  const disabled = DISABLED_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  useEffect(() => {
    if (reducedMotion || disabled) return;
    const lenis = new Lenis({
      duration: 0.9,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    let raf = 0;
    const tick = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, [reducedMotion, disabled]);

  return null;
}
