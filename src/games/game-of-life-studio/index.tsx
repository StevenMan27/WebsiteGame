import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { ResetIcon } from '../../app/components/Icons';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { updateBestScore } from '../../engine/useStorage';
import { COLS, LifeEngine, ROWS } from './lifeEngine';
import { LIFE_PRESETS } from './presets';
import type { LifePreset } from './presets';

const SLUG = 'game-of-life-studio';

function ageColor(age: number): string {
  if (age <= 2) return '#38BDF8';
  if (age <= 6) return '#2563EB';
  if (age <= 14) return '#1D4ED8';
  if (age <= 30) return '#0EA5E9';
  return '#E0F2FE';
}

export default function GameOfLifeStudio() {
  const { canvasRef, metrics, getContext, clear } = useCanvas();
  const engineRef = useRef<LifeEngine>(new LifeEngine());
  const [running, setRunning] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(10);
  const [wrap, setWrap] = useState<boolean>(true);
  const [stats, setStats] = useState({ gen: 0, pop: 0 });
  const accumRef = useRef<number>(0);
  const drawModeRef = useRef<boolean | null>(null);

  const renderGrid = useCallback(() => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    const w = metrics.width;
    const h = metrics.height;
    const cw = w / COLS;
    const ch = h / ROWS;
    const eng = engineRef.current;

    clear('#070B14');
    ctx.strokeStyle = 'rgba(30,41,59,0.55)';
    ctx.lineWidth = 0.5;
    for (let c = 0; c <= COLS; c += 5) {
      ctx.beginPath(); ctx.moveTo(c * cw, 0); ctx.lineTo(c * cw, h); ctx.stroke();
    }
    for (let r = 0; r <= ROWS; r += 5) {
      ctx.beginPath(); ctx.moveTo(0, r * ch); ctx.lineTo(w, r * ch); ctx.stroke();
    }

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        if (eng.gridA[idx] === 1) {
          ctx.fillStyle = ageColor(eng.ages[idx] ?? 1);
          ctx.fillRect(c * cw + 0.5, r * ch + 0.5, Math.max(1, cw - 1), Math.max(1, ch - 1));
        }
      }
    }
  }, [clear, getContext, metrics.height, metrics.width]);

  useEffect(() => {
    engineRef.current.applyPreset(LIFE_PRESETS[0]!);
    setStats({ gen: engineRef.current.generation, pop: engineRef.current.population });
  }, []);

  useGameLoop((dt) => {
    if (running) {
      accumRef.current += dt;
      const interval = 1 / Math.max(1, Math.min(30, speed));
      if (accumRef.current >= interval) {
        accumRef.current %= interval;
        engineRef.current.step(wrap);
        setStats({ gen: engineRef.current.generation, pop: engineRef.current.population });
        if (engineRef.current.generation % 20 === 0) {
          updateBestScore(SLUG, engineRef.current.generation);
        }
      }
    }
    renderGrid();
  });

  const cellFromPointer = (e: PointerEvent<HTMLCanvasElement>): [number, number] | null => {
    const rect = e.currentTarget.getBoundingClientRect();
    const c = Math.floor(((e.clientX - rect.left) / Math.max(1, rect.width)) * COLS);
    const r = Math.floor(((e.clientY - rect.top) / Math.max(1, rect.height)) * ROWS);
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return null;
    return [r, c];
  };

  const onDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    const pos = cellFromPointer(e);
    if (!pos) return;
    const mode = engineRef.current.getCell(pos[0], pos[1]) === 0;
    drawModeRef.current = mode;
    engineRef.current.setCell(pos[0], pos[1], mode);
    setStats({ gen: engineRef.current.generation, pop: engineRef.current.population });
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (drawModeRef.current === null) return;
    const pos = cellFromPointer(e);
    if (!pos) return;
    engineRef.current.setCell(pos[0], pos[1], drawModeRef.current);
    setStats({ gen: engineRef.current.generation, pop: engineRef.current.population });
  };

  const onUp = (): void => {
    drawModeRef.current = null;
  };

  const loadPreset = (preset: LifePreset): void => {
    engineRef.current.applyPreset(preset);
    setStats({ gen: 0, pop: engineRef.current.population });
    renderGrid();
  };

  const stepOnce = (): void => {
    setRunning(false);
    engineRef.current.step(wrap);
    setStats({ gen: engineRef.current.generation, pop: engineRef.current.population });
    renderGrid();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold tabular-nums text-[var(--ink)]">
        <div className="flex gap-2">
          <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">Gen: {stats.gen}</span>
          <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">Populasi: {stats.pop}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setRunning((v) => !v)}
            className="border-2 border-[var(--border)] bg-[var(--accent)] px-3 py-1 font-bold text-[var(--accent-ink)]"
          >
            {running ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={stepOnce} className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-bold">
            Step +1
          </button>
          <button type="button" onClick={() => { engineRef.current.randomize(); setStats({ gen: 0, pop: engineRef.current.population }); }} className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-bold">
            Random
          </button>
          <button type="button" onClick={() => { engineRef.current.clear(); setStats({ gen: 0, pop: 0 }); }} className="flex items-center gap-1 border-2 border-[var(--border)] bg-[#FEE2E2] px-3 py-1 font-bold text-[#991B1B]">
            <ResetIcon className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
      </div>

      <div className="overflow-hidden border-2 border-[var(--border)] bg-[#070B14] shadow-[4px_4px_0px_var(--shadow)]" style={{ aspectRatio: `${COLS} / ${ROWS}` }}>
        <canvas
          ref={canvasRef}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className="block h-full w-full cursor-crosshair touch-none select-none"
          aria-label="Grid Conway's Game of Life 80x50"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-xs text-[var(--ink)]">
        <label className="flex items-center gap-2">
          <span>Kecepatan: <strong>{speed} gen/s</strong></span>
          <input type="range" min={1} max={30} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="accent-[#2563EB]" />
        </label>
        <button
          type="button"
          aria-pressed={wrap}
          onClick={() => setWrap((w) => !w)}
          className={`border-2 border-[var(--border)] px-3 py-1 font-bold ${wrap ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--bg)]'}`}
        >
          Wrap-Around: {wrap ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {LIFE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => loadPreset(preset)}
            className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--ink)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}
