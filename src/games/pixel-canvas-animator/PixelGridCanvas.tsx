import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { useCanvas } from '../../engine/useCanvas';
import type { GridDim, PixelFrame } from './logic';

interface Props {
  size: GridDim;
  frame: PixelFrame;
  prevFrame: PixelFrame | null;
  onionSkin: boolean;
  onStrokeStart: (r: number, c: number) => void;
  onStrokeMove: (r: number, c: number) => void;
  onStrokeEnd: () => void;
}

const LOGICAL = 384;

export function PixelGridCanvas({
  size,
  frame,
  prevFrame,
  onionSkin,
  onStrokeStart,
  onStrokeMove,
  onStrokeEnd,
}: Props) {
  const { canvasRef, metrics } = useCanvas({ touchNone: true, maxDpr: 2 });
  const drawingRef = useRef<boolean>(false);
  const lastCellRef = useRef<string>('');
  const [cursor, setCursor] = useState<[number, number]>([0, 0]);

  useEffect(() => {
    let rafId = 0;
    let disposed = false;

    const paint = (): void => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const px = LOGICAL;
      const sx = canvas.width > 0 ? canvas.width / px : 1;
      const sy = canvas.height > 0 ? canvas.height / px : 1;
      ctx.setTransform(sx, 0, 0, sy, 0, 0);
      ctx.clearRect(0, 0, px, px);
      const cell = px / size;

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#FFFFFF' : '#E2E8F0';
          ctx.fillRect(c * cell, r * cell, cell, cell);
        }
      }
      if (onionSkin && prevFrame) {
        ctx.globalAlpha = 0.28;
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const col = prevFrame[r * size + c];
            if (!col) continue;
            ctx.fillStyle = col;
            ctx.fillRect(c * cell, r * cell, cell, cell);
          }
        }
        ctx.globalAlpha = 1;
      }
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const col = frame[r * size + c];
          if (!col) continue;
          ctx.fillStyle = col;
          ctx.fillRect(c * cell, r * cell, cell, cell);
        }
      }
      ctx.strokeStyle = 'rgba(15,23,42,0.14)';
      ctx.lineWidth = 1;
      for (let i = 1; i < size; i++) {
        const p = i * cell;
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, px); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(px, p); ctx.stroke();
      }
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 2;
      ctx.strokeRect(cursor[1] * cell + 1, cursor[0] * cell + 1, Math.max(1, cell - 2), Math.max(1, cell - 2));
    };

    const schedule = (): void => {
      if (disposed || document.hidden) return;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(paint);
    };
    const onVisibility = (): void => {
      if (!document.hidden) schedule();
    };

    schedule();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [canvasRef, cursor, frame, metrics.dpr, metrics.height, metrics.width, onionSkin, prevFrame, size]);

  const cellFromEvent = (e: PointerEvent<HTMLCanvasElement>): [number, number] | null => {
    const rect = e.currentTarget.getBoundingClientRect();
    const c = Math.floor(((e.clientX - rect.left) / Math.max(1, rect.width)) * size);
    const r = Math.floor(((e.clientY - rect.top) / Math.max(1, rect.height)) * size);
    if (r < 0 || r >= size || c < 0 || c >= size) return null;
    return [r, c];
  };

  const onDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    const pos = cellFromEvent(e);
    if (!pos) return;
    drawingRef.current = true;
    lastCellRef.current = `${pos[0]},${pos[1]}`;
    setCursor(pos);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
    onStrokeStart(pos[0], pos[1]);
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (!drawingRef.current) return;
    const pos = cellFromEvent(e);
    if (!pos) return;
    const k = `${pos[0]},${pos[1]}`;
    if (k === lastCellRef.current) return;
    lastCellRef.current = k;
    setCursor(pos);
    onStrokeMove(pos[0], pos[1]);
  };

  const onUp = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* noop */ }
    }
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastCellRef.current = '';
    onStrokeEnd();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLCanvasElement>): void => {
    const step: Record<string, [number, number]> = {
      ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
    };
    const delta = step[e.key];
    if (delta) {
      e.preventDefault();
      const [r, c] = cursor;
      setCursor([
        Math.min(size - 1, Math.max(0, r + delta[0])),
        Math.min(size - 1, Math.max(0, c + delta[1])),
      ]);
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      onStrokeStart(cursor[0], cursor[1]);
      onStrokeEnd();
    }
  };

  return (
    <canvas
      ref={canvasRef}
      tabIndex={0}
      role="img"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onLostPointerCapture={onUp}
      onKeyDown={onKeyDown}
      className="block aspect-square w-full max-w-[420px] cursor-crosshair touch-none select-none rounded-xl border border-[var(--border)] bg-white shadow-[var(--shadow-md)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      aria-label="Kanvas gambar piksel. Gunakan tombol panah untuk memindah kursor dan Spasi atau Enter untuk melukis."
    />
  );
}
