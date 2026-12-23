import { useCallback, useEffect, useRef, useState } from 'react';
import { damp } from '../../engine/juice';
import { clampFinite } from '../../engine/security';
import { useGameLoop } from '../../engine/useGameLoop';
import {
  CURRENT_WEEK_COLOR,
  FUTURE_COLOR_DARK,
  FUTURE_COLOR_LIGHT,
  MILESTONE_RING_COLOR,
  WEEKS_PER_YEAR,
  type MilestonesMap,
  formatWeekAge,
  formatWeekDate,
  getPhaseForWeek,
} from './logic';

interface WeeksGridCanvasProps {
  birthDate: Date;
  targetAge: number;
  weeksLived: number;
  milestones: MilestonesMap;
  dark: boolean;
  reducedMotion: boolean;
  onSelectWeek: (weekIdx: number) => void;
}

interface LayoutMetrics {
  width: number;
  height: number;
  padX: number;
  padY: number;
  step: number;
  cellSize: number;
}

function computeLayout(containerWidth: number, targetAge: number): LayoutMetrics {
  const width = Math.max(280, Math.floor(containerWidth));
  const padX = width < 480 ? 22 : 30;
  const padY = 14;
  const usableW = Math.max(200, width - padX - 8);
  const step = usableW / WEEKS_PER_YEAR;
  const gap = step < 6 ? 1 : 1.5;
  const cellSize = Math.max(2.4, step - gap);
  const height = Math.ceil(padY * 2 + targetAge * step);
  return { width, height, padX, padY, step, cellSize };
}

