import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { HitStop, ScreenShake } from '../../engine/juice';
import { ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { createBrickGame, stepBrickGame } from './engine';
import type { BrickGameState } from './engine';
import { drawScene } from './render';
import { TOTAL_STAGES } from './stages';

const SLUG = 'brick-breaker-overdrive';

export default function BrickBreakerOverdrive() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const { canvasRef, metrics, getContext, clear } = useCanvas({ touchNone: true });

  const [phase, setPhase] = useState<'menu' | 'playing' | 'gameover'>('menu');
  const [hud, setHud] = useState({ score: 0, stage: 1, lives: 3 });
  const [bestScore, setBestScore] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);

  const stateRef = useRef<BrickGameState | null>(null);
  const poolRef = useRef<ParticlePool>(new ParticlePool());
  const shakeRef = useRef<ScreenShake>(new ScreenShake());
  const hitStopRef = useRef<HitStop>(new HitStop());
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const draggingRef = useRef<number | null>(null);
  const hudKeyRef = useRef<string>('');

  const startGame = useCallback(() => {
    const w = metrics.width > 0 ? metrics.width : 520;
    const h = metrics.height > 0 ? metrics.height : 460;
    stateRef.current = createBrickGame(w, h, 1);
    draggingRef.current = null;
    poolRef.current.clear();
    shakeRef.current.reset();
    hitStopRef.current.reset();
    hudKeyRef.current = '';
    setHud({ score: 0, stage: 1, lives: 3 });
    setIsNewBest(false);
    setPhase('playing');
    sound.click();
  }, [metrics.height, metrics.width, sound]);

  useEffect(() => {
    if (!reducedMotion) return;
    poolRef.current.clear();
    shakeRef.current.reset();
    hitStopRef.current.reset();
  }, [reducedMotion]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
    };
    const onUp = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    const onBlur = (): void => {
      keysRef.current.left = false;
      keysRef.current.right = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const movePaddleTo = (e: PointerEvent<HTMLCanvasElement>): void => {
    const st = stateRef.current;
    if (!st || phase !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    st.paddleX = Math.max(0, Math.min(st.width - st.paddleW, px - st.paddleW / 2));
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (phase !== 'playing') return;
    draggingRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Capture can fail when the pointer is already gone.
    }
    movePaddleTo(e);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (phase !== 'playing') return;
    const active = draggingRef.current;
    if (active !== null) {
      if (active !== e.pointerId) return;
    } else if (e.pointerType !== 'mouse') {
      return;
    }
    movePaddleTo(e);
  };

  const releaseDrag = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (draggingRef.current !== e.pointerId) return;
    draggingRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Capture may already be released by the browser.
      }
    }
  };

  useGameLoop((dt) => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    const w = metrics.width;
    const h = metrics.height;
    const st = stateRef.current;

    if (st && phase === 'playing') {
      if (st.width !== w || st.height !== h) {
        st.width = w;
        st.height = h;
      }
      const moveSpeed = 420;
      if (keysRef.current.left) st.paddleX = Math.max(0, st.paddleX - moveSpeed * dt);
      if (keysRef.current.right) st.paddleX = Math.min(w - st.paddleW, st.paddleX + moveSpeed * dt);

      const frozen = !reducedMotion && hitStopRef.current.consume(dt);
      if (!frozen) {
        const events = stepBrickGame(st, dt);
        for (const hit of events.hits) {
          if (!reducedMotion) {
            poolRef.current.sparkImpact(hit.x, hit.y, hit.color, hit.bomb ? 18 : 7);
          }
          if (hit.bomb) {
            hitStopRef.current.trigger(0.035);
            shakeRef.current.trigger(6, 0.16, 0, 0, reducedMotion);
            sound.explosion();
          } else {
            sound.combo(Math.min(10, st.combo), 320);
          }
        }
        if (events.caught.length > 0) sound.success();
        if (events.lostLife && !events.gameOver) sound.error();
        if (events.stageClear) sound.milestone();
        if (events.gameOver) {
          const better = updateBestScore(SLUG, st.score);
          setIsNewBest(better);
          setBestScore(readBestScore(SLUG)?.value ?? st.score);
          setPhase('gameover');
          draggingRef.current = null;
          sound.error();
        }
        const key = `${st.score}|${st.stage}|${st.lives}`;
        if (key !== hudKeyRef.current) {
          hudKeyRef.current = key;
          setHud({ score: st.score, stage: st.stage, lives: st.lives });
        }
      }
    }

    const shake = shakeRef.current.update(dt, reducedMotion);
    clear('#0B1120');
    ctx.save();
    ctx.translate(shake.x, shake.y);
    drawScene(ctx, st, reducedMotion);
    if (!reducedMotion) {
      poolRef.current.update(dt);
      poolRef.current.render(ctx);
    }
    ctx.restore();
  });

  return (
    <div className="mx-auto max-w-2xl space-y-3 p-4">
      <div
        className="grid grid-cols-4 gap-2 font-mono tabular-nums"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-[var(--ink)]">
          <div className="text-[10px] uppercase text-[var(--muted)]">Skor</div>
          <div className="text-lg font-bold">{hud.score}</div>
        </div>
        <div className="border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-[var(--ink)]">
          <div className="text-[10px] uppercase text-[var(--muted)]">Stage</div>
          <div className="text-lg font-bold">{hud.stage > TOTAL_STAGES ? `∞${hud.stage}` : `${hud.stage}/${TOTAL_STAGES}`}</div>
        </div>
        <div className="border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-[var(--ink)]">
          <div className="text-[10px] uppercase text-[var(--muted)]">Nyawa</div>
          <div className="text-lg font-bold text-[var(--status-danger)]">{hud.lives}</div>
        </div>
        <div className="border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-[var(--ink)]">
          <div className="flex items-center gap-1 text-[10px] uppercase text-[var(--muted)]"><TrophyIcon className="h-3 w-3" /> Best</div>
          <div className="text-lg font-bold">{bestScore}</div>
        </div>
      </div>

      <div className="relative h-[460px] w-full overflow-hidden border border-[var(--border)] bg-[#0B1120] shadow-[var(--shadow-md)]">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={releaseDrag}
          onPointerCancel={releaseDrag}
          onLostPointerCapture={releaseDrag}
          className="block h-full w-full cursor-none touch-none select-none"
          aria-label="Arena Brick Breaker"
        />
        {phase !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#0B1120]/80 p-6 text-center text-white">
            <h2 className="font-display text-3xl font-extrabold">
              {phase === 'menu' ? 'Brick Breaker Overdrive' : 'Game Over'}
            </h2>
            {phase === 'gameover' && (
              <p className="font-mono text-lg tabular-nums">
                Skor: <strong>{hud.score}</strong>
                {isNewBest ? <span className="ml-2 bg-[#FACC15] px-2 py-0.5 text-xs font-extrabold text-[#0F172A]">REKOR BARU</span> : null}
              </p>
            )}
            <button
              type="button"
              onClick={startGame}
              className="flex min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation items-center gap-2 border border-white bg-[#2563EB] px-6 py-3 font-bold text-white shadow-[var(--shadow-md)] transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#1D4ED8]"
            >
              <ResetIcon className="h-4 w-4" />
              {phase === 'menu' ? 'Mulai Stage 1' : 'Main Lagi'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
