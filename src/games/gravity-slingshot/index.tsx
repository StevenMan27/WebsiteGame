import { useCallback, useMemo, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, StarIcon, TrophyIcon } from '../../app/components/Icons';
import { ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { SLINGSHOT_LEVELS, WORLD_H, WORLD_W } from './levels';
import LevelPills from './LevelPills';
import { predictTrajectory, starsForAttempts, stepProbe } from './physics';
import type { ProbeState } from './physics';

const SLUG = 'gravity-slingshot';
const LAUNCH_POWER = 3.2;
const MAX_PULL = 135;

function validateStars(raw: unknown): Record<string, number> | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (/^\d+$/.test(k) && typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 3) {
      out[k] = v;
    }
  }
  return out;
}

export default function GravitySlingshot() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const { canvasRef, metrics, getContext, clear } = useCanvas({ touchNone: true });
  const [starsMap, setStarsMap] = useStorageState<Record<string, number>>('gsling_stars', {}, validateStars);

  const [levelIdx, setLevelIdx] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [phase, setPhase] = useState<'aim' | 'flying' | 'win'>('aim');
  const [statusMsg, setStatusMsg] = useState<string>('Tarik mundur dari wahana untuk meluncur.');

  const level = SLINGSHOT_LEVELS[levelIdx] ?? SLINGSHOT_LEVELS[0]!;
  const totalStars = useMemo(() => Object.values(starsMap).reduce((a, b) => a + b, 0), [starsMap]);

  const probeRef = useRef<ProbeState | null>(null);
  const prevTrailRef = useRef<{ x: number; y: number }[]>([]);
  const dragRef = useRef<{ active: boolean; vx: number; vy: number }>({ active: false, vx: 0, vy: 0 });
  const poolRef = useRef<ParticlePool>(new ParticlePool());
  const spinRef = useRef<number>(0);

  const toWorld = useCallback((clientX: number, clientY: number, el: HTMLCanvasElement) => {
    const rect = el.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * WORLD_W,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * WORLD_H,
    };
  }, []);

  const selectLevel = useCallback((idx: number) => {
    setLevelIdx(idx);
    setAttempts(0);
    setPhase('aim');
    setStatusMsg('Tarik mundur dari wahana untuk meluncur.');
    probeRef.current = null;
    prevTrailRef.current = [];
    dragRef.current = { active: false, vx: 0, vy: 0 };
    poolRef.current.clear();
    sound.click();
  }, [sound]);

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (phase !== 'aim') return;
    const pt = toWorld(e.clientX, e.clientY, e.currentTarget);
    if (Math.hypot(pt.x - level.start.x, pt.y - level.start.y) > 95) return;
    dragRef.current = { active: true, vx: 0, vy: 0 };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
  };

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (!dragRef.current.active || phase !== 'aim') return;
    const pt = toWorld(e.clientX, e.clientY, e.currentTarget);
    let dx = level.start.x - pt.x;
    let dy = level.start.y - pt.y;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_PULL) {
      dx = (dx / dist) * MAX_PULL;
      dy = (dy / dist) * MAX_PULL;
    }
    dragRef.current.vx = dx * LAUNCH_POWER;
    dragRef.current.vy = dy * LAUNCH_POWER;
  };

  const onPointerUp = (): void => {
    if (!dragRef.current.active || phase !== 'aim') return;
    const { vx, vy } = dragRef.current;
    dragRef.current.active = false;
    if (Math.hypot(vx, vy) < 30) return;
    probeRef.current = { x: level.start.x, y: level.start.y, vx, vy, trail: [{ x: level.start.x, y: level.start.y }] };
    setAttempts((a) => a + 1);
    setPhase('flying');
    setStatusMsg('Wahana meluncur...');
    sound.tone({ frequency: 280, endFrequency: 620, durationSec: 0.16, volume: 0.04, type: 'triangle' });
  };

  useGameLoop((dt) => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    spinRef.current += dt;

    if (phase === 'flying' && probeRef.current) {
      const outcome = stepProbe(probeRef.current, level, dt);
      if (outcome === 'crash' || outcome === 'oob') {
        prevTrailRef.current = [...probeRef.current.trail];
        if (!reducedMotion && outcome === 'crash') {
          poolRef.current.sparkImpact(probeRef.current.x, probeRef.current.y, '#F97316', 18);
        }
        probeRef.current = null;
        setPhase('aim');
        setStatusMsg(outcome === 'crash' ? 'Menabrak planet! Sesuaikan bidikan dari jejak.' : 'Keluar batas! Coba lagi.');
        sound.error();
      } else if (outcome === 'portal') {
        const earned = starsForAttempts(attempts);
        const key = String(level.id);
        const prevBest = starsMap[key] ?? 0;
        const nextMap = earned > prevBest ? { ...starsMap, [key]: earned } : starsMap;
        if (earned > prevBest) {
          setStarsMap(nextMap);
          updateBestScore(SLUG, Object.values(nextMap).reduce((a, b) => a + b, 0));
        }
        if (!reducedMotion) poolRef.current.confettiBurst(level.portal.x, level.portal.y, 28);
        probeRef.current = null;
        setPhase('win');
        setStatusMsg(`Portal tercapai! (${earned} bintang)`);
        sound.milestone();
      }
    }

    const sx = metrics.width / WORLD_W;
    const sy = metrics.height / WORLD_H;
    clear();
    ctx.save();
    ctx.scale(sx, sy);

    // Subtle stars
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 28; i++) {
      ctx.fillRect((i * 197 + 31) % WORLD_W, (i * 131 + 19) % WORLD_H, 2, 2);
    }

    // Previous attempt ghost trail
    if (prevTrailRef.current.length > 1) {
      ctx.strokeStyle = 'rgba(148,163,184,0.32)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      prevTrailRef.current.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
    }

    // Planets & gravity halo
    for (const p of level.planets) {
      const grad = ctx.createRadialGradient(p.x, p.y, p.r, p.x, p.y, p.r * 2.4);
      grad.addColorStop(0, `${p.color}44`);
      grad.addColorStop(1, 'rgba(7,11,20,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Rotating portal
    ctx.save();
    ctx.translate(level.portal.x, level.portal.y);
    ctx.rotate(reducedMotion ? 0 : spinRef.current * 1.4);
    ctx.strokeStyle = '#4ADE80';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, level.portal.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(74,222,128,0.28)';
    ctx.beginPath();
    ctx.arc(0, 0, level.portal.r * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Prediction dots when aiming
    if (phase === 'aim' && dragRef.current.active) {
      const dots = predictTrajectory(level.start.x, level.start.y, dragRef.current.vx, dragRef.current.vy, level, 20);
      dots.forEach((d, idx) => {
        ctx.fillStyle = `rgba(56,189,248,${Math.max(0.18, 1 - idx / 22).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 4 - idx * 0.08, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Live trail & probe
    const probe = probeRef.current;
    if (probe) {
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      probe.trail.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(probe.x, probe.y, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (phase === 'aim') {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(level.start.x, level.start.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(level.start.x, level.start.y, 16, 0, Math.PI * 2);
      ctx.stroke();
    }

    poolRef.current.update(dt);
    poolRef.current.render(ctx);
    ctx.restore();
  });

  return (
    <div className="mx-auto max-w-4xl space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold tabular-nums text-[var(--text-primary)]">
        <span className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5">Level {level.id}/15 - {level.name}</span>
        <span className="flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5">
          <TrophyIcon className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" /> {totalStars}/45
        </span>
        <button
          type="button"
          onClick={() => selectLevel(levelIdx)}
          className="flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 transition-colors duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
        >
          <ResetIcon className="h-3.5 w-3.5" aria-hidden="true" /> Reset
        </button>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[#070B14] shadow-[var(--shadow-md)]" style={{ aspectRatio: `${WORLD_W} / ${WORLD_H}` }}>
        <img
          src="./images/space/universe.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35 mix-blend-screen"
        />
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="relative z-10 block h-full w-full min-h-[44px] touch-manipulation cursor-crosshair touch-none select-none"
          aria-label="Arena gravitasi: tarik mundur dari wahana untuk meluncur"
        />
        {phase === 'win' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#070B14]/75 text-white backdrop-blur-[2px]">
            <h2 className="font-display text-3xl font-extrabold">{statusMsg}</h2>
            <div className="flex gap-1">
              {[1, 2, 3].map((s) => (
                <StarIcon key={s} filled={s <= (starsMap[String(level.id)] ?? 1)} className="h-7 w-7 text-[#FACC15]" />
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => selectLevel(levelIdx)} className="min-h-[44px] min-w-[44px] touch-manipulation rounded-full border border-white/40 px-5 py-2 font-bold cursor-pointer transition-colors duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/10">Ulangi</button>
              <button type="button" onClick={() => selectLevel((levelIdx + 1) % SLINGSHOT_LEVELS.length)} className="min-h-[44px] min-w-[44px] touch-manipulation rounded-full bg-[#2563EB] px-5 py-2 font-bold text-white cursor-pointer transition-colors duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#1D4ED8]">
                {levelIdx + 1 < SLINGSHOT_LEVELS.length ? 'Level Berikutnya' : 'Kembali ke Level 1'}
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="text-center font-mono text-xs text-[var(--text-secondary)]" role="status" aria-live="polite">
        {statusMsg} (Percobaan: {attempts})
      </p>

      <LevelPills
        levelIdx={levelIdx}
        starsMap={starsMap}
        reducedMotion={reducedMotion}
        onSelect={selectLevel}
      />
    </div>
  );
}
