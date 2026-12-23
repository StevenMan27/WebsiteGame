import { useCallback, useEffect, useRef, useState } from 'react';
import { DownloadIcon, ResetIcon, TrashIcon } from '../../app/components/Icons';
import { useAppContext } from '../../app/components/AppContext';
import { sanitizeUserText } from '../../engine/security';
import { useSound } from '../../engine/useSound';
import { updateBestScore } from '../../engine/useStorage';
import { PixelGridCanvas } from './PixelGridCanvas';
import {
  MAX_FRAMES, MAX_HISTORY, PALETTE_24, cloneFrame, createBlankFrame,
  exportSingleFramePng, exportSpritesheetPng, floodFillIterative, resizeFrame,
} from './logic';
import type { GridDim, PixelFrame, PixelTool } from './logic';

const SLUG = 'pixel-canvas-animator';
const HEX_RE = /^#[0-9A-Fa-f]{6}$/;
const TOOL_BTN = 'min-h-[44px] min-w-[44px] touch-manipulation rounded-xl border px-3 text-xs font-semibold shadow-[var(--shadow-sm)] transition-colors duration-150 ease-[var(--ease-out-expo)] disabled:opacity-45';
const TOOLS = [['pencil', 'Pensil'], ['eraser', 'Hapus'], ['fill', 'Ember'], ['dropper', 'Pipet']] as const;
const MODE_BTN = 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)]';
const ACTIVE_BTN = 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]';

