import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { InfoIcon, ResetIcon } from '../../app/components/Icons';
import { useGameLoop } from '../../engine/useGameLoop';
import { updateBestScore } from '../../engine/useStorage';
import { ELEMENT_TOOLS, EL_SAND, EL_STONE, REACTION_GUIDE } from './elements';
import type { ElementId } from './elements';
import { GRID_H, GRID_W, SandSimulation } from './simulation';

const SLUG = 'kinetic-sand-sandbox';

export default function KineticSandSandbox() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<SandSimulation>(new SandSimulation());
  const drawingRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });
  const hudTickRef = useRef<number>(0);

  const [tool, setTool] = useState<ElementId>(EL_SAND);
  const [brush, setBrush] = useState<number>(3);
  const [paused, setPaused] = useState<boolean>(false);
  const [showInfo, setShowInfo] = useState<boolean>(false);
  const [count, setCount] = useState<number>(0);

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

  const onDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    const pt = posFromEvent(e);
    drawingRef.current = { active: true, x: pt.x, y: pt.y };
    simRef.current.paintDisc(Math.round(pt.x), Math.round(pt.y), brush, tool);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (!drawingRef.current.active) return;
    const pt = posFromEvent(e);
    simRef.current.paintLine(drawingRef.current.x, drawingRef.current.y, pt.x, pt.y, brush, tool);
    drawingRef.current.x = pt.x;
    drawingRef.current.y = pt.y;
  };

  const onUp = (): void => {
    drawingRef.current.active = false;
  };

  return (
    <div className="mx-auto max-w-4xl space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold text-[var(--ink)]">
        <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1 tabular-nums">
          Partikel: {count.toLocaleString('id-ID')}
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            className="border-2 border-[var(--border)] bg-[var(--accent)] px-3 py-1 text-[var(--accent-ink)]"
          >
            {paused ? 'Play' : 'Pause'}
          </button>
          <button
            type="button"
            onClick={() => setShowInfo((v) => !v)}
            className="flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1"
          >
            <InfoIcon className="h-3.5 w-3.5" /> Info Reaksi
          </button>
          <button
            type="button"
            onClick={() => { simRef.current.clear(); setCount(0); }}
            className="flex items-center gap-1 border-2 border-[var(--border)] bg-[#FEE2E2] px-3 py-1 text-[#991B1B]"
          >
            <ResetIcon className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
      </div>

      {showInfo && (
        <div className="space-y-1 border-2 border-[var(--border)] bg-[#EFF6FF] p-3 text-xs text-[#0F172A]">
          {REACTION_GUIDE.map((line) => (
            <p key={line} className="font-mono font-bold">• {line}</p>
          ))}
        </div>
      )}

      <div className="overflow-hidden border-2 border-[var(--border)] bg-[#0B1120] shadow-[4px_4px_0px_var(--shadow)]">
        <canvas
          ref={canvasRef}
          width={GRID_W}
          height={GRID_H}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          style={{ imageRendering: 'pixelated' }}
          className="block aspect-[4/3] w-full cursor-crosshair touch-none select-none"
          aria-label="Kanvas Falling Sand 160x120"
        />
      </div>

      <div className="space-y-3 border-2 border-[var(--border)] bg-[var(--surface)] p-3 shadow-[4px_4px_0px_var(--shadow)]">
        <div className="flex flex-wrap gap-1.5">
          {ELEMENT_TOOLS.map((el) => (
            <button
              key={el.id}
              type="button"
              aria-pressed={tool === el.id}
              onClick={() => setTool(el.id)}
              className={`flex items-center gap-1.5 border-2 border-[var(--border)] px-3 py-1.5 text-xs font-bold ${
                tool === el.id ? 'bg-[#0F172A] text-white' : 'bg-[var(--bg)] text-[var(--ink)]'
              }`}
            >
              <span className="h-3 w-3 border border-[#0F172A]" style={{ backgroundColor: el.swatch }} />
              {el.label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-3 font-mono text-xs text-[var(--ink)]">
          <span>Ukuran Kuas: <strong>{brush}px</strong></span>
          <input type="range" min={1} max={7} value={brush} onChange={(e) => setBrush(Number(e.target.value))} className="flex-1 accent-[#2563EB]" />
        </label>
      </div>
    </div>
  );
}
