export interface Boid {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hue: number;
}

export interface Obstacle {
  x: number;
  y: number;
  r: number;
}

export interface BoidsParams {
  separation: number;
  alignment: number;
  cohesion: number;
  count: number;
}

export type InteractionMode = 'food' | 'predator' | 'obstacle';

const MIN_SPEED = 78;
const MAX_SPEED = 185;
const MARGIN = 40;
const PERCEPTION_R = 54;
const SEPARATION_R = 24;

export function createBoids(count: number, w: number, h: number): Boid[] {
  const out: Boid[] = [];
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const speed = MIN_SPEED + Math.random() * (MAX_SPEED - MIN_SPEED) * 0.6;
    out.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      hue: 205 + (i % 4) * 12,
    });
  }
  return out;
}

export function stepBoids(
  boids: Boid[],
  params: BoidsParams,
  w: number,
  h: number,
  dt: number,
  pointer: { x: number; y: number; active: boolean; mode: InteractionMode },
  obstacles: readonly Obstacle[],
): void {
  const targetCount = Math.max(60, Math.min(250, params.count));
  while (boids.length < targetCount) {
    boids.push(...createBoids(1, w, h));
  }
  if (boids.length > targetCount) {
    boids.length = targetCount;
  }

  const percSq = PERCEPTION_R * PERCEPTION_R;
  const sepSq = SEPARATION_R * SEPARATION_R;

  for (let i = 0; i < boids.length; i++) {
    const b = boids[i]!;
    let sepX = 0, sepY = 0, sepN = 0;
    let aliX = 0, aliY = 0, aliN = 0;
    let cohX = 0, cohY = 0, cohN = 0;

    for (let j = 0; j < boids.length; j++) {
      if (i === j) continue;
      const o = boids[j]!;
      const dx = o.x - b.x;
      const dy = o.y - b.y;
      const dSq = dx * dx + dy * dy;
      if (dSq > percSq || dSq === 0) continue;

      aliX += o.vx; aliY += o.vy; aliN += 1;
      cohX += o.x; cohY += o.y; cohN += 1;
      if (dSq < sepSq) {
        const d = Math.sqrt(dSq);
        sepX -= (dx / d) * (1 - d / SEPARATION_R);
        sepY -= (dy / d) * (1 - d / SEPARATION_R);
        sepN += 1;
      }
    }

    let ax = 0;
    let ay = 0;
    if (sepN > 0) {
      ax += (sepX / sepN) * 260 * params.separation;
      ay += (sepY / sepN) * 260 * params.separation;
    }
    if (aliN > 0) {
      ax += (aliX / aliN - b.vx) * 2.1 * params.alignment;
      ay += (aliY / aliN - b.vy) * 2.1 * params.alignment;
    }
    if (cohN > 0) {
      ax += (cohX / cohN - b.x) * 1.45 * params.cohesion;
      ay += (cohY / cohN - b.y) * 1.45 * params.cohesion;
    }

    // Soft boundary steering at margin 40px
    const turn = 260;
    if (b.x < MARGIN) ax += turn * (1 - b.x / MARGIN);
    else if (b.x > w - MARGIN) ax -= turn * (1 - (w - b.x) / MARGIN);
    if (b.y < MARGIN) ay += turn * (1 - b.y / MARGIN);
    else if (b.y > h - MARGIN) ay -= turn * (1 - (h - b.y) / MARGIN);

    // Interactive pointer: food attracts, predator scatters
    if (pointer.active && pointer.mode !== 'obstacle') {
      const dx = pointer.x - b.x;
      const dy = pointer.y - b.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1 && dist < 170) {
        const factor = pointer.mode === 'food' ? 240 : -480 * (1 - dist / 170);
        ax += (dx / dist) * factor;
        ay += (dy / dist) * factor;
      }
    }

    // Obstacle avoidance
    for (const obs of obstacles) {
      const dx = b.x - obs.x;
      const dy = b.y - obs.y;
      const dist = Math.hypot(dx, dy);
      const safeR = obs.r + 28;
      if (dist > 0.1 && dist < safeR) {
        const push = 520 * (1 - dist / safeR);
        ax += (dx / dist) * push;
        ay += (dy / dist) * push;
      }
    }

    b.vx += ax * dt;
    b.vy += ay * dt;
    const speed = Math.hypot(b.vx, b.vy) || 1;
    const clamped = Math.max(MIN_SPEED, Math.min(MAX_SPEED, speed));
    b.vx = (b.vx / speed) * clamped;
    b.vy = (b.vy / speed) * clamped;
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    if (b.x < 0) b.x = 0;
    if (b.x > w) b.x = w;
    if (b.y < 0) b.y = 0;
    if (b.y > h) b.y = h;
  }
}
