import { useEffect, useRef } from 'react';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import {
  bobPositions,
  createPendulum,
  mechanicalEnergy,
  stepPendulumRK4,
} from './rk4Physics';
import type { PendulumParams, PendulumState } from './rk4Physics';

interface Props {
  params: PendulumParams;
  dual: boolean;
  paused: boolean;
  resetSignal: number;
  clearTrailSignal: number;
  onTelemetry: (sec: number, energy: number, diffDeg: number) => void;
  reducedMotion: boolean;
}

export function PendulumCanvas({
  params,
  dual,
  paused,
  resetSignal,
  clearTrailSignal,
  onTelemetry,
  reducedMotion,
}: Props) {
  const { canvasRef, metrics, getContext, clear } = useCanvas();
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const p1Ref = useRef<PendulumState>(createPendulum(params.theta1Deg, params.theta2Deg));
  const p2Ref = useRef<PendulumState>(createPendulum(params.theta1Deg + 0.01, params.theta2Deg));
  const elapsedRef = useRef<number>(0);
  const hudTimerRef = useRef<number>(0);
  const paramsRef = useRef<PendulumParams>(params);
  const dualRef = useRef<boolean>(dual);

  useEffect(() => { paramsRef.current = params; }, [params]);
  useEffect(() => { dualRef.current = dual; }, [dual]);
  useEffect(() => { reducedMotionRef.current = reducedMotion; }, [reducedMotion]);

  useEffect(() => {
    p1Ref.current = createPendulum(paramsRef.current.theta1Deg, paramsRef.current.theta2Deg);
    p2Ref.current = createPendulum(paramsRef.current.theta1Deg + 0.01, paramsRef.current.theta2Deg);
    elapsedRef.current = 0;
  }, [resetSignal]);

  useEffect(() => {
    p1Ref.current.trail = [];
    p2Ref.current.trail = [];
  }, [clearTrailSignal]);

  const drawTrail = (ctx: CanvasRenderingContext2D, trail: readonly { x: number; y: number }[], rgb: string, ox: number, oy: number): void => {
    if (trail.length < 2) return;
    const len = trail.length;
    ctx.lineWidth = 2.2;
    for (let i = 1; i < len; i += 2) {
      const a = trail[i - 1]!;
      const b = trail[i]!;
      const alpha = (i / len) * 0.85;
      ctx.strokeStyle = `rgba(${rgb},${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(ox + a.x, oy + a.y);
      ctx.lineTo(ox + b.x, oy + b.y);
      ctx.stroke();
    }
  };

  const drawArm = (ctx: CanvasRenderingContext2D, s: PendulumState, p: PendulumParams, scale: number, ox: number, oy: number, color: string): void => {
    const pos = bobPositions(s, p, scale);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + pos.x1, oy + pos.y1);
    ctx.lineTo(ox + pos.x2, oy + pos.y2);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(ox + pos.x1, oy + pos.y1, 5 + p.m1 * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ox + pos.x2, oy + pos.y2, 5 + p.m2 * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };

  useGameLoop((dt) => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    const w = metrics.width;
    const h = metrics.height;
    const ox = w / 2;
    const oy = h * 0.36;
    const p = paramsRef.current;
    const scale = (Math.min(w, h) * 0.42) / Math.max(1, p.l1 + p.l2);

    if (!paused) {
      stepPendulumRK4(p1Ref.current, p, dt, scale);
      if (dualRef.current) {
        stepPendulumRK4(p2Ref.current, p, dt, scale);
      }
      elapsedRef.current += dt;
      hudTimerRef.current += dt;
      if (hudTimerRef.current >= 0.12) {
        hudTimerRef.current = 0;
        const e = mechanicalEnergy(p1Ref.current, p);
        const diff = Math.abs(((p1Ref.current.t2 - p2Ref.current.t2) * 180) / Math.PI);
        onTelemetry(elapsedRef.current, e, diff);
      }
    }

    clear('#070B14');
    ctx.strokeStyle = 'rgba(148,163,184,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox, h); ctx.stroke();

    if (!reducedMotionRef.current) {
      if (dualRef.current) {
        drawTrail(ctx, p2Ref.current.trail, '251,146,60', ox, oy);
      }
      drawTrail(ctx, p1Ref.current.trail, '56,189,248', ox, oy);
    }

    if (dualRef.current) {
      drawArm(ctx, p2Ref.current, p, scale, ox, oy, '#FB923C');
    }
    drawArm(ctx, p1Ref.current, p, scale, ox, oy, '#38BDF8');

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ox, oy, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  return (
    <canvas
      ref={canvasRef}
      className="block h-[420px] w-full border border-[var(--border)] bg-[#070B14] shadow-[var(--shadow-sm)]"
      aria-label="Simulasi pendulum ganda RK4"
    />
  );
}
