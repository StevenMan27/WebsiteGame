import { useEffect, useRef } from 'react';
import type { PointerEvent } from 'react';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { createBoids, stepBoids } from './boidsEngine';
import type { Boid, BoidsParams, InteractionMode, Obstacle } from './boidsEngine';

interface Props {
  params: BoidsParams;
  mode: InteractionMode;
  obstacles: Obstacle[];
  onAddObstacle: (x: number, y: number) => void;
}

export function BoidsCanvas({ params, mode, obstacles, onAddObstacle }: Props) {
  const { canvasRef, metrics, getContext } = useCanvas();
  const boidsRef = useRef<Boid[]>([]);
  const paramsRef = useRef<BoidsParams>(params);
  const modeRef = useRef<InteractionMode>(mode);
  const obsRef = useRef<Obstacle[]>(obstacles);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  useEffect(() => { paramsRef.current = params; }, [params]);
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { obsRef.current = obstacles; }, [obstacles]);

  useEffect(() => {
    if (metrics.width > 0 && boidsRef.current.length === 0) {
      boidsRef.current = createBoids(paramsRef.current.count, metrics.width, metrics.height);
    }
  }, [metrics.height, metrics.width]);

  useGameLoop((dt) => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    const w = metrics.width;
    const h = metrics.height;

    stepBoids(boidsRef.current, paramsRef.current, w, h, dt, {
      ...pointerRef.current,
      mode: modeRef.current,
    }, obsRef.current);

    // Subtle trail alpha fade
    ctx.fillStyle = 'rgba(248,250,252,0.34)';
    ctx.fillRect(0, 0, w, h);

    // Obstacles
    for (const obs of obsRef.current) {
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Active pointer indicator
    if (pointerRef.current.active && modeRef.current !== 'obstacle') {
      ctx.strokeStyle = modeRef.current === 'food' ? '#16A34A' : '#DC2626';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pointerRef.current.x, pointerRef.current.y, 16, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Triangle boids oriented to velocity
    for (const b of boidsRef.current) {
      const ang = Math.atan2(b.vy, b.vx);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(ang);
      ctx.fillStyle = `hsl(${b.hue}, 82%, 48%)`;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-6, -4.2);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-6, 4.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  });

  const onDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (modeRef.current === 'obstacle') {
      onAddObstacle(x, y);
      return;
    }
    pointerRef.current = { x, y, active: true };
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = e.clientX - rect.left;
    pointerRef.current.y = e.clientY - rect.top;
  };

  const onUp = (): void => {
    pointerRef.current.active = false;
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerLeave={onUp}
      onPointerCancel={onUp}
      className="block h-[420px] w-full cursor-crosshair touch-none select-none border-2 border-[var(--border)] bg-[#F8FAFC] shadow-[4px_4px_0px_var(--shadow)]"
      aria-label="Arena simulasi Boids"
    />
  );
}
