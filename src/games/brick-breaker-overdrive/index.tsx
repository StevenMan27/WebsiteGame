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
import { brickRect, createBrickGame, stepBrickGame } from './engine';
import type { BrickGameState, PowerUpKind } from './engine';
import { TOTAL_STAGES } from './stages';

const SLUG = 'brick-breaker-overdrive';
const PU_BADGE: Record<PowerUpKind, { label: string; color: string }> = {
  multi: { label: 'x3', color: '#38BDF8' },
  wide: { label: 'W+', color: '#4ADE80' },
  slow: { label: 'SL', color: '#FACC15' },
  life: { label: '+1', color: '#F472B6' },
};

export default function BrickBreakerOverdrive() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const { canvasRef, metrics, getContext, clear } = useCanvas();

  const [phase, setPhase] = useState<'menu' | 'playing' | 'gameover'>('menu');
  const [hud, setHud] = useState({ score: 0, stage: 1, lives: 3 });
  const [bestScore, setBestScore] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);

  const stateRef = useRef<BrickGameState | null>(null);
  const poolRef = useRef<ParticlePool>(new ParticlePool());
  const shakeRef = useRef<ScreenShake>(new ScreenShake());
  const hitStopRef = useRef<HitStop>(new HitStop());
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const hudKeyRef = useRef<string>('');

  const startGame = useCallback(() => {
    const w = metrics.width > 0 ? metrics.width : 520;
    const h = metrics.height > 0 ? metrics.height : 460;
    stateRef.current = createBrickGame(w, h, 1);
    poolRef.current.clear();
    hudKeyRef.current = '';
    setHud({ score: 0, stage: 1, lives: 3 });
    setIsNewBest(false);
    setPhase('playing');
    sound.click();
  }, [metrics.height, metrics.width, sound]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
    };
    const onUp = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  const movePaddleTo = (e: PointerEvent<HTMLCanvasElement>): void => {
    const st = stateRef.current;
    if (!st || phase !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    st.paddleX = Math.max(0, Math.min(st.width - st.paddleW, px - st.paddleW / 2));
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
            shakeRef.current.trigger(6, 0.16);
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
          sound.error();
        }
        const key = `${st.score}|${st.stage}|${st.lives}`;
        if (key !== hudKeyRef.current) {
          hudKeyRef.current = key;
          setHud({ score: st.score, stage: st.stage, lives: st.lives });
        }
      }
    }

    const shake = reducedMotion ? { x: 0, y: 0 } : shakeRef.current.update(dt);
    clear('#0B1120');
    ctx.save();
    ctx.translate(shake.x, shake.y);

    if (st) {
      for (const b of st.bricks) {
        const r = brickRect(st, b);
        ctx.fillStyle = b.color;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeStyle = b.kind === 'bomb' ? '#FEF08A' : '#0F172A';
        ctx.lineWidth = b.kind === 'steel' ? 2.5 : 1.5;
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        if (b.kind === 'steel' && b.hp > 0) {
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(String(b.hp), r.x + r.w / 2, r.y + r.h / 2 + 3.5);
        } else if (b.kind === 'bomb') {
          ctx.fillStyle = '#FEF08A';
          ctx.font = '800 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('!', r.x + r.w / 2, r.y + r.h / 2 + 3.5);
        }
      }

      for (const p of st.powerUps) {
        const badge = PU_BADGE[p.kind];
        ctx.fillStyle = badge.color;
        ctx.fillRect(p.x - 14, p.y - 9, 28, 18);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x - 14, p.y - 9, 28, 18);
        ctx.fillStyle = '#0F172A';
        ctx.font = '800 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(badge.label, p.x, p.y + 3.5);
      }

      // Paddle
      ctx.fillStyle = st.wideTimer > 0 ? '#4ADE80' : '#2563EB';
      ctx.fillRect(st.paddleX, st.height - 28, st.paddleW, st.paddleH);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(st.paddleX, st.height - 28, st.paddleW, st.paddleH);

      // Ball trails & balls
      for (const ball of st.balls) {
        ball.trail.forEach((pt, idx) => {
          const alpha = (idx + 1) / (ball.trail.length + 2) * 0.45;
          ctx.fillStyle = `rgba(56,189,248,${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, ball.r * 0.72, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    poolRef.current.update(dt);
    poolRef.current.render(ctx);
    ctx.restore();
  });

  return (
    <div className="mx-auto max-w-2xl space-y-3 p-4">
      <div className="grid grid-cols-4 gap-2 font-mono tabular-nums">
        <div className="border-2 border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-[var(--ink)]">
          <div className="text-[10px] uppercase text-[var(--muted)]">Skor</div>
          <div className="text-lg font-bold">{hud.score}</div>
        </div>
        <div className="border-2 border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-[var(--ink)]">
          <div className="text-[10px] uppercase text-[var(--muted)]">Stage</div>
          <div className="text-lg font-bold">{hud.stage > TOTAL_STAGES ? `∞${hud.stage}` : `${hud.stage}/${TOTAL_STAGES}`}</div>
        </div>
        <div className="border-2 border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-[var(--ink)]">
          <div className="text-[10px] uppercase text-[var(--muted)]">Nyawa</div>
          <div className="text-lg font-bold text-[#DC2626]">{hud.lives}</div>
        </div>
        <div className="border-2 border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-[var(--ink)]">
          <div className="flex items-center gap-1 text-[10px] uppercase text-[var(--muted)]"><TrophyIcon className="h-3 w-3" /> Best</div>
          <div className="text-lg font-bold">{bestScore}</div>
        </div>
      </div>

      <div className="relative h-[460px] w-full overflow-hidden border-2 border-[var(--border)] bg-[#0B1120] shadow-[4px_4px_0px_var(--shadow)]">
        <canvas
          ref={canvasRef}
          onPointerMove={movePaddleTo}
          onPointerDown={movePaddleTo}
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
              className="flex items-center gap-2 border-2 border-white bg-[#2563EB] px-6 py-3 font-bold text-white shadow-[4px_4px_0px_#FFFFFF]"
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
