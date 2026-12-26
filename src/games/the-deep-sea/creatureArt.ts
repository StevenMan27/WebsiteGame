import { TAU } from '../../engine/math';
import type { ArtKey } from './seaData';

// Base silhouette size in CSS pixels per art key.
const SIZE: Record<ArtKey, number> = {
  whale: 86,
  shark: 74,
  fish: 34,
  turtle: 40,
  jelly: 40,
  squid: 52,
  angler: 38,
  worm: 46,
  snail: 30,
  eel: 58,
  shrimp: 32,
  tripod: 30,
  anemone: 34,
};

export function artSize(art: ArtKey): number {
  return SIZE[art];
}

const GLOW: Partial<Record<ArtKey, string>> = {
  angler: 'rgba(120, 255, 210, 0.34)',
  jelly: 'rgba(170, 226, 255, 0.26)',
  snail: 'rgba(255, 214, 140, 0.24)',
  shrimp: 'rgba(255, 170, 130, 0.22)',
};

interface Ink {
  body: string;
  ink: string;
  glow: string;
}

// Near the sunlit surface silhouettes read better dark; below the twilight they turn pale.
const LIT: Ink = { body: '#0b2a3f', ink: '#eaf6ff', glow: '0, 0, 0' };
const PALE: Ink = { body: '#d3e9f4', ink: '#06131d', glow: '120, 230, 255' };

function ell(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  ctx.fill();
}

