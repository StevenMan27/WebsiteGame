import { useCallback, useEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';

interface CanvasSize {
  width: number;
  height: number;
  dpr: number;
}

export interface UseCanvasOptions {
  maxDpr?: number;
  onResize?: (size: CanvasSize) => void;
  touchNone?: boolean;
}

// Keeps the backing store in sync with CSS size and device pixel ratio (capped at 2).
export function useCanvas(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  onResize?: (size: CanvasSize) => void,
  options: UseCanvasOptions = {},
): { resize: () => CanvasSize } {
  const resizeRef = useRef(onResize);
  const maxDpr = options.maxDpr ?? 2;

  useEffect(() => {
    resizeRef.current = onResize;
  }, [onResize]);

  const resize = useCallback((): CanvasSize => {
    const canvas = canvasRef.current;
    if (!canvas) return { width: 0, height: 0, dpr: 1 };
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const targetW = Math.floor(width * dpr);
    const targetH = Math.floor(height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    resizeRef.current?.({ width, height, dpr });
    return { width, height, dpr };
  }, [canvasRef, maxDpr]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (options.touchNone) canvas.style.touchAction = 'none';
    resize();
    const observer = new ResizeObserver(() => resize());
    observer.observe(canvas);
    const onDprChange = () => resize();
    window.addEventListener('resize', onDprChange);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', onDprChange);
    };
  }, [canvasRef, resize, options.touchNone]);

  return { resize };
}

export function clearCanvas(ctx: CanvasRenderingContext2D, width: number, height: number, fill?: string): void {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, width, height);
    return;
  }
  ctx.clearRect(0, 0, width, height);
}

export function pointerToCanvas(
  event: PointerEvent | ReactPointerEvent<HTMLCanvasElement>,
  canvas: HTMLCanvasElement,
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / Math.max(1, rect.width)) * rect.width,
    y: ((event.clientY - rect.top) / Math.max(1, rect.height)) * rect.height,
  };
}

export function fitCanvas(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
