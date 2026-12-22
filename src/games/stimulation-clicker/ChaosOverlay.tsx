import { useEffect, useRef } from 'react';
import { ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { FAKE_COMMENTS, TICKER_NEWS } from './data';

const MAX_CHAOS_PARTICLES = 60;

interface Props {
  ownedSet: ReadonlySet<string>;
  reducedMotion: boolean;
  burstTick: number;
  grassActive: boolean;
}

export function ChaosOverlay({ ownedSet, reducedMotion, burstTick, grassActive }: Props) {
  const { canvasRef, metrics, getContext, clear } = useCanvas();
  const poolRef = useRef<ParticlePool>(new ParticlePool(MAX_CHAOS_PARTICLES));
  const dvdRef = useRef({ x: 24, y: 24, vx: 115, vy: 88, colorIdx: 0 });
  const phaseRef = useRef<number>(0);

  const hasDvd = ownedSet.has('dvd') && !grassActive;
  const hasBars = ownedSet.has('bars') && !grassActive;
  const hasSlime = ownedSet.has('slime') && !grassActive;
  const hasConfetti = ownedSet.has('confetti') && !grassActive;
  const hasSparkle = ownedSet.has('sparkle') && !grassActive;
  const hasHyper = ownedSet.has('hyper') && !grassActive;
  const hasTicker = ownedSet.has('ticker') && !grassActive;
  const hasChat = ownedSet.has('chat') && !grassActive;

  useEffect(() => {
    if (!hasConfetti || reducedMotion || burstTick === 0 || metrics.width === 0) return;
    poolRef.current.confettiBurst(metrics.width / 2, metrics.height / 2, 14);
  }, [burstTick, hasConfetti, metrics.height, metrics.width, reducedMotion]);

  useEffect(() => {
    if (grassActive) poolRef.current.clear();
  }, [grassActive]);

  useGameLoop((dt) => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0 || grassActive) {
      if (ctx) clear();
      return;
    }
    const speed = hasHyper ? 2 : 1;
    phaseRef.current += dt * speed;
    clear();

    if (hasSlime && !reducedMotion) {
      ctx.fillStyle = 'rgba(16,185,129,0.16)';
      ctx.beginPath();
      ctx.moveTo(0, metrics.height);
      for (let x = 0; x <= metrics.width; x += 24) {
        const y = metrics.height - 54 + Math.sin(x * 0.02 + phaseRef.current * 3) * 18;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(metrics.width, metrics.height);
      ctx.closePath();
      ctx.fill();
    }

    if (hasBars && !reducedMotion) {
      const count = 16;
      const bw = Math.max(8, (metrics.width / count) * 0.55);
      for (let i = 0; i < count; i++) {
        const h = 16 + Math.abs(Math.sin(phaseRef.current * 4 + i * 0.7)) * 46;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(37,99,235,0.22)' : 'rgba(236,72,153,0.22)';
        ctx.fillRect(i * (metrics.width / count), metrics.height - h, bw, h);
      }
    }

    if (hasSparkle && !reducedMotion && Math.random() < 0.25) {
      poolRef.current.starDust(
        Math.random() * metrics.width,
        Math.random() * metrics.height,
        (Math.random() - 0.5) * 40,
        -20 - Math.random() * 30,
        '#FBBF24',
      );
    }

    if (hasDvd && !reducedMotion) {
      const d = dvdRef.current;
      const boxW = 68;
      const boxH = 30;
      const colors = ['#2563EB', '#DC2626', '#16A34A', '#D97706', '#7C3AED'];
      d.x += d.vx * dt * speed;
      d.y += d.vy * dt * speed;
      if (d.x <= 0 || d.x + boxW >= metrics.width) {
        d.vx *= -1;
        d.x = Math.max(0, Math.min(metrics.width - boxW, d.x));
        d.colorIdx = (d.colorIdx + 1) % colors.length;
      }
      if (d.y <= 0 || d.y + boxH >= metrics.height) {
        d.vy *= -1;
        d.y = Math.max(0, Math.min(metrics.height - boxH, d.y));
        d.colorIdx = (d.colorIdx + 1) % colors.length;
      }
      ctx.fillStyle = colors[d.colorIdx] ?? '#2563EB';
      ctx.fillRect(d.x, d.y, boxW, boxH);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.strokeRect(d.x, d.y, boxW, boxH);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('DVD', d.x + boxW / 2, d.y + 20);
      ctx.textAlign = 'left';
    }

    poolRef.current.update(dt);
    poolRef.current.render(ctx);
  });

  if (grassActive) return null;

  return (
    <>
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      {hasTicker && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 overflow-hidden border-t-2 border-[#0F172A] bg-[#FBBF24] py-1">
          <div className="whitespace-nowrap font-mono text-xs font-extrabold text-[#0F172A]">
            {TICKER_NEWS.join('  •  ')}
          </div>
        </div>
      )}
      {hasChat && (
        <div className="pointer-events-none absolute right-3 top-14 z-10 hidden w-44 space-y-1 sm:block">
          {FAKE_COMMENTS.slice(0, 3).map((msg, i) => (
            <div key={i} className="border border-[#0F172A] bg-white/90 px-2 py-0.5 font-mono text-[10px] font-bold text-[#0F172A]">
              user{i + 11}: {msg}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
