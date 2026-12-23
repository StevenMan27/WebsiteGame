import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { InfoIcon, ResetIcon } from '../../app/components/Icons';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { updateBestScore } from '../../engine/useStorage';
import { ELEMENT_TOOLS, EL_SAND, EL_STONE, REACTION_GUIDE } from './elements';
import type { ElementId } from './elements';
import { GRID_H, GRID_W, SandSimulation } from './simulation';

const SLUG = 'kinetic-sand-sandbox';

interface DragState {
  active: boolean;
  pointerId: number | null;
  x: number;
  y: number;
}

const BTN_BASE =
  'inline-flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center justify-center gap-1 border border-[var(--border)] px-3.5 py-2 shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.97] motion-reduce:transition-none';

export default function KineticSandSandbox() {
  const simRef = useRef<SandSimulation>(new SandSimulation());
  const drawingRef = useRef<DragState>({ active: false, pointerId: null, x: 0, y: 0 });
  const hudTickRef = useRef<number>(0);

  const [tool, setTool] = useState<ElementId>(EL_SAND);
  const [brush, setBrush] = useState<number>(3);
  const [paused, setPaused] = useState<boolean>(false);
  const [showInfo, setShowInfo] = useState<boolean>(false);
  const [count, setCount] = useState<number>(0);

  // Keep the simulation grid fixed at GRID_W x GRID_H backing pixels and let CSS scale it.
  const { canvasRef } = useCanvas({
    touchNone: true,
    onResize: (_metrics, ctx) => {
      const canvas = ctx?.canvas;
      if (!canvas) return;
      canvas.width = GRID_W;
      canvas.height = GRID_H;
      const fresh = canvas.getContext('2d');
      if (fresh) simRef.current.renderTo(fresh);
    },
  });

  useEffect(() => {
    // Seed a neat starter bowl of stone + sand
    const sim = simRef.current;
    sim.paintLine(50, 96, 110, 96, 2, EL_STONE);
    sim.paintLine(50, 74, 50, 96, 2, EL_STONE);
    sim.paintLine(110, 74, 110, 96, 2, EL_STONE);
    sim.paintDisc(80, 40, 6, EL_SAND);
    setCount(sim.countActive());
  }, []);

  useGameLoop((dt) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const sim = simRef.current;
    if (!paused) {
      sim.step();
    }
    sim.renderTo(ctx);
    hudTickRef.current += dt;
    if (hudTickRef.current >= 0.4) {
      hudTickRef.current = 0;
      const n = sim.countActive();
      setCount(n);
      if (n > 50) updateBestScore(SLUG, n);
    }
  });

  const posFromEvent = (e: PointerEvent<HTMLCanvasElement>): { x: number; y: number } => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * GRID_W,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * GRID_H,
    };
  };

  const releaseCapture = (e: PointerEvent<HTMLCanvasElement>): void => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      /* noop */
    }
  };

  const onDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    const pt = posFromEvent(e);
    drawingRef.current = { active: true, pointerId: e.pointerId, x: pt.x, y: pt.y };
    simRef.current.paintDisc(Math.round(pt.x), Math.round(pt.y), brush, tool);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    const drag = drawingRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    const pt = posFromEvent(e);
    simRef.current.paintLine(drag.x, drag.y, pt.x, pt.y, brush, tool);
    drag.x = pt.x;
    drag.y = pt.y;
  };

  const endDrag = (e: PointerEvent<HTMLCanvasElement>): void => {
    const drag = drawingRef.current;
    if (!drag.active) return;
    releaseCapture(e);
    drawingRef.current = { active: false, pointerId: null, x: drag.x, y: drag.y };
  };

  const onInfoToggle = (): void => setShowInfo((v) => !v);
  const onClear = (): void => {
    simRef.current.clear();
    setCount(0);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold text-[var(--ink)]">
        <span
          role="status"
          aria-live="polite"
          className="border border-[var(--border)] bg-[var(--surface)] px-3 py-1 tabular-nums"
        >
          Partikel: {count.toLocaleString('id-ID')}
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((v) => !v)}
            className={`${BTN_BASE} bg-[var(--accent)] text-[var(--accent-ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]`}
          >
            {paused ? 'Play' : 'Pause'}
          </button>
          <button
            type="button"
            aria-expanded={showInfo}
            onClick={onInfoToggle}
            className={`${BTN_BASE} bg-[var(--surface)] text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]`}
          >
            <InfoIcon className="h-3.5 w-3.5" /> Info Reaksi
          </button>
          <button
            type="button"
            onClick={onClear}
            className={`${BTN_BASE} bg-[#FEE2E2] text-[#991B1B] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#FECACA]`}
          >
            <ResetIcon className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
      </div>

      {showInfo && (
        <div className="space-y-1 border border-[var(--border)] bg-[#EFF6FF] p-3 text-xs text-[#0F172A]">
          {REACTION_GUIDE.map((line) => (
            <p key={line} className="font-mono font-bold">
              • {line}
            </p>
          ))}
        </div>
      )}

      <div className="overflow-hidden border border-[var(--border)] bg-[#0B1120] shadow-[var(--shadow-md)]">
        <canvas
          ref={canvasRef}
          width={GRID_W}
          height={GRID_H}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          style={{ imageRendering: 'pixelated' }}
          className="block aspect-[4/3] w-full cursor-crosshair touch-none select-none"
          aria-label="Kanvas Falling Sand 160x120"
        />
      </div>

      <div className="space-y-3 border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-md)]">
        <div className="flex flex-wrap gap-1.5">
          {ELEMENT_TOOLS.map((el) => (
            <button
              key={el.id}
              type="button"
              aria-pressed={tool === el.id}
              onClick={() => setTool(el.id)}
              className={`flex min-h-[44px] touch-manipulation cursor-pointer items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-xs font-bold transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.97] motion-reduce:transition-none ${
                tool === el.id
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-[var(--bg)] text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <span className="h-3 w-3 border border-[#0F172A]" style={{ backgroundColor: el.swatch }} />
              {el.label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-3 font-mono text-xs text-[var(--ink)]">
          <span>
            Ukuran Kuas: <strong>{brush}px</strong>
          </span>
          <input
            type="range"
            min={1}
            max={7}
            value={brush}
            onChange={(e) => setBrush(Number(e.target.value))}
            className="min-h-[44px] flex-1 cursor-pointer touch-manipulation accent-[#2563EB]"
          />
        </label>
      </div>
    </div>
  );
}
