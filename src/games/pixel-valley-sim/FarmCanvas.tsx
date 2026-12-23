import { useEffect, useRef } from 'react';
import type { PointerEvent } from 'react';
import { SEASONS } from './data';
import { FARM_COLS, FARM_ROWS, getSeedDef, isCropMature, plotIndex, type FarmSaveState } from './farmEngine';

interface FarmCanvasProps {
  state: FarmSaveState;
  reducedMotion: boolean;
  onTileClick: (x: number, y: number) => void;
}

export function FarmCanvas({ state, reducedMotion, onTileClick }: FarmCanvasProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ state, reducedMotion });
  stateRef.current = { state, reducedMotion };
  const pressRef = useRef<{ pointerId: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 540;
    let height = 450;
    const resize = (): void => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(260, Math.floor(rect.width));
      height = Math.floor(width * (FARM_ROWS / FARM_COLS));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let rafId = 0;
    let disposed = false;
    const render = (now: number): void => {
      rafId = 0;
      if (disposed || document.hidden) return;
      const { state: st, reducedMotion: rm } = stateRef.current;
      const season = SEASONS[st.seasonIdx % 4] ?? { id: 'spring', name: 'Semi', sky: '#BAE6FD', grass: '#4ADE80' };
      const cell = width / FARM_COLS;

      ctx.fillStyle = season.grass;
      ctx.fillRect(0, 0, width, height);

      for (let y = 0; y < FARM_ROWS; y += 1) {
        for (let x = 0; x < FARM_COLS; x += 1) {
          const p = st.plots[plotIndex(x, y)];
          if (!p) continue;
          const px = x * cell;
          const py = y * cell;

          ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
          ctx.lineWidth = 1;
          ctx.strokeRect(px, py, cell, cell);

          if (p.tilled) {
            ctx.fillStyle = p.watered ? '#451A03' : '#92400E';
            ctx.fillRect(px + 2, py + 2, cell - 4, cell - 4);
            ctx.strokeStyle = '#78350F';
            ctx.strokeRect(px + 3, py + 3, cell - 6, cell - 6);
          }

          if (p.sprinkler) {
            ctx.fillStyle = '#38BDF8';
            ctx.strokeStyle = '#0F172A';
            ctx.lineWidth = 2;
            ctx.fillRect(px + cell * 0.25, py + cell * 0.25, cell * 0.5, cell * 0.5);
            ctx.strokeRect(px + cell * 0.25, py + cell * 0.25, cell * 0.5, cell * 0.5);
            continue;
          }

          if (p.cropId) {
            const def = getSeedDef(p.cropId);
            if (!def) continue;
            const mature = isCropMature(p);
            const sway = rm ? 0 : Math.sin(now * 0.004 + x + y) * 1.6;
            const ratio = Math.min(1, p.growthDays / Math.max(1, def.days));
            const r = cell * (0.14 + ratio * 0.19);
            ctx.fillStyle = mature ? def.color : '#22C55E';
            ctx.strokeStyle = mature ? '#FACC15' : '#14532D';
            ctx.lineWidth = mature ? 2.5 : 1.5;
            ctx.beginPath();
            ctx.arc(px + cell * 0.5 + sway, py + cell * 0.52, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
      }

      // Rain / winter snow overlay
      if (st.raining && !rm) {
        const isSnow = season.id === 'winter';
        ctx.fillStyle = isSnow ? 'rgba(255,255,255,0.8)' : 'rgba(56,189,248,0.55)';
        for (let i = 0; i < 36; i += 1) {
          const rx = ((i * 97 + now * 0.04) % width);
          const ry = ((i * 67 + now * (isSnow ? 0.06 : 0.26)) % height);
          if (isSnow) ctx.fillRect(rx, ry, 3, 3);
          else ctx.fillRect(rx, ry, 1.5, 9);
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    const start = (): void => {
      if (rafId === 0 && !disposed && !document.hidden) {
        rafId = window.requestAnimationFrame(render);
      }
    };
    const onVisibility = (): void => {
      if (document.hidden) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        pressRef.current = null;
      } else {
        start();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    start();

    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      pressRef.current = null;
    };
  }, []);

  const tileFromEvent = (e: PointerEvent<HTMLCanvasElement>): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * FARM_COLS);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * FARM_ROWS);
    if (x < 0 || x >= FARM_COLS || y < 0 || y >= FARM_ROWS) return null;
    return { x, y };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    const tile = tileFromEvent(e);
    if (!tile) return;
    pressRef.current = { pointerId: e.pointerId, ...tile };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture error.
    }
  };

  const handlePointerUp = (e: PointerEvent<HTMLCanvasElement>): void => {
    const press = pressRef.current;
    pressRef.current = null;
    if (!press || press.pointerId !== e.pointerId) return;
    const tile = tileFromEvent(e);
    if (tile && tile.x === press.x && tile.y === press.y) onTileClick(tile.x, tile.y);
  };

  const handlePointerCancel = (): void => {
    pressRef.current = null;
  };

  return (
    <div ref={wrapRef} className="w-full rounded-[10px] border border-[var(--border-strong)] overflow-hidden bg-[#15803D]">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        role="img"
        aria-label="Kebun Pixel Valley 12 kali 10"
        className="w-full block cursor-pointer touch-manipulation aspect-[6/5]"
      />
    </div>
  );
}
