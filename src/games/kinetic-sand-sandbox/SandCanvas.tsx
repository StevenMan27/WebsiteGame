import { useCallback, useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useCanvas } from '../../engine/canvas';
import { useGameLoop } from '../../engine/loop';
import { createFpsMonitor } from '../../engine/perf';
import { countCells, makeNoise, paintSegment, stepGrid } from './sim';
import { BG_RGB, CELL_RGB, GRID_H, GRID_W } from './types';
import type { ElementDef, SandStats } from './types';

const STEP = 1 / 60;

export interface SandCanvasProps {
  gridRef: RefObject<Uint8Array>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  selected: ElementDef;
  erase: boolean;
  brush: number;
  paused: boolean;
  calm: boolean;
  onStats: (stats: SandStats) => void;
  onCursor: (x: number, y: number, visible: boolean) => void;
  onFps: (fps: number) => void;
}

function buildImage(): ImageData | null {
  if (typeof document === 'undefined') return null;
  const ctx = document.createElement('canvas').getContext('2d');
  return ctx ? ctx.createImageData(GRID_W, GRID_H) : null;
}

function makeOffscreen(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = GRID_W;
  canvas.height = GRID_H;
  return canvas;
}

export function SandCanvas(props: SandCanvasProps) {
  const { gridRef, canvasRef, selected, erase, brush, paused, calm, onStats, onCursor, onFps } = props;
  const imageRef = useRef<ImageData | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const noiseRef = useRef<Uint8Array | null>(null);
  const paintRef = useRef<{ active: boolean; x: number; y: number; erase: boolean }>({ active: false, x: 0, y: 0, erase: false });
  const cursorRef = useRef<{ x: number; y: number; show: boolean }>({ x: GRID_W / 2, y: GRID_H / 2, show: false });
  const frameRef = useRef(0);
  const accRef = useRef(0);
  const statTick = useRef(0);
  const fpsRef = useRef(createFpsMonitor());
  const valueRef = useRef(selected.code);
  const eraseRef = useRef(erase);
  const brushRef = useRef(brush);
  const calmRef = useRef(calm);
  const statsRef = useRef(onStats);
  const fpsCbRef = useRef(onFps);
  const cursorCbRef = useRef(onCursor);

  valueRef.current = selected.code;
  eraseRef.current = erase;
  brushRef.current = brush;
  calmRef.current = calm;
  statsRef.current = onStats;
  fpsCbRef.current = onFps;
  cursorCbRef.current = onCursor;
  if (!imageRef.current) imageRef.current = buildImage();
  if (!offscreenRef.current) offscreenRef.current = makeOffscreen();
  if (!noiseRef.current) noiseRef.current = makeNoise();

  useCanvas(canvasRef, () => undefined);

  const toCell = useCallback((clientX: number, clientY: number): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.floor(((clientX - rect.left) / Math.max(1, rect.width)) * GRID_W),
      y: Math.floor(((clientY - rect.top) / Math.max(1, rect.height)) * GRID_H),
    };
  }, [canvasRef]);

  const paintCell = useCallback((x: number, y: number, forceErase: boolean) => {
    const value = forceErase || eraseRef.current ? 0 : valueRef.current;
    paintSegment(gridRef.current, x, y, x, y, Math.max(1, brushRef.current), value);
    cursorRef.current = { x, y, show: true };
    cursorCbRef.current(x, y, true);
  }, [gridRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0 && event.button !== 2) return;
      event.preventDefault();
      const point = toCell(event.clientX, event.clientY);
      const eraseNow = event.button === 2 || event.shiftKey || eraseRef.current;
      paintRef.current = { active: true, x: point.x, y: point.y, erase: eraseNow };
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Capture can fail if the pointer was already released.
      }
      paintCell(point.x, point.y, eraseNow);
    };
    const onMove = (event: PointerEvent) => {
      const point = toCell(event.clientX, event.clientY);
      if (!paintRef.current.active) {
        cursorRef.current = { x: point.x, y: point.y, show: event.pointerType !== 'touch' };
        cursorCbRef.current(point.x, point.y, event.pointerType !== 'touch');
        return;
      }
      const drag = paintRef.current;
      const value = drag.erase || eraseRef.current ? 0 : valueRef.current;
      paintSegment(gridRef.current, drag.x, drag.y, point.x, point.y, Math.max(1, brushRef.current), value);
      drag.x = point.x;
      drag.y = point.y;
      cursorRef.current = { x: point.x, y: point.y, show: true };
      cursorCbRef.current(point.x, point.y, true);
    };
    const stop = () => {
      paintRef.current.active = false;
    };
    const onLeave = () => {
      cursorRef.current = { x: cursorRef.current.x, y: cursorRef.current.y, show: false };
      cursorCbRef.current(cursorRef.current.x, cursorRef.current.y, false);
    };
    const onContext = (event: Event) => event.preventDefault();
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('contextmenu', onContext);
    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', stop);
      canvas.removeEventListener('pointercancel', stop);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('contextmenu', onContext);
    };
  }, [canvasRef, gridRef, paintCell, toCell]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.closest('button') || target.closest('input') || target.closest('dialog'))) return;
      const cursor = cursorRef.current;
      const move = (dx: number, dy: number) => {
        const nx = Math.min(GRID_W - 1, Math.max(0, cursor.x + dx));
        const ny = Math.min(GRID_H - 1, Math.max(0, cursor.y + dy));
        cursorRef.current = { x: nx, y: ny, show: true };
        cursorCbRef.current(nx, ny, true);
      };
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        move(0, -2);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        move(0, 2);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        move(-2, 0);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        move(2, 0);
      } else if (event.key === ' ') {
        event.preventDefault();
        paintCell(cursor.x, cursor.y, event.shiftKey);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paintCell]);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const image = imageRef.current;
    const offscreen = offscreenRef.current;
    if (!canvas || !ctx || !image || !offscreen) return;
    const data = image.data;
    const grid = gridRef.current;
    const frame = frameRef.current;
    const dim = calmRef.current;
    for (let i = 0; i < grid.length; i += 1) {
      const cell = grid[i] ?? 0;
      const base = CELL_RGB[cell] ?? BG_RGB;
      const p = i * 4;
      let r = base[0];
      let g = base[1];
      let b = base[2];
      if (cell === 3 || cell === 10) {
        const flicker = dim ? 0 : ((i * 7 + frame * 5) % 24) - 12;
        r = Math.min(255, r + flicker);
        g = Math.max(0, Math.min(255, g + flicker / 2));
      } else if (cell === 2) {
        const ripple = dim ? 0 : ((i + frame) % 9) - 4;
        b = Math.min(255, b + ripple);
      }
      data[p] = r;
      data[p + 1] = g;
      data[p + 2] = b;
      data[p + 3] = 255;
    }
    const offCtx = offscreen.getContext('2d');
    if (!offCtx) return;
    offCtx.putImageData(image, 0, 0);
    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(offscreen, 0, 0, w, h);
    const cursor = cursorRef.current;
    if (cursor.show) {
      const cw = w / GRID_W;
      const ch = h / GRID_H;
      const size = Math.max(1, brushRef.current) * 2 + 1;
      ctx.strokeStyle = 'rgba(253, 251, 247, 0.85)';
      ctx.lineWidth = Math.max(1, w / 400);
      ctx.strokeRect((cursor.x - brushRef.current) * cw, (cursor.y - brushRef.current) * ch, size * cw, size * ch);
    }
  }, [canvasRef, gridRef]);

  useGameLoop(
    (dt) => {
      const fps = fpsRef.current.sample(dt).fps;
      accRef.current = Math.min(accRef.current + dt, STEP * 4);
      const noise = noiseRef.current;
      if (noise) {
        while (accRef.current >= STEP) {
          stepGrid(gridRef.current, noise, frameRef.current, calmRef.current);
          frameRef.current += 1;
          accRef.current -= STEP;
        }
      }
      statTick.current += dt;
      if (statTick.current >= 0.5) {
        statTick.current = 0;
        statsRef.current(countCells(gridRef.current));
        fpsCbRef.current(Math.round(fps));
      }
      render();
    },
    { paused },
  );

  return <canvas ref={canvasRef} className="sand-canvas" aria-hidden="true" />;
}
