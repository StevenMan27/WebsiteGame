import { useCallback, useRef } from 'react';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { computeLogSpeedRatio } from './logic';

interface SpeedLaneCanvasProps {
  speedMs: number;
  color: string;
  paused: boolean;
  reducedMotion: boolean;
}

export function SpeedLaneCanvas({
  speedMs,
  color,
  paused,
  reducedMotion,
}: SpeedLaneCanvasProps) {
  const { canvasRef, metrics, getContext } = useCanvas();
  const offsetRef = useRef(0);
  const ratio = computeLogSpeedRatio(speedMs);

  const draw = useCallback(
    (dt: number): void => {
      const ctx = getContext();
      if (!ctx || metrics.width <= 0 || metrics.height <= 0) return;

      const w = metrics.width;
      const h = metrics.height;
      const pxPerSec = 24 + ratio * 380;
      if (!paused && !reducedMotion) {
        offsetRef.current = (offsetRef.current + pxPerSec * dt) % w;
      }

      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, w, h);

      // Subtle track rails
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.5);
      ctx.lineTo(w, h * 0.5);
      ctx.stroke();

      // Logarithmic speed-streak dashes
      const streakCount = Math.round(4 + ratio * 10);
      const streakLen = 10 + ratio * 46;
      const spacing = w / streakCount;

      ctx.fillStyle = color;
      for (let i = 0; i < streakCount; i++) {
        const rawX = (i * spacing - offsetRef.current) % w;
        const x = rawX < 0 ? rawX + w : rawX;
        const y = i % 2 === 0 ? h * 0.28 : h * 0.66;
        ctx.globalAlpha = 0.35 + (i % 3) * 0.25;
        ctx.fillRect(x, y, streakLen, 3);
      }

      // Moving marker dot
      ctx.globalAlpha = 1;
      const markerX = reducedMotion
        ? 18 + ratio * (w - 36)
        : 18 + ((offsetRef.current * 0.7) % Math.max(1, w - 36));
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.arc(markerX, h * 0.5, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
    },
    [getContext, metrics.width, metrics.height, ratio, paused, reducedMotion, color]
  );

  useGameLoop(draw, { paused: paused && metrics.width > 0 });

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-7 rounded-[6px] border-2 border-[var(--border-strong)] block"
      aria-hidden="true"
    />
  );
}