export function WeeksGridCanvas({
  birthDate,
  targetAge,
  weeksLived,
  milestones,
  dark,
  reducedMotion,
  onSelectWeek,
}: WeeksGridCanvasProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(640);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const pulseRef = useRef<number>(0);
  const hoverPosRef = useRef<{ x: number; y: number; tx: number; ty: number }>({ x: 0, y: 0, tx: 0, ty: 0 });
  const tooltipRef = useRef<HTMLDivElement | null>(null);

  const totalWeeks = targetAge * WEEKS_PER_YEAR;
  const layout = computeLayout(containerWidth, targetAge);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const sync = () => setContainerWidth(Math.max(280, el.clientWidth));
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const drawGrid = useCallback(
    (pulsePhase: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetW = Math.floor(layout.width * dpr);
      const targetH = Math.floor(layout.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, layout.width, layout.height);

      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillStyle = dark ? '#94A3B8' : '#475569';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      const futureColor = dark ? FUTURE_COLOR_DARK : FUTURE_COLOR_LIGHT;
      const clampedCurrent = Math.min(totalWeeks - 1, Math.max(0, weeksLived));

      for (let year = 0; year < targetAge; year++) {
        const y = layout.padY + year * layout.step;
        if (year % 10 === 0) {
          ctx.fillText(String(year), layout.padX - 5, y + layout.cellSize * 0.5);
        }
        const phaseColor = getPhaseForWeek(year * WEEKS_PER_YEAR).color;
        for (let week = 0; week < WEEKS_PER_YEAR; week++) {
          const idx = year * WEEKS_PER_YEAR + week;
          const x = layout.padX + week * layout.step;
          if (idx === clampedCurrent) {
            const scale = reducedMotion ? 1.15 : 1.05 + 0.35 * (0.5 + 0.5 * Math.sin(pulsePhase * 4.2));
            const s = layout.cellSize * scale;
            const offset = (s - layout.cellSize) * 0.5;
            ctx.fillStyle = CURRENT_WEEK_COLOR;
            ctx.fillRect(x - offset, y - offset, s, s);
          } else {
            ctx.fillStyle = idx < weeksLived ? phaseColor : futureColor;
            ctx.fillRect(x, y, layout.cellSize, layout.cellSize);
          }

          if (milestones[String(idx)]) {
            ctx.strokeStyle = MILESTONE_RING_COLOR;
            ctx.lineWidth = Math.max(1.2, layout.step * 0.16);
            ctx.strokeRect(x - 0.5, y - 0.5, layout.cellSize + 1, layout.cellSize + 1);
          }
        }
      }

      if (hoverIdx !== null) {
        const hr = Math.floor(hoverIdx / WEEKS_PER_YEAR);
        const hc = hoverIdx % WEEKS_PER_YEAR;
        ctx.strokeStyle = dark ? '#F8FAFC' : '#0F172A';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(
          layout.padX + hc * layout.step - 1,
          layout.padY + hr * layout.step - 1,
          layout.cellSize + 2,
          layout.cellSize + 2,
        );
      }
    },
    [dark, hoverIdx, layout, milestones, reducedMotion, targetAge, totalWeeks, weeksLived],
  );

  useEffect(() => {
    drawGrid(pulseRef.current);
  }, [drawGrid]);

  useGameLoop(
    (dt) => {
      if (!reducedMotion) {
        pulseRef.current += dt;
        drawGrid(pulseRef.current);
      }
      if (hoverIdx !== null && tooltipRef.current) {
        const p = hoverPosRef.current;
        if (reducedMotion) {
          p.x = p.tx;
          p.y = p.ty;
        } else {
          p.x = damp(p.x, p.tx, 18, dt);
          p.y = damp(p.y, p.ty, 18, dt);
        }
        const tipX = clampFinite(p.x + 14, 8, Math.max(8, layout.width - 196), 8);
        const tipY = clampFinite(p.y - 54, 8, Math.max(8, layout.height - 64), 8);
        tooltipRef.current.style.transform = `translate3d(${tipX}px, ${tipY}px, 0)`;
      }
    },
    { paused: reducedMotion && hoverIdx === null },
  );

  const mapPointerToWeek = useCallback(
    (clientX: number, clientY: number): { idx: number; localX: number; localY: number } | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      const col = Math.floor((localX - layout.padX) / layout.step);
      const row = Math.floor((localY - layout.padY) / layout.step);
      if (col < 0 || col >= WEEKS_PER_YEAR || row < 0 || row >= targetAge) return null;
      const idx = Math.max(0, Math.min(totalWeeks - 1, row * WEEKS_PER_YEAR + col));
      return { idx, localX, localY };
    },
    [layout, targetAge, totalWeeks],
  );

  const handleMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const mapped = mapPointerToWeek(event.clientX, event.clientY);
    if (!mapped) {
      setHoverIdx(null);
      return;
    }
    hoverPosRef.current.tx = mapped.localX;
    hoverPosRef.current.ty = mapped.localY;
    if (hoverIdx === null) {
      hoverPosRef.current.x = mapped.localX;
      hoverPosRef.current.y = mapped.localY;
    }
    setHoverIdx(mapped.idx);
  };

  const handleClick = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const mapped = mapPointerToWeek(event.clientX, event.clientY);
    if (!mapped) return;
    hoverPosRef.current.tx = mapped.localX;
    hoverPosRef.current.ty = mapped.localY;
    hoverPosRef.current.x = mapped.localX;
    hoverPosRef.current.y = mapped.localY;
    setHoverIdx(mapped.idx);
    onSelectWeek(mapped.idx);
  };

  const activeNote = hoverIdx !== null ? milestones[String(hoverIdx)] : undefined;

  return (
    <div ref={wrapRef} className="relative w-full select-none overflow-hidden">
      <canvas
        ref={canvasRef}
        style={{ width: layout.width, height: layout.height, touchAction: 'manipulation' }}
        onPointerMove={handleMove}
        onPointerLeave={() => setHoverIdx(null)}
        onPointerCancel={() => setHoverIdx(null)}
        onPointerDown={handleClick}
        className="block cursor-crosshair"
        role="img"
        aria-label={`Grid ${totalWeeks} minggu kehidupan, ${weeksLived} minggu terlewat`}
      />
      {hoverIdx !== null && (
        <div
          ref={tooltipRef}
          className="pointer-events-none absolute left-0 top-0 z-10 w-[188px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] shadow-[var(--shadow-sm)]"
        >
          <div className="font-mono font-bold text-[var(--accent)]">Minggu #{hoverIdx + 1}</div>
          <div className="text-[var(--ink)]">{formatWeekAge(hoverIdx)} · {formatWeekDate(birthDate, hoverIdx)}</div>
          {activeNote && <div className="mt-0.5 truncate font-semibold text-[var(--status-danger)]">{activeNote}</div>}
        </div>
      )}
    </div>
  );
}
