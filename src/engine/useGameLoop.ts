import { useEffect, useRef } from 'react';

export const MAX_FRAME_DT = 0.05;

export interface GameLoopOptions {
  paused?: boolean;
  maxDt?: number;
  onVisibilityPause?: (hidden: boolean) => void;
}

/**
 * Runs a requestAnimationFrame loop with clamped delta-time (in seconds)
 * and automatic pause when the browser tab becomes hidden.
 */
export function useGameLoop(
  callback: (dt: number, elapsedSec: number) => void,
  options: GameLoopOptions = {}
): void {
  const { paused = false, maxDt = MAX_FRAME_DT, onVisibilityPause } = options;
  const callbackRef = useRef(callback);
  const visibilityCbRef = useRef(onVisibilityPause);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    visibilityCbRef.current = onVisibilityPause;
  }, [onVisibilityPause]);

  useEffect(() => {
    if (paused) return;

    let rafId = 0;
    let lastTime: number | null = null;
    let elapsedSec = 0;
    let hidden = typeof document !== 'undefined' ? document.hidden : false;

    const tick = (now: number): void => {
      if (hidden) {
        lastTime = null;
        return;
      }
      if (lastTime === null) {
        lastTime = now;
      }
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = rawDt > 0 ? Math.min(rawDt, maxDt) : 0;
      elapsedSec += dt;
      callbackRef.current(dt, elapsedSec);
      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibilityChange = (): void => {
      hidden = document.hidden;
      visibilityCbRef.current?.(hidden);
      if (hidden) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        lastTime = null;
      } else if (rafId === 0) {
        lastTime = null;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (!hidden) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [paused, maxDt]);
}
