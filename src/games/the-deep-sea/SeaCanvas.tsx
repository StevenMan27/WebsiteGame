import { clamp, TAU, wrap } from '../../engine/math';
import { artSize, drawCreature } from './creatureArt';
import { CREATURES, CONTENT_PX, MAX_DEPTH, colorAt, depthToPx } from './seaData';
import type { SeaCreature } from './seaData';

const MARINE_SNOW = 280;
const LOW_POWER_SNOW = 80;
// Below this depth the water is dark enough that pale silhouettes read best.
export const PALE_FROM = 390;
// The portrait-to-landscape breakpoint at which snow density halves.
export const LOW_POWER_WIDTH = 420;

export interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  a: number;
}

export interface Scene {
  depthPx: number;
  color: [number, number, number];
  particles: Particle[];
  width: number;
  height: number;
  dpr: number;
}

export function createScene(): Scene {
  const particles: Particle[] = [];
  for (let i = 0; i < MARINE_SNOW; i += 1) {
    particles.push({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.5,
      vy: 0.006 + Math.random() * 0.012,
      vx: (Math.random() - 0.5) * 0.002,
      a: 0.18 + Math.random() * 0.5,
    });
  }
  return { depthPx: 0, color: colorAt(0), particles, width: 1, height: 1, dpr: 1 };
}

// Snow drifts faster deeper down; weak hardware keeps only 80 flakes.
export function updateParticles(scene: Scene, dt: number, lowPower: boolean): void {
  const depth = scene.depthPx / CONTENT_PX;
  const speed = 0.55 + depth * 2.6;
  const count = lowPower ? Math.min(LOW_POWER_SNOW, scene.particles.length) : scene.particles.length;
  for (let i = 0; i < count; i += 1) {
    const p = scene.particles[i];
    if (!p) continue;
    p.y = wrap(p.y + p.vy * speed * dt, 0, 1);
    p.x = wrap(p.x + p.vx * dt, 0, 1);
  }
}

export interface Spot {
  x: number;
  y: number;
  alpha: number;
}

// Shared placement for the canvas art and the DOM hit targets layered above it.
export function creatureSpot(c: SeaCreature, depthPx: number, width: number, height: number, time: number): Spot | null {
  const limit = height * 0.56;
  const dy = depthToPx(c.depthM) - depthPx;
  if (Math.abs(dy) > limit) return null;
  const fade = clamp((limit - Math.abs(dy)) / (limit * 0.35), 0, 1);
  const bob = time > 0 ? Math.sin(time * 0.8 + c.x * 9) * 6 : 0;
  const drift = time > 0 ? Math.sin(time * 0.3 + c.depthM) * 9 : 0;
  const x = clamp((0.18 + c.x * 0.64) * width + drift, 78, Math.max(78, width - 78));
  return { x, y: height * 0.5 + dy * 0.92 + bob, alpha: fade };
}

export function renderScene(
  ctx: CanvasRenderingContext2D | null,
  scene: Scene,
  time: number,
  found: ReadonlySet<string>,
  activeId: string | null,
  reduced: boolean,
): void {
  if (!ctx) return;
  const { width, height, depthPx } = scene;
  const depth = (depthPx / CONTENT_PX) * MAX_DEPTH;
  const [r, g, b] = scene.color;
  ctx.setTransform(scene.dpr, 0, 0, scene.dpr, 0, 0);
  ctx.fillStyle = `rgb(${r} ${g} ${b})`;
  ctx.fillRect(0, 0, width, height);

  // Sun glow, shafts and a soft surface band near the top.
  if (depth < 380) {
    const strength = clamp(1 - depth / 380, 0, 1);
    const glow = ctx.createRadialGradient(width * 0.5, 0, 0, width * 0.5, 0, height * 0.9);
    glow.addColorStop(0, `rgb(255 255 255 / ${(strength * 0.34).toFixed(3)})`);
    glow.addColorStop(1, 'rgb(255 255 255 / 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = `rgb(255 255 255 / ${(strength * 0.09).toFixed(3)})`;
    for (let i = 0; i < 5; i += 1) {
      const sx = ((i + 0.5) / 5) * width + (reduced ? 0 : Math.sin(time * 0.25 + i) * 18);
      ctx.beginPath();
      ctx.moveTo(sx - 14, 0);
      ctx.lineTo(sx + 14, 0);
      ctx.lineTo(sx + 70, height);
      ctx.lineTo(sx + 30, height);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = `rgb(255 255 255 / ${(strength * 0.4).toFixed(3)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 14) {
      const y = 12 + (reduced ? 0 : Math.sin(x * 0.02 + time * 1.6) * 4);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  if (!reduced) {
    ctx.fillStyle = '#e6f4ff';
    for (const p of scene.particles) {
      ctx.globalAlpha = p.a;
      ctx.beginPath();
      ctx.arc(p.x * width, p.y * height, p.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  const pale = depth > PALE_FROM;
  for (const c of CREATURES) {
    const spot = creatureSpot(c, depthPx, width, height, reduced ? 0 : time);
    if (!spot) continue;
    const size = artSize(c.art);

    if (activeId === c.id) {
      ctx.save();
      ctx.globalAlpha = spot.alpha * 0.75;
      ctx.strokeStyle = pale ? '#bae6fd' : '#f0f9ff';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([2, 6]);
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, size * 1.05 + 6, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    drawCreature(ctx, c.art, spot.x, spot.y, reduced ? 0 : time + c.depthM, spot.alpha, pale);

    if (found.has(c.id)) {
      ctx.save();
      ctx.globalAlpha = spot.alpha;
      ctx.fillStyle = pale ? '#6ee7b7' : '#047857';
      ctx.beginPath();
      ctx.arc(spot.x + size * 0.72, spot.y - size * 0.72, 4.5, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
}

export function smoothDepth(scene: Scene, targetPx: number, dt: number, reduced: boolean): void {
  if (reduced) scene.depthPx = targetPx;
  else scene.depthPx += (targetPx - scene.depthPx) * (1 - Math.exp(-8 * dt));
  scene.color = colorAt((scene.depthPx / CONTENT_PX) * MAX_DEPTH);
}
