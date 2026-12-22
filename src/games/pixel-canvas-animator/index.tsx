import { useCallback, useEffect, useRef, useState } from 'react';
import { DownloadIcon, ResetIcon, TrashIcon } from '../../app/components/Icons';
import { useSound } from '../../engine/useSound';
import { updateBestScore } from '../../engine/useStorage';
import { PixelGridCanvas } from './PixelGridCanvas';
import {
  MAX_FRAMES,
  MAX_HISTORY,
  PALETTE_24,
  cloneFrame,
  createBlankFrame,
  exportSingleFramePng,
  exportSpritesheetPng,
  floodFillIterative,
  resizeFrame,
} from './logic';
import type { GridDim, PixelFrame, PixelTool } from './logic';

const SLUG = 'pixel-canvas-animator';

export default function PixelCanvasAnimator() {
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
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokeSavedRef = useRef<boolean>(false);

  const activeFrame = frames[activeIdx] ?? createBlankFrame(size);
  const prevFrame = activeIdx > 0 ? (frames[activeIdx - 1] ?? null) : null;

  useEffect(() => {
    const id = window.setInterval(() => {
      setPreviewIdx((i) => (i + 1) % Math.max(1, frames.length));
    }, Math.round(1000 / Math.max(2, Math.min(15, fps))));
    return () => window.clearInterval(id);
  }, [fps, frames.length]);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const frame = frames[previewIdx % frames.length] ?? activeFrame;
    const px = 96;
    canvas.width = px;
    canvas.height = px;
    ctx.clearRect(0, 0, px, px);
    const cell = px / size;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const col = frame[r * size + c];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(c * cell, r * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }, [activeFrame, frames, previewIdx, size]);

  const pushUndo = useCallback((snapshot: PixelFrame) => {
    setUndoStack((prev) => [...prev.slice(-(MAX_HISTORY - 1)), cloneFrame(snapshot)]);
    setRedoStack([]);
  }, []);

  const paintCell = useCallback((r: number, c: number, isStart: boolean) => {
    if (tool === 'dropper') {
      const picked = activeFrame[r * size + c];
      if (picked) {
        setColor(picked);
        setTool('pencil');
        sound.click();
      }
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
        if (mirrorX) {
          copy[r * size + (size - 1 - c)] = nextColor;
        }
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
    const next = frames.filter((_, i) => i !== activeIdx);
    setFrames(next);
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

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        {([16, 32] as const).map((dim) => (
          <button
            key={dim}
            type="button"
            aria-pressed={size === dim}
            onClick={() => changeSize(dim)}
            className={`border-2 border-[var(--border)] px-3 py-1.5 font-mono text-xs font-bold ${
              size === dim ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--surface)] text-[var(--ink)]'
            }`}
          >
            {dim}x{dim}
          </button>
        ))}
        {([
          ['pencil', 'Pensil'], ['eraser', 'Hapus'], ['fill', 'Ember'], ['dropper', 'Pipet'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tool === id}
            onClick={() => setTool(id)}
            className={`border-2 border-[var(--border)] px-3 py-1.5 text-xs font-bold ${
              tool === id ? 'bg-[#0F172A] text-white' : 'bg-[var(--surface)] text-[var(--ink)]'
            }`}
          >
            {label}
          </button>
        ))}
        <button type="button" aria-pressed={mirrorX} onClick={() => setMirrorX((v) => !v)} className={`border-2 border-[var(--border)] px-3 py-1.5 text-xs font-bold ${mirrorX ? 'bg-[#16A34A] text-white' : 'bg-[var(--surface)] text-[var(--ink)]'}`}>
          Mirror X
        </button>
        <button type="button" disabled={undoStack.length === 0} onClick={undo} className="border-2 border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--ink)] disabled:opacity-40">Undo</button>
        <button type="button" disabled={redoStack.length === 0} onClick={redo} className="border-2 border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--ink)] disabled:opacity-40">Redo</button>
        <button type="button" onClick={clearFrame} className="flex items-center gap-1 border-2 border-[var(--border)] bg-[#FEE2E2] px-2.5 py-1.5 text-xs font-bold text-[#991B1B]">
          <ResetIcon className="h-3.5 w-3.5" /> Bersihkan
        </button>
      </div>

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
          <section className="space-y-2 border-2 border-[var(--border)] bg-[var(--surface)] p-3 shadow-[4px_4px_0px_var(--shadow)]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase text-[var(--muted)]">Palet 24 Warna</span>
              <input type="color" value={color} onChange={(e) => { setColor(e.target.value); setTool('pencil'); }} aria-label="Pilih warna bebas" className="h-7 w-10 cursor-pointer border-2 border-[var(--border)]" />
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {PALETTE_24.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Warna ${hex}`}
                  onClick={() => { setColor(hex); setTool('pencil'); }}
                  className={`h-7 border-2 ${color === hex ? 'border-[#FACC15] ring-2 ring-[#0F172A]' : 'border-[#0F172A]'}`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </section>

          <section className="flex flex-wrap items-center gap-4 border-2 border-[var(--border)] bg-[var(--surface)] p-3 shadow-[4px_4px_0px_var(--shadow)]">
            <canvas ref={previewCanvasRef} className="h-24 w-24 border-2 border-[var(--border)] bg-white" style={{ imageRendering: 'pixelated' }} aria-label="Preview animasi" />
            <div className="flex-1 space-y-2 font-mono text-xs text-[var(--ink)]">
              <label className="block">
                <div className="flex justify-between"><span>FPS Preview</span><strong>{fps} FPS</strong></div>
                <input type="range" min={2} max={15} value={fps} onChange={(e) => setFps(Number(e.target.value))} className="w-full accent-[#2563EB]" />
              </label>
              <button type="button" aria-pressed={onionSkin} onClick={() => setOnionSkin((v) => !v)} className={`border-2 border-[var(--border)] px-3 py-1 text-xs font-bold ${onionSkin ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--bg)]'}`}>
                Onion Skin: {onionSkin ? 'ON' : 'OFF'}
              </button>
              <div className="flex flex-wrap gap-2 pt-1">
                <button type="button" onClick={() => { void exportSingleFramePng(activeFrame, size); sound.success(); }} className="flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--accent)] px-2.5 py-1 text-xs font-bold text-[var(--accent-ink)]">
                  <DownloadIcon className="h-3.5 w-3.5" /> Frame PNG
                </button>
                <button type="button" onClick={() => { void exportSpritesheetPng(frames, size); sound.success(); }} className="flex items-center gap-1 border-2 border-[var(--border)] bg-[#0F172A] px-2.5 py-1 text-xs font-bold text-white">
                  <DownloadIcon className="h-3.5 w-3.5" /> Spritesheet
                </button>
              </div>
            </div>
          </section>

          <section className="space-y-2 border-2 border-[var(--border)] bg-[var(--surface)] p-3 shadow-[4px_4px_0px_var(--shadow)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold uppercase text-[var(--muted)]">Timeline ({frames.length}/{MAX_FRAMES})</span>
              <div className="flex gap-1.5">
                <button type="button" disabled={frames.length >= MAX_FRAMES} onClick={() => addFrame(false)} className="border-2 border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs font-bold text-[var(--ink)] disabled:opacity-40">+ Baru</button>
                <button type="button" disabled={frames.length >= MAX_FRAMES} onClick={() => addFrame(true)} className="border-2 border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs font-bold text-[var(--ink)] disabled:opacity-40">Duplikat</button>
                <button type="button" disabled={frames.length <= 1} onClick={deleteFrame} aria-label="Hapus frame" className="border-2 border-[var(--border)] bg-[#FEE2E2] px-2 py-1 text-xs font-bold text-[#991B1B] disabled:opacity-40">
                  <TrashIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {frames.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveIdx(i)}
                  className={`border-2 border-[var(--border)] px-3 py-1.5 font-mono text-xs font-bold ${
                    i === activeIdx ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--bg)] text-[var(--ink)]'
                  }`}
                >
                  F{i + 1}
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
