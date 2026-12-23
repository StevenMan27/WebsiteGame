import { useEffect, useRef } from 'react';
import { MAP_H, MAP_W, tileIdx, type DungeonFloor, type Point } from './dungeonGen';

export interface FloatingPopup {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  bornAt: number;
}

interface DungeonCanvasProps {
  floor: DungeonFloor;
  playerPos: Point;
  playerColor: string;
  popups: readonly FloatingPopup[];
  shakeUntil: number;
  reducedMotion: boolean;
}

export function DungeonCanvas({
  floor,
  playerPos,
  playerColor,
  popups,
  shakeUntil,
  reducedMotion,
}: DungeonCanvasProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dataRef = useRef({ floor, playerPos, playerColor, popups, shakeUntil, reducedMotion });
  dataRef.current = { floor, playerPos, playerColor, popups, shakeUntil, reducedMotion };

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 640;
    let height = 480;
    const resize = (): void => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(240, Math.floor(rect.width));
      height = Math.max(180, Math.floor(rect.width * (MAP_H / MAP_W)));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let rafId = 0;
    const draw = (now: number): void => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }
      const { floor: fl, playerPos: pp, playerColor: pc, popups: pps, shakeUntil: sh, reducedMotion: rm } = dataRef.current;
      const cellW = width / MAP_W;
      const cellH = height / MAP_H;

      ctx.save();
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);

      if (!rm && now < sh) {
        const mag = ((sh - now) / 180) * 5;
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }

      const fontSize = Math.max(10, Math.floor(Math.min(cellW, cellH) * 0.62));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let y = 0; y < MAP_H; y += 1) {
        for (let x = 0; x < MAP_W; x += 1) {
          const idx = tileIdx(x, y);
          const isVis = fl.visible[idx];
          const isSeen = fl.seen[idx];
          if (!isVis && !isSeen) continue;

          const tile = fl.tiles[idx];
          const px = x * cellW;
          const py = y * cellH;
          if (tile === 'wall') {
            ctx.fillStyle = isVis ? '#334155' : '#1E293B';
            ctx.fillRect(px, py, cellW + 0.5, cellH + 0.5);
            if (isVis) {
              ctx.strokeStyle = '#475569';
              ctx.lineWidth = 0.8;
              ctx.strokeRect(px + 0.5, py + 0.5, cellW - 1, cellH - 1);
            }
          } else {
            ctx.fillStyle = isVis ? '#162032' : '#0B1120';
            ctx.fillRect(px, py, cellW + 0.5, cellH + 0.5);
          }

          if (tile === 'stairs') {
            ctx.fillStyle = isVis ? '#38BDF8' : '#0369A1';
            ctx.fillRect(px + cellW * 0.16, py + cellH * 0.16, cellW * 0.68, cellH * 0.68);
            ctx.fillStyle = '#05070E';
            ctx.font = `bold ${fontSize}px monospace`;
            ctx.fillText('>', px + cellW * 0.5, py + cellH * 0.52);
          } else if (tile === 'chest') {
            ctx.fillStyle = isVis ? '#FACC15' : '#854D0E';
            ctx.fillRect(px + cellW * 0.2, py + cellH * 0.26, cellW * 0.6, cellH * 0.52);
            ctx.fillStyle = '#0F172A';
            ctx.font = `bold ${Math.max(8, fontSize - 2)}px monospace`;
            ctx.fillText('C', px + cellW * 0.5, py + cellH * 0.54);
          } else if (tile === 'shrine') {
            ctx.fillStyle = isVis ? '#4ADE80' : '#166534';
            ctx.beginPath();
            ctx.arc(px + cellW * 0.5, py + cellH * 0.5, Math.min(cellW, cellH) * 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#052E16';
            ctx.font = `bold ${fontSize}px monospace`;
            ctx.fillText('+', px + cellW * 0.5, py + cellH * 0.52);
          } else if (tile === 'merchant') {
            ctx.fillStyle = isVis ? '#C084FC' : '#6B21A8';
            ctx.fillRect(px + cellW * 0.2, py + cellH * 0.2, cellW * 0.6, cellH * 0.6);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = `bold ${Math.max(8, fontSize - 2)}px monospace`;
            ctx.fillText('$', px + cellW * 0.5, py + cellH * 0.53);
          }
        }
      }

      // Warm torchlight halo around hero
      const hcx = (pp.x + 0.5) * cellW;
      const hcy = (pp.y + 0.5) * cellH;
      const flicker = rm ? 1 : 0.96 + Math.sin(now * 0.006) * 0.04;
      const glow = ctx.createRadialGradient(hcx, hcy, cellW * 0.4, hcx, hcy, cellW * 4.8 * flicker);
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.2)');
      glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(hcx, hcy, cellW * 4.8 * flicker, 0, Math.PI * 2);
      ctx.fill();

      // Enemies inside visible radius
      for (const e of fl.enemies) {
        if (!fl.visible[tileIdx(e.x, e.y)]) continue;
        const ex = e.x * cellW;
        const ey = e.y * cellH;
        const flash = now < e.hitFlashUntil;
        ctx.fillStyle = flash ? '#FFFFFF' : e.color;
        ctx.beginPath();
        ctx.arc(ex + cellW * 0.5, ey + cellH * 0.52, Math.min(cellW, cellH) * (e.boss ? 0.42 : 0.34), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.font = `bold ${Math.max(9, fontSize - 1)}px monospace`;
        ctx.fillText(e.glyph, ex + cellW * 0.5, ey + cellH * 0.54);

        const hpPct = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(ex + cellW * 0.14, ey + cellH * 0.04, cellW * 0.72, 3.5);
        ctx.fillStyle = e.boss ? '#FACC15' : '#EF4444';
        ctx.fillRect(ex + cellW * 0.14, ey + cellH * 0.04, cellW * 0.72 * hpPct, 3.5);
      }

      // Hero avatar
      ctx.fillStyle = pc;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hcx, hcy, Math.min(cellW, cellH) * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#05070E';
      ctx.font = `bold ${Math.max(9, fontSize - 1)}px monospace`;
      ctx.fillText('@', hcx, hcy + 1);

      // Floating combat popups (skipped when reduced motion is enabled)
      ctx.font = `bold ${Math.max(11, fontSize)}px monospace`;
      if (!rm) {
        for (const pop of pps) {
          const age = (now - pop.bornAt) / 750;
          if (age >= 1) continue;
          const px = (pop.x + 0.5) * cellW;
          const py = (pop.y + 0.1) * cellH - age * 22;
          ctx.globalAlpha = Math.max(0, 1 - age);
          ctx.fillStyle = '#020617';
          ctx.fillText(pop.text, px + 1, py + 1);
          ctx.fillStyle = pop.color;
          ctx.fillText(pop.text, px, py);
        }
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={wrapRef} className="w-full rounded-[10px] border border-[var(--border-strong)] overflow-hidden bg-[#020617]">
      <canvas ref={canvasRef} className="w-full block aspect-[4/3]" aria-label={`Peta dungeon lantai ${floor.floor}`} />
    </div>
  );
}
