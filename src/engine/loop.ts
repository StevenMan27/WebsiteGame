import { useEffect, useRef } from 'react';

export type LoopCallback = (dt: number, elapsed: number) => void;

interface LoopOptions {
  paused?: boolean;
  maxFrames?: number;
  maxDt?: number;
}

// rAF loop that freezes while the tab is hidden and clamps dt to avoid physics jumps.
export function useGameLoop(callback: LoopCallback, options: LoopOptions = {}): void {
  const callbackRef = useRef(callback);
  const optionsRef = useRef(options);

  useEffect(() => {
    callbackRef.current = callback;
    optionsRef.current = options;
  }, [callback, options]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let frames = 0;
    let disposed = false;
    const maxDt = optionsRef.current.maxDt ?? 0.05;

    const tick = (now: number) => {
      if (disposed) return;
      raf = requestAnimationFrame(tick);
      const opts = optionsRef.current;
      if (opts.paused || document.hidden) {
        last = now;
        return;
      }
      const rawDt = (now - last) / 1000;
      last = now;
      const dt = Math.min(Math.max(rawDt, 0), maxDt);
      frames += 1;
      elapsed += dt;
      if (opts.maxFrames !== undefined && frames > opts.maxFrames) return;
      callbackRef.current(dt, elapsed);
    };

    const onVisibility = () => {
      last = performance.now();
    };

    document.addEventListener('visibilitychange', onVisibility);
    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
}
