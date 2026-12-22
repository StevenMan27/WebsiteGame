export type AimMode = 'precision' | 'gridshot' | 'moving';

export const MODES: readonly { id: AimMode; label: string; desc: string }[] = [
  { id: 'precision', label: 'Precision', desc: '30 target berurutan, selesaikan secepat mungkin.' },
  { id: 'gridshot', label: 'Gridshot 30s', desc: '3 target aktif sekaligus, target baru muncul instan.' },
  { id: 'moving', label: 'Moving Targets 30s', desc: 'Target memantul di arena, kejar dan tembak.' },
];

export const TIMED_SEC = 30;
export const PRECISION_COUNT = 30;
const GAP = 12;
const EDGE = 16;

export interface Target {
  id: number;
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  born: number;
  scale: number;
}

export interface AimStats {
  hits: number;
  shots: number;
  reactionSum: number;
  elapsedSec: number;
}

export interface AimResult {
  hitsPerSec: number;
  accuracy: number;
  avgReactionMs: number;
  score: number;
}

export function radiusFor(mode: AimMode, width: number): number {
  const base = Math.max(18, Math.min(34, width / 18));
  return mode === 'precision' ? base * 0.9 : mode === 'gridshot' ? base : base * 0.85;
}

export function targetCount(mode: AimMode): number {
  return mode === 'gridshot' ? 3 : mode === 'moving' ? 4 : 1;
}

let nextId = 1;

/** Spawn target baru tanpa tumpang tindih dan dengan margin aman dari tepi. */
export function spawnTarget(
  mode: AimMode,
  existing: readonly Target[],
  width: number,
  height: number,
  now: number
): Target {
  const r = radiusFor(mode, width);
  const m = r + EDGE;
  let x = width / 2;
  let y = height / 2;
  for (let attempt = 0; attempt < 40; attempt++) {
    x = m + Math.random() * Math.max(1, width - 2 * m);
    y = m + Math.random() * Math.max(1, height - 2 * m);
    const free = existing.every((t) => Math.hypot(t.x - x, t.y - y) >= t.r + r + GAP);
    if (free) break;
  }
  let vx = 0;
  let vy = 0;
  if (mode === 'moving') {
    const ang = Math.random() * Math.PI * 2;
    const speed = 90 + Math.random() * 90;
    vx = Math.cos(ang) * speed;
    vy = Math.sin(ang) * speed;
  }
  return { id: nextId++, x, y, r, vx, vy, born: now, scale: 0 };
}

/** Gerakkan target pantul (dan elastic tabrak antar target). */
export function stepTargets(targets: Target[], dt: number, width: number, height: number): void {
  for (const t of targets) {
    if (t.vx === 0 && t.vy === 0) continue;
    const m = t.r + EDGE;
    t.x += t.vx * dt;
    t.y += t.vy * dt;
    if (t.x < m) { t.x = m; t.vx = Math.abs(t.vx); }
    if (t.x > width - m) { t.x = width - m; t.vx = -Math.abs(t.vx); }
    if (t.y < m) { t.y = m; t.vy = Math.abs(t.vy); }
    if (t.y > height - m) { t.y = height - m; t.vy = -Math.abs(t.vy); }
  }
  for (let i = 0; i < targets.length; i++) {
    for (let j = i + 1; j < targets.length; j++) {
      const a = targets[i];
      const b = targets[j];
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0 && dist < a.r + b.r && (a.vx !== 0 || b.vx !== 0)) {
        const nx = dx / dist;
        const ny = dy / dist;
        const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (rel > 0) {
          a.vx -= rel * nx; a.vy -= rel * ny;
          b.vx += rel * nx; b.vy += rel * ny;
        }
      }
    }
  }
}

export function hitTest(targets: readonly Target[], x: number, y: number): number {
  let best = -1;
  let bestD = Infinity;
  targets.forEach((t, i) => {
    const d = Math.hypot(t.x - x, t.y - y);
    if (d <= t.r && d < bestD) {
      best = i;
      bestD = d;
    }
  });
  return best;
}

export function computeAimResult(s: AimStats): AimResult {
  const secs = Math.max(0.001, s.elapsedSec);
  const hitsPerSec = s.hits / secs;
  const accuracy = s.shots === 0 ? 0 : (s.hits / s.shots) * 100;
  const avgReactionMs = s.hits === 0 ? 0 : s.reactionSum / s.hits;
  const score = Math.round(hitsPerSec * accuracy * 10) / 10;
  return {
    hitsPerSec: Math.round(hitsPerSec * 100) / 100,
    accuracy: Math.round(accuracy * 10) / 10,
    avgReactionMs: Math.round(avgReactionMs),
    score,
  };
}