function poly(ctx: CanvasRenderingContext2D, pts: readonly number[]): void {
  ctx.beginPath();
  for (let i = 0; i + 1 < pts.length; i += 2) {
    const px = pts[i] ?? 0;
    const py = pts[i + 1] ?? 0;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function strokePath(ctx: CanvasRenderingContext2D, pts: readonly number[], width: number): void {
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1, width);
  ctx.beginPath();
  for (let i = 0; i + 1 < pts.length; i += 2) {
    const px = pts[i] ?? 0;
    const py = pts[i + 1] ?? 0;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

function tentacles(ctx: CanvasRenderingContext2D, s: number, count: number, t: number, reach: number, body: string): void {
  ctx.strokeStyle = body;
  for (let i = 0; i < count; i += 1) {
    const spread = (i / Math.max(1, count - 1) - 0.5) * 1.5;
    const sway = Math.sin(t * 1.4 + i * 0.9) * 0.16;
    strokePath(ctx, [spread * s * 0.2, s * 0.28, spread * s * 0.42 + sway * s, s * reach * 0.62, spread * s * 0.6 + sway * s, s * reach], s * 0.05);
  }
}

function drawBody(ctx: CanvasRenderingContext2D, art: ArtKey, s: number, time: number, tone: Ink): void {
  ctx.fillStyle = tone.body;
  ctx.strokeStyle = tone.body;
  switch (art) {
    case 'whale': {
      ell(ctx, 0, 0, s, s * 0.36);
      poly(ctx, [s * 0.86, 0, s * 1.36, -s * 0.44, s * 1.18, 0, s * 1.36, s * 0.44]);
      poly(ctx, [-s * 0.1, s * 0.24, s * 0.12, s * 0.66, s * 0.44, s * 0.32]);
      ctx.save();
      ctx.globalAlpha = 0.32;
      ctx.strokeStyle = tone.ink;
      ctx.lineWidth = Math.max(1, s * 0.035);
      ctx.beginPath();
      ctx.moveTo(-s * 0.8, s * 0.14);
      ctx.quadraticCurveTo(0, s * 0.36, s * 0.8, s * 0.12);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'shark': {
      ell(ctx, 0, 0, s, s * 0.26);
      poly(ctx, [s * 0.1, -s * 0.2, s * 0.28, -s * 0.72, s * 0.38, -s * 0.18]);
      poly(ctx, [s * 0.9, 0, s * 1.4, -s * 0.5, s * 1.22, 0, s * 1.4, s * 0.4]);
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.moveTo(-s * 0.4 + i * s * 0.16, -s * 0.05);
        ctx.lineTo(-s * 0.34 + i * s * 0.16, s * 0.1);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'fish': {
      const wag = Math.sin(time * 2) * 0.12;
      ell(ctx, 0, 0, s, s * 0.5);
      poly(ctx, [s * 0.9, 0, s * 1.42, -s * 0.46 + wag * s, s * 1.42, s * 0.46 + wag * s]);
      poly(ctx, [-s * 0.1, -s * 0.4, s * 0.16, -s * 0.78, s * 0.42, -s * 0.36]);
      ctx.fillStyle = tone.ink;
      ell(ctx, -s * 0.62, -s * 0.1, s * 0.09, s * 0.09);
      break;
    }
    case 'turtle': {
      ell(ctx, 0, 0, s * 0.7, s * 0.52);
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = tone.ink;
      ell(ctx, 0, 0, s * 0.44, s * 0.3);
      ctx.restore();
      ctx.fillStyle = tone.body;
      ell(ctx, s * 0.8, s * 0.02, s * 0.2, s * 0.2);
      const flap = Math.sin(time * 1.8) * s * 0.1;
      for (const side of [-1, 1]) {
        ell(ctx, s * 0.2 * side, -s * 0.5 - flap * 0.4, s * 0.34, s * 0.12, side * 0.6);
        ell(ctx, s * 0.26 * side, s * 0.5 + flap * 0.4, s * 0.22, s * 0.1, side * -0.5);
      }
      break;
    }
    case 'jelly': {
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = tone.body;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.62, Math.PI, TAU);
      ctx.quadraticCurveTo(0, s * 0.24, -s * 0.62, 0);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = tone.body;
      ctx.strokeStyle = tone.body;
      tentacles(ctx, s, 7, time, 1.35, tone.body);
      break;
    }
    case 'squid': {
      poly(ctx, [0, -s * 1.1, s * 0.34, -s * 0.45, s * 0.27, s * 0.2, -s * 0.27, s * 0.2, -s * 0.34, -s * 0.45]);
      poly(ctx, [s * 0.04, -s * 0.75, s * 0.44, -s * 0.55, s * 0.06, -s * 0.35]);
      tentacles(ctx, s, 6, time, 1.2, tone.body);
      ctx.fillStyle = tone.ink;
      ell(ctx, -s * 0.15, s * 0.02, s * 0.07, s * 0.07);
      ell(ctx, s * 0.15, s * 0.02, s * 0.07, s * 0.07);
      break;
    }
    case 'angler': {
      ell(ctx, 0, 0, s * 0.62, s * 0.62);
      ctx.fillStyle = tone.ink;
      poly(ctx, [-s * 0.58, s * 0.05, s * 0.62, -s * 0.1, s * 0.2, s * 0.36]);
      ctx.strokeStyle = tone.body;
      ctx.lineWidth = Math.max(1, s * 0.05);
      ctx.beginPath();
      ctx.moveTo(-s * 0.1, -s * 0.55);
      ctx.quadraticCurveTo(-s * 0.5, -s * 1.4, s * 0.25, -s * 1.25);
      ctx.stroke();
      ctx.fillStyle = '#b8ffe8';
      ell(ctx, s * 0.25, -s * 1.25, s * 0.11, s * 0.11);
      ctx.fillStyle = tone.body;
      poly(ctx, [s * 0.9, 0, s * 1.3, -s * 0.34, s * 1.24, s * 0.28]);
      break;
    }
    case 'worm': {
      const pts: number[] = [];
      for (let i = 0; i <= 10; i += 1) pts.push(-s + (i / 10) * s * 2, Math.sin(time * 1.1 + i * 0.7) * s * 0.16);
      strokePath(ctx, pts, s * 0.16);
      break;
    }
    case 'snail': {
      ell(ctx, 0, s * 0.42, s * 0.85, s * 0.24);
      ctx.lineWidth = Math.max(2, s * 0.13);
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(-s * 0.12, s * 0.05, s * (0.62 - i * 0.19), i * 1.6, i * 1.6 + Math.PI * 1.5);
        ctx.stroke();
      }
      break;
    }
    case 'eel': {
      const pts: number[] = [];
      for (let i = 0; i <= 14; i += 1) pts.push(-s + (i / 14) * s * 2, Math.sin(time * 1.2 + i * 0.55) * s * 0.34);
      strokePath(ctx, pts, s * 0.14);
      ctx.fillStyle = tone.ink;
      ell(ctx, -s * 0.86, Math.sin(time * 1.2) * s * 0.3, s * 0.08, s * 0.08);
      break;
    }
    case 'shrimp': {
      ctx.lineWidth = Math.max(2, s * 0.2);
      ctx.beginPath();
      ctx.arc(0, -s * 0.1, s * 0.6, Math.PI * 0.15, Math.PI * 1.25);
      ctx.stroke();
      for (const side of [-1, 1]) {
        strokePath(ctx, [s * 0.5 * side, -s * 0.2, s * 1.15 * side, -s * 0.62, s * 1.5 * side, -s * 0.2], s * 0.045);
      }
      break;
    }
    case 'tripod': {
      ell(ctx, 0, -s * 0.5, s * 0.42, s * 0.3);
      for (const dx of [-0.3, 0, 0.3]) strokePath(ctx, [dx * s, -s * 0.3, dx * s * 2.4, s * 0.9], s * 0.06);
      break;
    }
    case 'anemone': {
      ell(ctx, 0, s * 0.4, s * 0.4, s * 0.18);
      for (let i = 0; i < 12; i += 1) {
        const a = Math.PI + (i / 11) * Math.PI;
        const sway = Math.sin(time * 1.3 + i) * 0.1;
        strokePath(ctx, [0, s * 0.3, Math.cos(a) * s * 0.6, s * -0.2, Math.cos(a + sway) * s * 0.95, s * -1.05], s * 0.07);
      }
      break;
    }
    default:
      break;
  }
}

export function drawCreature(
  ctx: CanvasRenderingContext2D,
  art: ArtKey,
  x: number,
  y: number,
  time: number,
  alpha: number,
  pale: boolean,
): void {
  const s = SIZE[art];
  const tone = pale ? PALE : LIT;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(x, y);

  const glow = pale ? GLOW[art] : undefined;
  if (glow) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.7);
    g.addColorStop(0, glow);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, s * 1.7, 0, TAU);
    ctx.fill();
  }

  drawBody(ctx, art, s, time, tone);
  ctx.restore();
}
