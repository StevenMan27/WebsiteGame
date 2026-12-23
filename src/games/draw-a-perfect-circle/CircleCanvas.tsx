import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent, KeyboardEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { CircleStroke, accuracyToColor } from './engine';
import type { CircleEvaluation } from './engine';
import { useCircleAudio } from './useCircleAudio';

interface Props {
  onLiveScore: (score: number, drawing: boolean) => void;
  onResult: (evaluation: CircleEvaluation) => void;
  bestScore: number;
}

const KB_SPEED_RAD = Math.PI * 2 * 0.85;
const KB_OVERSHOOT = 0.02;

export function CircleCanvas({ onLiveScore, onResult, bestScore }: Props) {
  const { reducedMotion, soundMuted } = useAppContext();
  const { canvasRef, metrics, getContext, clear } = useCanvas({ touchNone: true });
  const audio = useCircleAudio(soundMuted);
  const strokeRef = useRef<CircleStroke>(new CircleStroke());
  const poolRef = useRef<ParticlePool>(new ParticlePool());
  const drawingRef = useRef<boolean>(false);
  const lastResultRef = useRef<CircleEvaluation | null>(null);
  const lastLiveRef = useRef<number>(0);
  const kbRef = useRef<{ active: boolean; angle: number }>({ active: false, angle: 0 });
  const bestRef = useRef<number>(bestScore);
  const [hidden, setHidden] = useState<boolean>(
    () => typeof document !== 'undefined' && document.hidden,
  );

  useEffect(() => {
    bestRef.current = bestScore;
  }, [bestScore]);

  useEffect(() => {
    const onVisibility = (): void => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    return () => {
      poolRef.current.clear();
    };
  }, []);

  const getCenter = useCallback(
    () => ({ cx: metrics.width / 2, cy: metrics.height / 2 }),
    [metrics.height, metrics.width],
  );

  const emitLive = useCallback(
    (score: number, drawing: boolean, force = false) => {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (!force && now - lastLiveRef.current < 40) return;
      lastLiveRef.current = now;
      onLiveScore(score, drawing);
    },
    [onLiveScore],
  );

  const finishStroke = useCallback(() => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    kbRef.current.active = false;
    audio.stop();
    const evaluation = strokeRef.current.evaluate();
    lastResultRef.current = evaluation;
    const { cx, cy } = getCenter();
    if (evaluation.valid && evaluation.score > bestRef.current && !reducedMotion) {
      poolRef.current.confettiBurst(cx, cy, 42);
    }
    onResult(evaluation);
  }, [audio, getCenter, onResult, reducedMotion]);

  const resetStroke = useCallback(() => {
    drawingRef.current = false;
    kbRef.current.active = false;
    audio.stop();
    strokeRef.current.reset();
    lastResultRef.current = null;
    poolRef.current.clear();
    onLiveScore(0, false);
  }, [audio, onLiveScore]);

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const { cx, cy } = getCenter();
    kbRef.current.active = false;
    strokeRef.current.reset();
    strokeRef.current.addPoint(x, y, cx, cy);
    lastResultRef.current = null;
    drawingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture error.
    }
    audio.start();
    emitLive(100, true, true);
  };

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (!drawingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const { cx, cy } = getCenter();
    const pt = strokeRef.current.addPoint(x, y, cx, cy);
    if (!pt) return;
    const live = strokeRef.current.getLiveScore();
    emitLive(live, true);
    audio.setTone(live);
    if (live > 95 && !reducedMotion && Math.random() < 0.35) {
      poolRef.current.sparkImpact(x, y, '#4ADE80', 2);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLCanvasElement>): void => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (drawingRef.current) {
      finishStroke();
      return;
    }
    const { cx, cy } = getCenter();
    if (metrics.width === 0 || metrics.height === 0) return;
    strokeRef.current.reset();
    lastResultRef.current = null;
    kbRef.current = { active: true, angle: 0 };
    drawingRef.current = true;
    strokeRef.current.addPoint(cx + 1, cy, cx, cy);
    audio.start();
    emitLive(100, true, true);
  };

  useGameLoop(
    (dt) => {
      const ctx = getContext();
      if (!ctx || metrics.width === 0) return;
      const { cx, cy } = getCenter();

      if (kbRef.current.active && drawingRef.current) {
        const kb = kbRef.current;
        const prevAngle = kb.angle;
        kb.angle += dt * KB_SPEED_RAD;
        const radius = Math.max(60, Math.min(metrics.width, metrics.height) * 0.28);
        if (kb.angle > prevAngle) {
          strokeRef.current.addPoint(
            cx + Math.cos(prevAngle) * radius,
            cy + Math.sin(prevAngle) * radius,
            cx,
            cy,
          );
          const live = strokeRef.current.getLiveScore();
          emitLive(live, true);
          audio.setTone(live);
        }
        if (kb.angle >= Math.PI * 2 + KB_OVERSHOOT) {
          strokeRef.current.addPoint(
            cx + Math.cos(kb.angle) * radius,
            cy + Math.sin(kb.angle) * radius,
            cx,
            cy,
          );
          finishStroke();
        }
      }

      clear('#070B14');

      // Subtle polar grid
      ctx.strokeStyle = 'rgba(148,163,184,0.08)';
      ctx.lineWidth = 1;
      [90, 160, 230].forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Reference ring for completed stroke
      const done = lastResultRef.current;
      if (done && done.valid && done.avgRadius > 10) {
        ctx.save();
        ctx.setLineDash([7, 7]);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, done.avgRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Center glowing anchor dot
      const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24);
      glow.addColorStop(0, 'rgba(250,204,21,0.9)');
      glow.addColorStop(1, 'rgba(250,204,21,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();

      // Drawn stroke segments colored by error
      const pts = strokeRef.current.points;
      if (pts.length > 1) {
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        for (let i = 1; i < pts.length; i += 1) {
          const a = pts[i - 1];
          const b = pts[i];
          if (!a || !b) continue;
          ctx.strokeStyle = accuracyToColor(b.errorRatio);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      poolRef.current.update(dt);
      poolRef.current.render(ctx);
    },
    { paused: hidden },
  );

  return (
    <canvas
      ref={canvasRef}
      tabIndex={0}
      role="application"
      aria-label="Kanvas lingkaran sempurna. Tekan Enter atau Spasi untuk menggambar lingkaran otomatis dengan keyboard, tekan lagi untuk menyelesaikan."
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishStroke}
      onPointerCancel={resetStroke}
      onLostPointerCapture={() => {
        if (drawingRef.current && !kbRef.current.active) finishStroke();
      }}
      onKeyDown={onKeyDown}
      className="block h-full w-full cursor-crosshair touch-none select-none outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#FACC15]"
    />
  );
}
