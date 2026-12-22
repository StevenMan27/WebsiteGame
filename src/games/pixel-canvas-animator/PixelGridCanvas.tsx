import { useEffect, useRef } from 'react';
import type { PointerEvent } from 'react';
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

export function PixelGridCanvas({
  size,
  frame,
  prevFrame,
  onionSkin,
  onStrokeStart,
  onStrokeMove,
  onStrokeEnd,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef<boolean>(false);
  const lastCellRef = useRef<string>('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const px = 384;
    canvas.width = px;
    canvas.height = px;
    const cell = px / size;

    // Checkerboard background for transparency
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#FFFFFF' : '#E2E8F0';
        ctx.fillRect(c * cell, r * cell, cell, cell);
      }
    }

    // Onion skin of previous frame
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

    // Active frame pixels
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const col = frame[r * size + c];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(c * cell, r * cell, cell, cell);
      }
    }

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(15,23,42,0.14)';
    ctx.lineWidth = 1;
    for (let i = 1; i < size; i++) {
      const p = i * cell;
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, px); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(px, p); ctx.stroke();
    }
  }, [frame, onionSkin, prevFrame, size]);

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
    onStrokeMove(pos[0], pos[1]);
  };

  const onUp = (): void => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastCellRef.current = '';
    onStrokeEnd();
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      className="block aspect-square w-full max-w-[420px] cursor-crosshair touch-none select-none border-2 border-[var(--border)] bg-white shadow-[4px_4px_0px_var(--shadow)]"
      aria-label="Kanvas gambar piksel"
    />
  );
}
