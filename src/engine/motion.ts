import type { Transition, Variants } from 'motion/react';

type Curve = [number, number, number, number];

export const EASE = {
  out: [0.22, 0.61, 0.36, 1],
  outSoft: [0.16, 1, 0.3, 1],
  inOut: [0.65, 0, 0.35, 1],
  in: [0.55, 0, 0.85, 0.2],
} satisfies Record<string, Curve>;

export const DUR = {
  instant: 0.08,
  fast: 0.18,
  base: 0.24,
  slow: 0.32,
  page: 0.42,
} as const;

export const fade: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: DUR.fast, ease: EASE.out } },
  exit: { opacity: 0, transition: { duration: DUR.fast, ease: EASE.in } },
};

export const rise: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE.out } },
  exit: { opacity: 0, y: -8, transition: { duration: DUR.fast, ease: EASE.in } },
};

export const scaleIn: Variants = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.22, ease: EASE.outSoft } },
  exit: { opacity: 0, scale: 0.98, transition: { duration: 0.16, ease: EASE.in } },
};

export const slideRight: Variants = {
  initial: { opacity: 0, x: 24 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.28, ease: EASE.out } },
  exit: { opacity: 0, x: -16, transition: { duration: 0.2, ease: EASE.in } },
};

export const stagger: Variants = {
  animate: { transition: { staggerChildren: 0.04, delayChildren: 0.02 } },
};

export const pop: Transition = { type: 'spring', stiffness: 420, damping: 30, mass: 0.7 };

// Canvas-side helpers: sine shake capped at 6px, disabled when reduced motion is on.
export function shakeOffset(timeMs: number, intensity: number, reduced: boolean): { x: number; y: number } {
  if (reduced) return { x: 0, y: 0 };
  const t = timeMs / 1000;
  const amp = Math.min(6, Math.max(0, intensity));
  return { x: Math.sin(t * 47) * amp, y: Math.cos(t * 53) * amp };
}

export function hitStopDelta(nowMs: number, freezeUntilMs: number): boolean {
  return nowMs < freezeUntilMs;
}
