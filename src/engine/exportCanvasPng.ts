/**
 * Client-side PNG export helper using canvas.toBlob and immediate Object URL cleanup.
 */

import { sanitizeUserText } from './security';

const SAFE_FILENAME_PATTERN = /[^a-z0-9-_]+/g;

export function sanitizeExportFilename(rawName: string, fallback = 'export'): string {
  const cleaned = sanitizeUserText(rawName, 64)
    .toLowerCase()
    .replace(SAFE_FILENAME_PATTERN, '-')
    .replace(/^-+|-+$/g, '');
  const base = cleaned.length > 0 ? cleaned : fallback;
  return base.endsWith('.png') ? base : `${base}.png`;
}

export async function exportCanvasToPng(
  canvas: HTMLCanvasElement,
  filename: string
): Promise<boolean> {
  const safeName = sanitizeExportFilename(filename, 'playground-capture');
  const blob = await new Promise<Blob | null>((resolve) => {
    try {
      canvas.toBlob((result) => resolve(result), 'image/png');
    } catch {
      resolve(null);
    }
  });
  if (!blob) return false;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = safeName;
  anchor.rel = 'noopener';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Defer revoke slightly so mobile Safari finishes initiating the download stream.
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 250);
  return true;
}

export async function renderAndExportPng(
  width: number,
  height: number,
  filename: string,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): Promise<boolean> {
  const safeW = Math.max(1, Math.min(4096, Math.round(width)));
  const safeH = Math.max(1, Math.min(4096, Math.round(height)));
  const canvas = document.createElement('canvas');
  canvas.width = safeW;
  canvas.height = safeH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  draw(ctx, safeW, safeH);
  return exportCanvasToPng(canvas, filename);
}

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}
