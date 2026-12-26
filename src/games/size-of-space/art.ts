import type { ArtId } from './scaleData';
import { PAINTERS } from './shapes';

type Ctx = CanvasRenderingContext2D;

export function makeImage(src: string): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  return img;
}

export function drawCoverImage(ctx: Ctx, img: HTMLImageElement | null, size: number): boolean {
  if (!img || !img.complete || img.naturalWidth === 0) return false;
  // The cover has black corners; screen blending lets the stars and horizon show through them.
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.drawImage(img, -size / 2, -size / 2, size, size);
  ctx.restore();
  return true;
}

const HORIZON: Partial<Record<ArtId, [string, string]>> = {
  dust: ['#05060A', '#1C1612'],
  hair: ['#05060A', '#19130F'],
  sand: ['#05060A', '#1D1A14'],
  ant: ['#05060A', '#16140F'],
  rice: ['#05060A', '#1C1B12'],
  coin: ['#05060A', '#1D1A0E'],
  ball: ['#05060A', '#0F172A'],
  human: ['#05060A', '#10202E'],
  tree: ['#05060A', '#0F2118'],
  iss: ['#05060A', '#0C1322'],
  stadium: ['#05060A', '#0D1F14'],
  tower: ['#05060A', '#10142A'],
  mountain: ['#05060A', '#1C1814'],
  city: ['#05060A', '#0F1622'],
  island: ['#05060A', '#0C1B26'],
  map: ['#05060A', '#0B1A22'],
  earth: ['#05060A', '#0A1224'],
  jupiter: ['#05060A', '#20160C'],
  saturn: ['#05060A', '#1E180C'],
  moon: ['#05060A', '#16151A'],
  sun: ['#05060A', '#241805'],
  orbit: ['#05060A', '#0B1324'],
  solar: ['#05060A', '#0D1226'],
  lightyear: ['#05060A', '#151124'],
  proxima: ['#05060A', '#21101C'],
  nebula: ['#05060A', '#21122B'],
  galaxy: ['#05060A', '#161A3C'],
  spiral: ['#05060A', '#151833'],
  cluster: ['#05060A', '#171433'],
  universe: ['#05060A', '#0D0B24'],
};

// Solid backdrop plus a faint horizon band that hints at the size of the scene (canvas CSS pixels).
export function paintHorizon(ctx: Ctx, art: ArtId, w: number, h: number): void {
  const pair = HORIZON[art];
  if (!pair) return;
  const [base, horizon] = pair;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  const y = h * 0.8;
  ctx.fillStyle = horizon;
  ctx.fillRect(0, y, w, h - y);
  ctx.fillStyle = 'rgb(255 255 255 / 0.1)';
  ctx.fillRect(0, y, w, 1);
}

export function drawArt(ctx: Ctx, art: ArtId, r: number, photo: HTMLImageElement | null): void {
  if (art === 'earth' && drawCoverImage(ctx, photo, r * 1.86)) return;
  PAINTERS[art](ctx, r);
}

// Stars live in normalised space; the camera offset (in light years) shifts each layer differently.
export function makeStars(count: number, seed: number): Float32Array {
  const stars = new Float32Array(count * 5);
  let s = seed;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = 0; i < count; i += 1) {
    const o = i * 5;
    stars[o] = rnd();
    stars[o + 1] = rnd();
    stars[o + 2] = Math.floor(rnd() * 3);
    stars[o + 3] = 0.6 + rnd() * 1.2;
    stars[o + 4] = 0.35 + rnd() * 0.6;
  }
  return stars;
}

export function drawStars(ctx: Ctx, stars: Float32Array, cam: number, w: number, h: number, reduced: boolean): void {
  ctx.fillStyle = '#F5F1EA';
  for (let i = 0; i < stars.length; i += 5) {
    const depth = (stars[i + 2] ?? 0) + 1;
    const alpha = stars[i + 4] ?? 0.5;
    if (reduced) {
      ctx.globalAlpha = alpha;
      ctx.fillRect((stars[i] ?? 0) * w, (stars[i + 1] ?? 0) * h, 1.2, 1.2);
      continue;
    }
    const x = ((((stars[i] ?? 0) + cam * 0.004 * depth) % 1) + 1) % 1;
    const y = ((((stars[i + 1] ?? 0) + cam * 0.012 * depth) % 1) + 1) % 1;
    ctx.globalAlpha = alpha * (0.55 + depth * 0.15);
    ctx.fillRect(x * w, y * h, stars[i + 3] ?? 1, stars[i + 3] ?? 1);
  }
  ctx.globalAlpha = 1;
}
