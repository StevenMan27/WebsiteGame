import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { damp } from '../../engine/juice';
import { FloatingTextPool, ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { BLOCK_HEIGHT, blockColor, createStacker, dropBlock, stepStacker } from './engine';
import type { StackerState } from './engine';

const SLUG = 'pendulum-stacker';
const FLOOR_MARGIN = 48;

export default function PendulumStacker() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const { canvasRef, metrics, getContext, clear } = useCanvas({ touchNone: true });

  const [phase, setPhase] = useState<'menu' | 'playing' | 'gameover'>('menu');
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);

  const stateRef = useRef<StackerState | null>(null);
  const poolRef = useRef<ParticlePool>(new ParticlePool());
  const floatRef = useRef<FloatingTextPool>(new FloatingTextPool());

  const startGame = useCallback(() => {
    const w = metrics.width > 0 ? metrics.width : 360;
    stateRef.current = createStacker(w);
    poolRef.current.clear();
    floatRef.current.clear();
    setScore(0);
    setStreak(0);
    setIsNewBest(false);
    setPhase('playing');
    sound.click();
  }, [metrics.width, sound]);

  const handleDrop = useCallback(() => {
    const st = stateRef.current;
    if (!st || st.phase !== 'playing') return;
    const w = metrics.width > 0 ? metrics.width : 360;
    const h = metrics.height > 0 ? metrics.height : 460;
    const res = dropBlock(st, w, performance.now());
    const screenY = h - FLOOR_MARGIN - (res.dropY - st.camY) - BLOCK_HEIGHT / 2;

    if (!res.hit && stateRef.current?.phase === 'gameover') {
      const better = updateBestScore(SLUG, st.score);
      setIsNewBest(better);
      setBestScore(readBestScore(SLUG)?.value ?? st.score);
      setPhase('gameover');
      sound.error();
      return;
    }
    if (!res.hit) return;

    setScore(st.score);
    setStreak(st.streak);
    if (res.perfect) {
      sound.combo(st.streak, 392);
      if (!reducedMotion) {
        poolRef.current.rippleRing(res.dropX, screenY, '#FBBF24', 60);
        poolRef.current.sparkImpact(res.dropX, screenY, '#FACC15', 14);
        floatRef.current.spawn(res.widened ? 'PERFECT! +10px' : 'PERFECT!', res.dropX, screenY - 18, '#FACC15', 16);
      }
    } else {
      sound.tone({ frequency: 310, durationSec: 0.05, volume: 0.04, type: 'triangle' });
    }
  }, [metrics.height, metrics.width, reducedMotion, sound]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.code !== 'Space') return;
      e.preventDefault();
      if (phase === 'playing') handleDrop();
      else startGame();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleDrop, phase, startGame]);

  useGameLoop((dt) => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    const w = metrics.width;
    const h = metrics.height;
    const st = stateRef.current;

    clear('#0B1120');
    ctx.strokeStyle = 'rgba(148,163,184,0.1)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 40) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += 40) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }

    if (st) {
      stepStacker(st, dt, w);
      st.camY = reducedMotion ? st.targetCamY : damp(st.camY, st.targetCamY, 8, dt);

      const toScreenY = (worldY: number): number => h - FLOOR_MARGIN - (worldY - st.camY) - BLOCK_HEIGHT;

      for (const b of st.blocks) {
        const sy = toScreenY(b.y);
        if (sy > h + 40 || sy < -60) continue;
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, sy, b.w, BLOCK_HEIGHT);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x, sy, b.w, BLOCK_HEIGHT);
        if (b.flash > 0) {
          ctx.fillStyle = `rgba(255,255,255,${(b.flash * 0.65).toFixed(2)})`;
          ctx.fillRect(b.x, sy, b.w, BLOCK_HEIGHT);
        }
      }

      if (st.phase === 'playing') {
        const sy = toScreenY(st.blocks.length * BLOCK_HEIGHT);
        ctx.fillStyle = blockColor(st.score + 1);
        ctx.fillRect(st.movingX, sy, st.movingW, BLOCK_HEIGHT);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.strokeRect(st.movingX, sy, st.movingW, BLOCK_HEIGHT);
      }

      for (const f of st.falling) {
        const sy = toScreenY(f.y);
        ctx.save();
        ctx.translate(f.x + f.w / 2, sy + BLOCK_HEIGHT / 2);
        ctx.rotate(f.rot);
        ctx.fillStyle = f.color;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(-f.w / 2, -BLOCK_HEIGHT / 2, f.w, BLOCK_HEIGHT);
        ctx.restore();
      }
    }

    poolRef.current.update(dt);
    floatRef.current.update(dt);
    poolRef.current.render(ctx);
    floatRef.current.render(ctx);
  });

  return (
    <div className="mx-auto max-w-md space-y-3 p-4">
      <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
        <div className="border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]">
          <div className="text-[10px] uppercase text-[var(--muted)]">Tinggi</div>
          <div className="text-xl font-bold">{score}</div>
        </div>
        <div className="border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]">
          <div className="text-[10px] uppercase text-[var(--muted)]">Streak</div>
          <div className="text-xl font-bold text-[#D97706]">{streak}</div>
        </div>
        <div className="border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]">
          <div className="flex items-center gap-1 text-[10px] uppercase text-[var(--muted)]"><TrophyIcon className="h-3 w-3" /> Terbaik</div>
          <div className="text-xl font-bold">{bestScore}</div>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {phase === 'playing'
          ? `Tinggi ${score}. Streak ${streak}.`
          : phase === 'gameover'
            ? `Menara runtuh. Tinggi akhir ${score}.`
            : 'Pendulum Stacker siap dimainkan.'}
      </p>

      <div className="relative h-[460px] w-full overflow-hidden border border-[var(--border)] bg-[#0B1120] shadow-[var(--shadow-md)]">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            if (phase === 'playing') handleDrop();
          }}
          onPointerUp={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          }}
          onPointerCancel={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          }}
          className="block h-full w-full cursor-pointer touch-none select-none"
          aria-label="Arena tumpuk balok. Ketuk untuk menjatuhkan balok."
        />
        {phase !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#0B1120]/75 p-6 text-center text-white">
            <h2 className="font-display text-3xl font-extrabold">
              {phase === 'menu' ? 'Pendulum Stacker' : 'Menara Runtuh!'}
            </h2>
            {phase === 'gameover' && (
              <p className="font-mono text-lg tabular-nums">
                Tinggi: <strong>{score}</strong>
                {isNewBest ? <span className="ml-2 bg-[#FACC15] px-2 py-0.5 text-xs font-extrabold text-[#0F172A]">REKOR BARU</span> : null}
              </p>
            )}
            <button
              type="button"
              onClick={startGame}
              className="flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-2 border border-white bg-[#2563EB] px-6 py-3 font-bold text-white shadow-[var(--shadow-sm)] transition-[transform,filter] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.98] [@media(hover:hover)_and_(pointer:fine)]:hover:brightness-110"
            >
              <ResetIcon className="h-4 w-4" />
              {phase === 'menu' ? 'Mulai' : 'Main Lagi'}
            </button>
          </div>
        )}
      </div>
      <p className="text-center text-xs text-[var(--muted)]">Ketuk layar atau tekan Spasi untuk menjatuhkan balok.</p>
    </div>
  );
}
