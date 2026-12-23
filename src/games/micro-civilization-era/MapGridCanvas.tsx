import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { BIOME_COLORS } from './data';
import {
  GRID_SIZE,
  getAdjacencyMultiplier,
  getBuildingDef,
  tileIndex,
  type CivSaveState,
} from './simEngine';

interface MapGridCanvasProps {
  state: CivSaveState;
  selectedBuildingId: string | null;
  onTileClick: (x: number, y: number) => void;
}

export function MapGridCanvas({ state, selectedBuildingId, onTileClick }: MapGridCanvasProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ state, selectedBuildingId });
  stateRef.current = { state, selectedBuildingId };

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = (): void => {
      const rect = wrap.getBoundingClientRect();
      const size = Math.max(260, Math.floor(Math.min(rect.width, 560)));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cell = size / GRID_SIZE;
      const { state: st, selectedBuildingId: selId } = stateRef.current;
      const selDef = getBuildingDef(selId);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let y = 0; y < GRID_SIZE; y += 1) {
        for (let x = 0; x < GRID_SIZE; x += 1) {
          const idx = tileIndex(x, y);
          const biome = st.biomes[idx] ?? 'plains';
          const px = x * cell;
          const py = y * cell;

          ctx.fillStyle = BIOME_COLORS[biome].fill;
          ctx.fillRect(px, py, cell, cell);
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
          ctx.lineWidth = 1;
          ctx.strokeRect(px, py, cell, cell);

          const bld = getBuildingDef(st.buildings[idx] ?? null);
          if (bld) {
            const adj = getAdjacencyMultiplier(st, x, y, bld);
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(px + cell * 0.14, py + cell * 0.14, cell * 0.72, cell * 0.72);
            ctx.fillStyle = bld.color;
            ctx.fillRect(px + cell * 0.1, py + cell * 0.1, cell * 0.72, cell * 0.72);
            ctx.fillStyle = '#0F172A';
            ctx.font = `bold ${Math.max(9, Math.floor(cell * 0.44))}px monospace`;
            ctx.fillText(bld.glyph, px + cell * 0.46, py + cell * 0.48);
            if (adj.activeBonus) {
              ctx.fillStyle = '#FACC15';
              ctx.beginPath();
              ctx.arc(px + cell * 0.82, py + cell * 0.2, Math.max(2.5, cell * 0.1), 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (selDef && selDef.adj && biome !== 'river' && biome !== 'mountain') {
            const preview = getAdjacencyMultiplier(st, x, y, selDef);
            if (preview.activeBonus) {
              ctx.strokeStyle = '#FACC15';
              ctx.lineWidth = 2;
              ctx.strokeRect(px + 2, py + 2, cell - 4, cell - 4);
            }
          }
        }
      }
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [state, selectedBuildingId]);

  const handleClick = (event: MouseEvent<HTMLCanvasElement>): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * GRID_SIZE);
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * GRID_SIZE);
    if (x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE) {
      onTileClick(x, y);
    }
  };

  return (
    <div ref={wrapRef} className="w-full flex flex-col items-center gap-2">
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        aria-label="Peta peradaban 14 kali 14"
        className="rounded-[10px] border border-[var(--border-strong)] shadow-[var(--shadow-sm)] cursor-pointer max-w-full touch-manipulation"
      />
      <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold">
        {Object.entries(BIOME_COLORS).map(([k, v]) => (
          <span key={k} className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded-[3px] border border-[var(--border-strong)]" style={{ backgroundColor: v.fill }} />
            <span>{v.label}</span>
          </span>
        ))}
        <span className="inline-flex items-center gap-1 text-[#CA8A04]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15] border border-[#0F172A]" />
          <span>Bonus Adjacency</span>
        </span>
      </div>
    </div>
  );
}
