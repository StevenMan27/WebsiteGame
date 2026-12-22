import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

export interface CanvasMetrics {
  width: number;
  height: number;
  dpr: number;
}

export interface UseCanvasOptions {
  maxDpr?: number;
  onResize?: (metrics: CanvasMetrics, ctx: CanvasRenderingContext2D | null) => void;
}

export interface UseCanvasResult {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  metrics: CanvasMetrics;
  getContext: () => CanvasRenderingContext2D | null;
  clear: (fillStyle?: string) => void;
}

const DEFAULT_MAX_DPR = 2;

/**
 * Manages responsive HTML5 Canvas 2D sizing via ResizeObserver and capped DPR scaling.
 */
export function useCanvas(options: UseCanvasOptions = {}): UseCanvasResult {
  const { maxDpr = DEFAULT_MAX_DPR, onResize } = options;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onResizeRef = useRef(onResize);
  const metricsRef = useRef<CanvasMetrics>({ width: 0, height: 0, dpr: 1 });
  const [metrics, setMetrics] = useState<CanvasMetrics>({ width: 0, height: 0, dpr: 1 });

  useEffect(() => {
    onResizeRef.current = onResize;
  }, [onResize]);

  const getContext = useCallback((): CanvasRenderingContext2D | null => {
    return canvasRef.current?.getContext('2d') ?? null;
  }, []);

  const clear = useCallback((fillStyle?: string): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = metricsRef.current;
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.clearRect(0, 0, width, height);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const applySize = (): void => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const rawDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      const dpr = Math.min(Math.max(1, rawDpr), maxDpr);

      const pixelW = Math.round(width * dpr);
      const pixelH = Math.round(height * dpr);
      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW;
        canvas.height = pixelH;
      }

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      const next: CanvasMetrics = { width, height, dpr };
      metricsRef.current = next;
      setMetrics((prev) =>
        prev.width === next.width && prev.height === next.height && prev.dpr === next.dpr
          ? prev
          : next
      );
      onResizeRef.current?.(next, ctx);
    };

    applySize();

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            applySize();
          })
        : null;
    observer?.observe(canvas);
    window.addEventListener('resize', applySize);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', applySize);
    };
  }, [maxDpr]);

  return { canvasRef, metrics, getContext, clear };
}
