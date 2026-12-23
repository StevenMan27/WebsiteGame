import { useCallback, useEffect, useRef } from 'react';
import type { PointerEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { damp } from '../../engine/juice';
import { FloatingTextPool, ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { PRECISION_COUNT, TIMED_SEC, hitTest, spawnTarget, stepTargets, targetCount } from './logic';
import type { AimMode, AimStats, Target } from './logic';

interface Props {
  mode: AimMode;
  onHud: (hits: number, shots: number, left: number) => void;
  onEnd: (stats: AimStats) => void;
  onFeedback?: (result: 'hit' | 'miss') => void;
}

const COUNTDOWN = 1.0;

export function AimCanvas({ mode, onHud, onEnd, onFeedback }: Props) {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const { canvasRef, metrics, getContext, clear } = useCanvas({ touchNone: true });

  const targetsRef = useRef<Target[]>([]);
  const poolRef = useRef<ParticlePool | null>(null);
  const floatRef = useRef<FloatingTextPool | null>(null);
  const statsRef = useRef<AimStats>({ hits: 0, shots: 0, reactionSum: 0, elapsedSec: 0 });
  const streakRef = useRef<number>(0);
  const clockRef = useRef<number>(0);
  const activePointerRef = useRef<number | null>(null);
  const startedRef = useRef<boolean>(false);
  const doneRef = useRef<boolean>(false);
  const lastHudRef = useRef<string>('');
  const onEndRef = useRef(onEnd);
  const onHudRef = useRef(onHud);
  const onFeedbackRef = useRef(onFeedback);

  useEffect(() => {
    onEndRef.current = onEnd;
    onHudRef.current = onHud;
    onFeedbackRef.current = onFeedback;
  }, [onEnd, onHud, onFeedback]);

  useEffect(() => {
    poolRef.current = new ParticlePool();
    floatRef.current = new FloatingTextPool();
    targetsRef.current = [];
    statsRef.current = { hits: 0, shots: 0, reactionSum: 0, elapsedSec: 0 };
    streakRef.current = 0;
    clockRef.current = 0;
    activePointerRef.current = null;
    startedRef.current = false;
    doneRef.current = false;
    lastHudRef.current = '';
    return () => {
      poolRef.current?.clear();
      floatRef.current?.clear();
    };
  }, [mode]);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onEndRef.current({ ...statsRef.current });
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (!startedRef.current || doneRef.current) return;
    activePointerRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Capture can fail when the pointer is already gone.
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const st = statsRef.current;
    st.shots += 1;
    const i = hitTest(targetsRef.current, x, y);
    if (i < 0) {
      streakRef.current = 0;
      sound.error();
      poolRef.current?.sparkImpact(x, y, '#B91C1C', 6);
      floatRef.current?.spawn('Meleset', x, Math.max(16, y - 12), '#B91C1C', 14);
      onFeedbackRef.current?.('miss');
      return;
    }
    const t = targetsRef.current[i];
    if (!t) return;
    st.hits += 1;
    st.reactionSum += (clockRef.current - t.born) * 1000;
    streakRef.current += 1;
    sound.combo(streakRef.current);
    poolRef.current?.sparkImpact(t.x, t.y, '#DC2626', 14);
    poolRef.current?.rippleRing(t.x, t.y, '#2563EB', t.r * 1.8);
    floatRef.current?.spawn('+1', t.x, t.y - t.r, '#0F172A', 16);
    onFeedbackRef.current?.('hit');
    const rest = targetsRef.current.filter((_, k) => k !== i);
    const done = mode === 'precision' && st.hits >= PRECISION_COUNT;
    if (done) {
      targetsRef.current = rest;
      st.elapsedSec = clockRef.current - COUNTDOWN;
      finish();
      return;
    }
    rest.push(spawnTarget(mode, rest, metrics.width, metrics.height, clockRef.current));
    targetsRef.current = rest;
  };

  const resetPointer = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (activePointerRef.current !== null && activePointerRef.current !== e.pointerId) return;
    activePointerRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Capture may already be released by the browser.
      }
    }
    streakRef.current = 0;
  };

  useGameLoop((dt) => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    clockRef.current += dt;
    const now = clockRef.current;
    const st = statsRef.current;

    if (!startedRef.current && now >= COUNTDOWN) {
      startedRef.current = true;
      const list: Target[] = [];
      for (let i = 0; i < targetCount(mode); i++) {
        list.push(spawnTarget(mode, list, metrics.width, metrics.height, now));
      }
      targetsRef.current = list;
    }
    if (startedRef.current && !doneRef.current) {
      stepTargets(targetsRef.current, dt, metrics.width, metrics.height);
      st.elapsedSec = now - COUNTDOWN;
      if (mode !== 'precision' && st.elapsedSec >= TIMED_SEC) {
        st.elapsedSec = TIMED_SEC;
        finish();
      }
    }
    const left = mode === 'precision' ? PRECISION_COUNT - st.hits : Math.max(0, Math.ceil(TIMED_SEC - st.elapsedSec));
    const key = `${st.hits}|${st.shots}|${left}`;
    if (key !== lastHudRef.current) {
      lastHudRef.current = key;
      onHudRef.current(st.hits, st.shots, left);
    }

    poolRef.current?.update(dt);
    floatRef.current?.update(dt);
    clear('#F8FAFC');
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < metrics.width; gx += 40) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, metrics.height); ctx.stroke();
    }
    for (let gy = 0; gy < metrics.height; gy += 40) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(metrics.width, gy); ctx.stroke();
    }
    for (const t of targetsRef.current) {
      t.scale = reducedMotion ? 1 : damp(t.scale, 1, 22, dt);
      const r = t.r * t.scale;
      const rings: readonly [number, string][] = [[1, '#FFFFFF'], [0.72, '#DC2626'], [0.44, '#FFFFFF'], [0.2, '#DC2626']];
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#0F172A';
      for (const [k, fill] of rings) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(t.x, t.y, r * k, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    poolRef.current?.render(ctx);
    floatRef.current?.render(ctx);
    if (!startedRef.current) {
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 28px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Bersiap...', metrics.width / 2, metrics.height / 2);
    }
  });

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={onPointerDown}
      onPointerUp={resetPointer}
      onPointerCancel={resetPointer}
      onLostPointerCapture={resetPointer}
      className="block h-[60vh] min-h-[320px] w-full min-w-[44px] cursor-crosshair touch-none select-none border border-[var(--border)] shadow-[var(--shadow-sm)]"
      aria-label="Arena bidik: ketuk atau klik target secepat mungkin"
      role="img"
    />
  );
}
