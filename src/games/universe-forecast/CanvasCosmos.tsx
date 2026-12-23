import { useRef } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import type { CosmosVisual } from './data';

interface Props {
  visual: CosmosVisual;
}

export function CanvasCosmos({ visual }: Props) {
  const { reducedMotion } = useAppContext();
  const { canvasRef, metrics, getContext, clear } = useCanvas();
  const timeRef = useRef<number>(0);

  useGameLoop((dt) => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    if (!reducedMotion) timeRef.current += dt;
    const t = timeRef.current;
    const w = metrics.width;
    const h = metrics.height;
    const cx = w / 2;
    const cy = h / 2;

    clear(visual === 'heatdeath' ? '#010205' : '#05070E');

    // Starfield density changes dramatically with cosmic era
    const starCount =
      visual === 'present' || visual === 'galaxies' ? 110
        : visual === 'merger' ? 130
          : visual === 'redgiant' ? 85
            : visual === 'dwarfs' ? 38
              : visual === 'blackhole' ? 18
                : visual === 'hawking' ? 10 : 3;

    for (let i = 0; i < starCount; i++) {
      const px = ((i * 193 + 29) % 1000) / 1000 * w;
      const py = ((i * 137 + 41) % 1000) / 1000 * h;
      const twinkle = 0.35 + 0.55 * Math.abs(Math.sin(t * 0.7 + i));
      ctx.fillStyle = visual === 'dwarfs'
        ? `rgba(147,197,253,${(twinkle * 0.55).toFixed(2)})`
        : `rgba(255,255,255,${twinkle.toFixed(2)})`;
      const size = i % 9 === 0 ? 2.6 : 1.5;
      ctx.fillRect(px, py, size, size);
    }

    if (visual === 'galaxies' || visual === 'merger') {
      const sep = visual === 'merger' ? Math.max(0, 65 - Math.abs(Math.sin(t * 0.25)) * 60) : 95;
      [[-sep, '#60A5FA'], [sep, '#C084FC']].forEach(([ox, col], idx) => {
        ctx.save();
        ctx.translate(cx + Number(ox), cy);
        ctx.rotate(t * (idx === 0 ? 0.3 : -0.25));
        for (let a = 0; a < 2; a++) {
          ctx.rotate(Math.PI);
          const g = ctx.createRadialGradient(20, 0, 4, 0, 0, 72);
          g.addColorStop(0, '#FFFFFF');
          g.addColorStop(0.25, String(col));
          g.addColorStop(1, 'rgba(5,7,14,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(0, 0, 76, 28, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    } else if (visual === 'redgiant') {
      const pulse = 1 + Math.sin(t * 1.4) * 0.04;
      const r = Math.min(w, h) * 0.28 * pulse;
      const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.6);
      g.addColorStop(0, '#FEF08A');
      g.addColorStop(0.45, '#EA580C');
      g.addColorStop(0.75, 'rgba(185,28,28,0.45)');
      g.addColorStop(1, 'rgba(5,7,14,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (visual === 'dwarfs') {
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 90);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.2, '#93C5FD');
      g.addColorStop(1, 'rgba(5,7,14,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 90, 0, Math.PI * 2);
      ctx.fill();
    } else if (visual === 'blackhole' || visual === 'hawking') {
      const bhR = visual === 'hawking' ? 32 : 52;
      const glowR = visual === 'hawking' ? 120 + Math.sin(t * 2.4) * 14 : 138;
      const disk = ctx.createRadialGradient(cx, cy, bhR * 0.9, cx, cy, glowR);
      disk.addColorStop(0, visual === 'hawking' ? '#93C5FD' : '#F59E0B');
      disk.addColorStop(0.35, visual === 'hawking' ? 'rgba(96,165,250,0.45)' : 'rgba(234,88,12,0.4)');
      disk.addColorStop(1, 'rgba(5,7,14,0)');
      ctx.fillStyle = disk;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(cx, cy, bhR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = visual === 'hawking' ? 'rgba(147,197,253,0.75)' : 'rgba(251,191,36,0.85)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    } else if (visual === 'heatdeath') {
      const fog = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.5);
      fog.addColorStop(0, 'rgba(30,41,59,0.22)');
      fog.addColorStop(1, 'rgba(1,2,5,0)');
      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, w, h);
    }
  });

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 h-full w-full"
      aria-hidden={true}
    />
  );
}
