import { renderAndExportPng } from '../../engine/exportCanvasPng';

export type PixelTool = 'pencil' | 'eraser' | 'fill' | 'dropper';
export type GridDim = 16 | 32;
export type PixelFrame = string[]; // '' = transparan, otherwise hex color

export const MAX_FRAMES = 12;
export const MAX_HISTORY = 20;

export const PALETTE_24: readonly string[] = [
  '#0F172A', '#334155', '#64748B', '#CBD5E1', '#FFFFFF', '#78350F',
  '#B45309', '#F59E0B', '#FACC15', '#FEF08A', '#DC2626', '#EF4444',
  '#F97316', '#FB7185', '#EC4899', '#A855F7', '#6366F1', '#1D4ED8',
  '#2563EB', '#0EA5E9', '#38BDF8', '#0D9488', '#16A34A', '#4ADE80',
];

export function createBlankFrame(size: GridDim): PixelFrame {
  return new Array<string>(size * size).fill('');
}

export function cloneFrame(frame: PixelFrame): PixelFrame {
  return [...frame];
}

export function resizeFrame(frame: PixelFrame, oldSize: GridDim, newSize: GridDim): PixelFrame {
  const next = createBlankFrame(newSize);
  const copy = Math.min(oldSize, newSize);
  for (let r = 0; r < copy; r++) {
    for (let c = 0; c < copy; c++) {
      next[r * newSize + c] = frame[r * oldSize + c] ?? '';
    }
  }
  return next;
}

/**
 * Flood-fill iteratif berbasis array stack (bebas rekursi / anti stack-overflow).
 */
export function floodFillIterative(
  frame: PixelFrame,
  size: GridDim,
  startR: number,
  startC: number,
  fillColor: string,
): PixelFrame {
  const startIdx = startR * size + startC;
  const targetColor = frame[startIdx] ?? '';
  if (targetColor === fillColor) return frame;

  const next = cloneFrame(frame);
  const stack: [number, number][] = [[startR, startC]];
  const visited = new Uint8Array(size * size);
  let guard = 0;
  const maxIter = size * size * 2;

  while (stack.length > 0 && guard < maxIter) {
    guard += 1;
    const item = stack.pop()!;
    const r = item[0];
    const c = item[1];
    if (r < 0 || r >= size || c < 0 || c >= size) continue;
    const idx = r * size + c;
    if (visited[idx]) continue;
    visited[idx] = 1;
    if ((next[idx] ?? '') !== targetColor) continue;
    next[idx] = fillColor;
    stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
  }
  return next;
}

export async function exportSingleFramePng(frame: PixelFrame, size: GridDim): Promise<void> {
  const scale = size === 16 ? 16 : 8;
  const px = size * scale;
  await renderAndExportPng(px, px, `pixel-frame-${size}x${size}`, (ctx) => {
    ctx.clearRect(0, 0, px, px);
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const col = frame[r * size + c];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(c * scale, r * scale, scale, scale);
      }
    }
  });
}

export async function exportSpritesheetPng(frames: readonly PixelFrame[], size: GridDim): Promise<void> {
  const scale = size === 16 ? 8 : 4;
  const framePx = size * scale;
  const totalW = Math.max(1, frames.length) * framePx;
  await renderAndExportPng(totalW, framePx, `spritesheet-${frames.length}f`, (ctx) => {
    ctx.clearRect(0, 0, totalW, framePx);
    frames.forEach((frame, fi) => {
      const offsetX = fi * framePx;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const col = frame[r * size + c];
          if (!col) continue;
          ctx.fillStyle = col;
          ctx.fillRect(offsetX + c * scale, r * scale, scale, scale);
        }
      }
    });
  });
}
