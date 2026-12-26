export interface PerfSample {
  fps: number;
  frameMs: number;
}

// Rolling FPS estimator over the last N frames; allocation-free inside a rAF loop.
export function createFpsMonitor(windowSize = 60): {
  sample: (dtSeconds: number) => PerfSample;
  reset: () => void;
} {
  const size = Math.max(4, Math.floor(windowSize));
  const ring = new Float64Array(size);
  let cursor = 0;
  let filled = 0;
  let lastFps = 60;

  return {
    sample(dtSeconds: number): PerfSample {
      const dt = Number.isFinite(dtSeconds) && dtSeconds > 0 ? dtSeconds : 1 / 60;
      ring[cursor] = dt;
      cursor = (cursor + 1) % size;
      if (filled < size) filled += 1;
      let total = 0;
      for (let i = 0; i < filled; i += 1) total += ring[i] ?? 0;
      const avg = total / filled;
      lastFps = avg > 0 ? 1 / avg : 60;
      return { fps: lastFps, frameMs: avg * 1000 };
    },
    reset(): void {
      ring.fill(0);
      cursor = 0;
      filled = 0;
      lastFps = 60;
    },
  };
}

export function prefersReducedMotionNow(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function prefersHighContrast(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-contrast: more)').matches;
}

export function prefersReducedTransparency(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-transparency: reduce)').matches;
}