export default function PixelCanvasAnimator() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [size, setSize] = useState<GridDim>(16);
  const [frames, setFrames] = useState<PixelFrame[]>(() => [createBlankFrame(16)]);
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [tool, setTool] = useState<PixelTool>('pencil');
  const [color, setColor] = useState<string>('#2563EB');
  const [mirrorX, setMirrorX] = useState<boolean>(false);
  const [onionSkin, setOnionSkin] = useState<boolean>(true);
  const [fps, setFps] = useState<number>(6);
  const [previewIdx, setPreviewIdx] = useState<number>(0);
  const [undoStack, setUndoStack] = useState<PixelFrame[]>([]);
  const [redoStack, setRedoStack] = useState<PixelFrame[]>([]);
  const [tabHidden, setTabHidden] = useState<boolean>(() => (typeof document !== 'undefined' ? document.hidden : false));
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokeSavedRef = useRef<boolean>(false);

  const activeFrame = frames[activeIdx] ?? createBlankFrame(size);
  const prevFrame = activeIdx > 0 ? (frames[activeIdx - 1] ?? null) : null;
  const previewRunning = !reducedMotion && !tabHidden;
  const toolLabel = TOOLS.find(([id]) => id === tool)?.[1] ?? tool;

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    if (!previewRunning) return;
    const id = window.setInterval(() => {
      setPreviewIdx((i) => (i + 1) % Math.max(1, frames.length));
    }, Math.round(1000 / Math.max(2, Math.min(15, fps))));
    return () => window.clearInterval(id);
  }, [fps, frames.length, previewRunning]);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const shownIdx = reducedMotion ? activeIdx : previewIdx % frames.length;
    const frame = frames[shownIdx] ?? activeFrame;
    const px = 96;
    canvas.width = px;
    canvas.height = px;
    ctx.clearRect(0, 0, px, px);
    const cell = px / size;
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        const col = frame[r * size + c];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(c * cell, r * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }, [activeFrame, activeIdx, frames, previewIdx, reducedMotion, size]);

  const pushUndo = useCallback((snapshot: PixelFrame) => {
    setUndoStack((prev) => [...prev.slice(-(MAX_HISTORY - 1)), cloneFrame(snapshot)]);
    setRedoStack([]);
  }, []);

  const paintCell = useCallback((r: number, c: number, isStart: boolean) => {
    if (tool === 'dropper') {
      const picked = activeFrame[r * size + c];
      if (picked) { setColor(picked); setTool('pencil'); sound.click(); }
      return;
    }
    if (tool === 'fill' && isStart) {
      pushUndo(activeFrame);
      const filled = floodFillIterative(activeFrame, size, r, c, color);
      setFrames((prev) => prev.map((f, i) => (i === activeIdx ? filled : f)));
      sound.tone({ frequency: 520, durationSec: 0.04, volume: 0.03, type: 'triangle' });
      return;
    }
    if (isStart && !strokeSavedRef.current) {
      pushUndo(activeFrame);
      strokeSavedRef.current = true;
    }
    const nextColor = tool === 'eraser' ? '' : color;
    setFrames((prev) =>
      prev.map((f, i) => {
        if (i !== activeIdx) return f;
        const copy = cloneFrame(f);
        copy[r * size + c] = nextColor;
        if (mirrorX) copy[r * size + (size - 1 - c)] = nextColor;
        return copy;
      }),
    );
  }, [activeFrame, activeIdx, color, mirrorX, pushUndo, size, sound, tool]);

  const undo = (): void => {
    const last = undoStack[undoStack.length - 1];
    if (!last) return;
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s.slice(-(MAX_HISTORY - 1)), cloneFrame(activeFrame)]);
    setFrames((prev) => prev.map((f, i) => (i === activeIdx ? last : f)));
    sound.click();
  };

  const redo = (): void => {
    const next = redoStack[redoStack.length - 1];
    if (!next) return;
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s.slice(-(MAX_HISTORY - 1)), cloneFrame(activeFrame)]);
    setFrames((prev) => prev.map((f, i) => (i === activeIdx ? next : f)));
    sound.click();
  };

  const addFrame = (duplicate: boolean): void => {
    if (frames.length >= MAX_FRAMES) return;
    const nextFrame = duplicate ? cloneFrame(activeFrame) : createBlankFrame(size);
    const nextFrames = [...frames, nextFrame];
    setFrames(nextFrames);
    setActiveIdx(nextFrames.length - 1);
    updateBestScore(SLUG, nextFrames.length);
    sound.click();
  };

  const deleteFrame = (): void => {
    if (frames.length <= 1) return;
    setFrames(frames.filter((_, i) => i !== activeIdx));
    setActiveIdx(Math.max(0, activeIdx - 1));
    sound.click();
  };

  const changeSize = (nextSize: GridDim): void => {
    if (nextSize === size) return;
    setFrames((prev) => prev.map((f) => resizeFrame(f, size, nextSize)));
    setSize(nextSize);
    setUndoStack([]);
    setRedoStack([]);
    sound.click();
  };

  const clearFrame = (): void => {
    pushUndo(activeFrame);
    setFrames((prev) => prev.map((f, i) => (i === activeIdx ? createBlankFrame(size) : f)));
    sound.click();
  };

  const onColorInput = (raw: string): void => {
    const next = sanitizeUserText(raw, 7);
    if (!HEX_RE.test(next)) return;
    setColor(next);
    setTool('pencil');
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-sm)]">
        {([16, 32] as const).map((dim) => (
          <button key={dim} type="button" aria-pressed={size === dim} onClick={() => changeSize(dim)}
            className={`${TOOL_BTN} font-mono ${size === dim ? ACTIVE_BTN : MODE_BTN}`}>{dim}x{dim}</button>
        ))}
        {TOOLS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tool === id} onClick={() => setTool(id)}
            className={`${TOOL_BTN} ${tool === id ? 'border-[#0F172A] bg-[#0F172A] text-white' : MODE_BTN}`}>{label}</button>
        ))}
        <button type="button" aria-pressed={mirrorX} onClick={() => setMirrorX((v) => !v)}
          className={`${TOOL_BTN} ${mirrorX ? 'border-[#047857] bg-[#047857] text-white' : MODE_BTN}`}>Mirror X</button>
        <button type="button" disabled={undoStack.length === 0} onClick={undo} className={`${TOOL_BTN} border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]`}>Undo</button>
        <button type="button" disabled={redoStack.length === 0} onClick={redo} className={`${TOOL_BTN} border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]`}>Redo</button>
        <button type="button" onClick={clearFrame} className={`${TOOL_BTN} inline-flex items-center gap-1 border-[#DC2626]/30 bg-[#FEE2E2] text-[#991B1B]`}>
          <ResetIcon className="h-3.5 w-3.5" /> Bersihkan
        </button>
      </div>

      <p role="status" aria-live="polite" className="font-mono text-xs text-[var(--text-secondary)]">
        Frame F{activeIdx + 1} dari {frames.length}. Alat: {toolLabel}. Preview: {previewRunning ? 'berjalan' : reducedMotion ? 'dijeda karena gerak dikurangi' : 'dijeda saat tab tersembunyi'}.
      </p>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[auto_1fr]">
        <PixelGridCanvas
          size={size}
          frame={activeFrame}
          prevFrame={prevFrame}
          onionSkin={onionSkin}
          onStrokeStart={(r, c) => paintCell(r, c, true)}
          onStrokeMove={(r, c) => paintCell(r, c, false)}
          onStrokeEnd={() => { strokeSavedRef.current = false; }}
        />

        <div className="space-y-4">
          <section className="space-y-2.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold uppercase text-[var(--text-secondary)]">Palet 24 Warna</span>
              <input type="color" value={color} onChange={(e) => onColorInput(e.target.value)} aria-label="Pilih warna bebas" className="h-11 w-12 min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-lg border border-[var(--border-strong)] bg-transparent p-0.5" />
            </div>
            <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8">
              {PALETTE_24.map((hex) => (
                <button key={hex} type="button" aria-label={`Warna ${hex}`} aria-pressed={color === hex}
                  onClick={() => { setColor(hex); setTool('pencil'); }}
                  className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-lg border transition-transform duration-150 ease-[var(--ease-out-expo)] active:scale-95 ${color === hex ? 'border-white ring-2 ring-[var(--accent)]' : 'border-black/20'}`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </section>

          <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)]">
            <canvas ref={previewCanvasRef} role="img" className="h-24 w-24 rounded-xl border border-[var(--border-strong)] bg-white" style={{ imageRendering: 'pixelated' }} aria-label="Preview animasi" />
            <div className="flex-1 space-y-2.5 font-mono text-xs text-[var(--text-primary)]">
              <label className="block">
                <div className="mb-1 flex justify-between"><span>FPS Preview</span><strong>{fps} FPS</strong></div>
                <input type="range" min={2} max={15} value={fps} aria-label="Kecepatan FPS preview" onChange={(e) => setFps(Number(e.target.value))} className="min-h-[44px] w-full touch-manipulation cursor-pointer accent-[#2563EB]" />
              </label>
              <button type="button" aria-pressed={onionSkin} onClick={() => setOnionSkin((v) => !v)} className={`${TOOL_BTN} ${onionSkin ? ACTIVE_BTN : MODE_BTN}`}>
                Onion Skin: {onionSkin ? 'ON' : 'OFF'}
              </button>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => { void exportSingleFramePng(activeFrame, size); sound.success(); }} className={`${TOOL_BTN} inline-flex items-center gap-1.5 border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]`}>
                  <DownloadIcon className="h-3.5 w-3.5" /> Frame PNG
                </button>
                <button type="button" onClick={() => { void exportSpritesheetPng(frames, size); sound.success(); }} className={`${TOOL_BTN} inline-flex items-center gap-1.5 border-[#0F172A] bg-[#0F172A] text-white`}>
                  <DownloadIcon className="h-3.5 w-3.5" /> Spritesheet
                </button>
              </div>
            </div>
          </section>

          <section className="space-y-2.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase text-[var(--text-secondary)]">Timeline ({frames.length}/{MAX_FRAMES})</span>
              <div className="flex gap-1.5">
                <button type="button" disabled={frames.length >= MAX_FRAMES} onClick={() => addFrame(false)} className={`${TOOL_BTN} ${MODE_BTN}`}>+ Baru</button>
                <button type="button" disabled={frames.length >= MAX_FRAMES} onClick={() => addFrame(true)} className={`${TOOL_BTN} ${MODE_BTN}`}>Duplikat</button>
                <button type="button" disabled={frames.length <= 1} onClick={deleteFrame} aria-label="Hapus frame" className={`${TOOL_BTN} inline-flex items-center justify-center border-[#DC2626]/30 bg-[#FEE2E2] text-[#991B1B]`}>
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {frames.map((_, i) => (
                <button key={i} type="button" aria-pressed={i === activeIdx} onClick={() => setActiveIdx(i)}
                  className={`${TOOL_BTN} font-mono ${i === activeIdx ? ACTIVE_BTN : MODE_BTN}`}>F{i + 1}</button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
