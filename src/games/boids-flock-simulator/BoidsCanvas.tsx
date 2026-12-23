import { useEffect, useRef } from 'react';
import type { PointerEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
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
  const { reducedMotion } = useAppContext();
  const { canvasRef, metrics, getContext } = useCanvas({ touchNone: true });
  const boidsRef = useRef<Boid[]>([]);
  const paramsRef = useRef<BoidsParams>(params);
  const modeRef = useRef<InteractionMode>(mode);
  const obsRef = useRef<Obstacle[]>(obstacles);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const pointerIdRef = useRef<number | null>(null);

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

    const dtSafe = Math.max(0, Math.min(0.05, dt));
    if (!reducedMotion) {
      stepBoids(boidsRef.current, paramsRef.current, w, h, dtSafe, {
        ...pointerRef.current,
        mode: modeRef.current,
      }, obsRef.current);
      // Subtle trail alpha fade
      ctx.fillStyle = 'rgba(248,250,252,0.34)';
    } else {
      ctx.fillStyle = '#F8FAFC';
    }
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
    pointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* pointer capture not supported */
    }
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (!pointerRef.current.active || pointerIdRef.current !== e.pointerId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = e.clientX - rect.left;
    pointerRef.current.y = e.clientY - rect.top;
  };

  const endPointer = (e: PointerEvent<HTMLCanvasElement>): void => {
    pointerRef.current.active = false;
    if (pointerIdRef.current === e.pointerId) {
      pointerIdRef.current = null;
    }
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      /* noop */
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
      onLostPointerCapture={endPointer}
      className="block h-[420px] w-full cursor-crosshair touch-none select-none border border-[var(--border-strong)] bg-[#F8FAFC] shadow-[var(--shadow-md)]"
      role="img"
      aria-label="Arena simulasi Boids"
      aria-describedby="boids-help"
    />
  );
}
