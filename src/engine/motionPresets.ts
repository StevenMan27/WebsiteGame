import type { Transition } from 'framer-motion';

export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 450,
  damping: 34,
  mass: 0.8,
};

export const SPRING_BOUNCY: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 22,
  mass: 0.9,
};

export const SPRING_TACTILE_PAD: Transition = {
  type: 'spring',
  stiffness: 540,
  damping: 28,
  mass: 0.65,
};

export const SPRING_DETENT: Transition = {
  type: 'spring',
  stiffness: 600,
  damping: 40,
  mass: 0.5,
};

export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const EASE_OUT_QUINT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export const TRANSITION_FAST: Transition = {
  duration: 0.2,
  ease: EASE_OUT_EXPO,
};

export const TRANSITION_PANEL: Transition = {
  duration: 0.26,
  ease: EASE_OUT_EXPO,
};

export const TRANSITION_INSTANT: Transition = {
  duration: 0.01,
};

export function resolveTransition(normal: Transition, reducedMotion: boolean): Transition {
  return reducedMotion ? TRANSITION_INSTANT : normal;
}

export function prefersSystemReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function prefersReducedTransparency(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-transparency: reduce)').matches;
}

export function prefersHighContrast(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-contrast: more)').matches;
}
