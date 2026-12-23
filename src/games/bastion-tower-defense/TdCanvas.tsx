import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { TD_COLS, TD_ROWS, getTdMap } from './maps';
import { getTowerDef, type TowerTypeId } from './towers';
import type { TdSimState } from './tdEngine';

interface TdCanvasProps {
  simRef: React.MutableRefObject<TdSimState>;
  previewTile: { x: number; y: number } | null;
  selectedTowerId: number | null;
  buildType: TowerTypeId;
  onTileClick: (x: number, y: number) => void;
  reducedMotion?: boolean;
}

export function TdCanvas({
  simRef,
  previewTile,
  selectedTowerId,
  buildType,
  onTileClick,
  reducedMotion = false,
}: TdCanvasProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const uiRef = useRef({ previewTile, selectedTowerId, buildType, reducedMotion });
  uiRef.current = { previewTile, selectedTowerId, buildType, reducedMotion };

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 640;
    let height = 400;
    const resize = (): void => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(260, Math.floor(rect.width));
      height = Math.floor(width * (TD_ROWS / TD_COLS));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let rafId = 0;
    const draw = (): void => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      const sim = simRef.current;
      const { previewTile: prev, selectedTowerId: selId, buildType: bType, reducedMotion: reduce } = uiRef.current;
      const map = getTdMap(sim.save.mapId);
      const cell = width / TD_COLS;

      ctx.fillStyle = map.themeBg;
      ctx.fillRect(0, 0, width, height);

      // Subtle grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= TD_COLS; x += 1) {
        ctx.beginPath(); ctx.moveTo(x * cell, 0); ctx.lineTo(x * cell, height); ctx.stroke();
      }
      for (let y = 0; y <= TD_ROWS; y += 1) {
        ctx.beginPath(); ctx.moveTo(0, y * cell); ctx.lineTo(width, y * cell); ctx.stroke();
      }

      // Waypoint road
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = cell * 0.88;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      map.waypoints.forEach((wp, i) => {
        const cx = (wp.x + 0.5) * cell;
        const cy = (wp.y + 0.5) * cell;
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.stroke();

      ctx.strokeStyle = map.pathColor;
      ctx.lineWidth = cell * 0.72;
      ctx.stroke();

      // Range circle for preview or selected tower
      if (prev) {
        const bDef = getTowerDef(bType);
        const cx = (prev.x + 0.5) * cell;
        const cy = (prev.y + 0.5) * cell;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, bDef.tiers[0].range * cell, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#FACC15';
        ctx.strokeRect(prev.x * cell + 2, prev.y * cell + 2, cell - 4, cell - 4);
      }

      const selTower = selId ? sim.towers.find((t) => t.id === selId) : undefined;
      if (selTower) {
        const sDef = getTowerDef(selTower.type);
        const st = sDef.tiers[selTower.tier];
        ctx.fillStyle = 'rgba(250, 204, 21, 0.13)';
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc((selTower.x + 0.5) * cell, (selTower.y + 0.5) * cell, st.range * cell, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Placed towers
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const t of sim.towers) {
        const def = getTowerDef(t.type);
        const px = t.x * cell;
        const py = t.y * cell;
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(px + cell * 0.14, py + cell * 0.14, cell * 0.72, cell * 0.72);
        ctx.fillStyle = def.color;
        ctx.fillRect(px + cell * 0.1, py + cell * 0.1, cell * 0.72, cell * 0.72);
        ctx.fillStyle = '#0F172A';
        ctx.font = `bold ${Math.max(10, Math.floor(cell * 0.42))}px monospace`;
        ctx.fillText(def.glyph, px + cell * 0.46, py + cell * 0.46);
        for (let p = 0; p <= t.tier; p += 1) {
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(px + cell * (0.2 + p * 0.2), py + cell * 0.72, cell * 0.12, 3);
        }
      }

      // Enemies
      for (const e of sim.enemies) {
        const ex = (e.x + 0.5) * cell;
        const ey = (e.y + 0.5) * cell;
        const slowed = sim.simTime < e.slowUntil;
        const flash = sim.simTime < e.flashUntil;
        ctx.fillStyle = flash ? '#FFFFFF' : slowed ? '#67E8F9' : e.color;
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ex, ey, e.radius * cell, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const barW = cell * 0.72;
        const pct = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(ex - barW * 0.5, ey - e.radius * cell - 6, barW, 4);
        ctx.fillStyle = e.boss ? '#FACC15' : '#22C55E';
        ctx.fillRect(ex - barW * 0.5, ey - e.radius * cell - 6, barW * pct, 4);
      }

      // Beams & Tesla chain lightning
      for (const b of sim.beams) {
        const x1 = (b.x1 + 0.5) * cell;
        const y1 = (b.y1 + 0.5) * cell;
        const x2 = (b.x2 + 0.5) * cell;
        const y2 = (b.y2 + 0.5) * cell;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.zigzag ? 3 : 2.5;
        ctx.beginPath();
        if (b.zigzag) {
          const mx = (x1 + x2) * 0.5 + (Math.random() - 0.5) * 14;
          const my = (y1 + y2) * 0.5 + (Math.random() - 0.5) * 14;
          ctx.moveTo(x1, y1); ctx.lineTo(mx, my); ctx.lineTo(x2, y2);
        } else {
          ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
        }
        ctx.stroke();
      }

      // Particles
      if (!reduce) {
        for (const p of sim.particles) {
          ctx.globalAlpha = Math.max(0, p.ttl / p.maxTtl);
          ctx.fillStyle = p.color;
          ctx.fillRect((p.x + 0.5) * cell - 2, (p.y + 0.5) * cell - 2, 4, 4);
        }
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    const onVisibility = (): void => {
      if (document.hidden) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (rafId === 0) {
        rafId = window.requestAnimationFrame(draw);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      ro.disconnect();
    };
  }, [simRef]);

  const handleClick = (e: MouseEvent<HTMLCanvasElement>): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * TD_COLS);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * TD_ROWS);
    if (x >= 0 && x < TD_COLS && y >= 0 && y < TD_ROWS) onTileClick(x, y);
  };

  return (
    <div ref={wrapRef} className="w-full rounded-[10px] border border-[var(--border-strong)] overflow-hidden bg-[#0F172A] shadow-[var(--shadow-sm)]">
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        aria-label="Arena Bastion Tower Defense, ketuk petak untuk meninjau dan membangun menara"
        className="w-full block cursor-pointer touch-manipulation aspect-[16/10]"
      />
    </div>
  );
}
