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
}

const COUNTDOWN = 1.0;

export function AimCanvas({ mode, onHud, onEnd }: Props) {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const { canvasRef, metrics, getContext, clear } = useCanvas();

  const targetsRef = useRef<Target[]>([]);
  const poolRef = useRef<ParticlePool | null>(null);
  const floatRef = useRef<FloatingTextPool | null>(null);
  const statsRef = useRef<AimStats>({ hits: 0, shots: 0, reactionSum: 0, elapsedSec: 0 });
  const streakRef = useRef<number>(0);
  const clockRef = useRef<number>(0);
  const startedRef = useRef<boolean>(false);
  const doneRef = useRef<boolean>(false);
  const lastHudRef = useRef<string>('');
  const onEndRef = useRef(onEnd);
  const onHudRef = useRef(onHud);

  useEffect(() => {
    onEndRef.current = onEnd;
    onHudRef.current = onHud;
  }, [onEnd, onHud]);

  useEffect(() => {
    poolRef.current = new ParticlePool();
    floatRef.current = new FloatingTextPool();
    targetsRef.current = [];
    statsRef.current = { hits: 0, shots: 0, reactionSum: 0, elapsedSec: 0 };
    streakRef.current = 0;
    clockRef.current = 0;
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
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const st = statsRef.current;
    st.shots += 1;
    const i = hitTest(targetsRef.current, x, y);
    if (i < 0) {
      streakRef.current = 0;
      sound.error();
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
      className="block h-[60vh] min-h-[320px] w-full cursor-crosshair touch-none select-none border-2 border-[var(--border)] shadow-[4px_4px_0px_var(--shadow)]"
      aria-label="Arena bidik"
    />
  );
}
