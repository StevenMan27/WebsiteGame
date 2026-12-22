import { WORLD_H, WORLD_W } from './levels';
import type { PlanetDef, SlingshotLevel } from './levels';

export interface ProbeState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: { x: number; y: number }[];
}

export type StepOutcome = 'flying' | 'portal' | 'crash' | 'oob';

const G_SOFTENING = 900;
const PROBE_RADIUS = 7;

export function gravityAccel(x: number, y: number, planets: readonly PlanetDef[]): { ax: number; ay: number } {
  let ax = 0;
  let ay = 0;
  for (const p of planets) {
    const dx = p.x - x;
    const dy = p.y - y;
    const distSq = dx * dx + dy * dy + G_SOFTENING;
    const dist = Math.sqrt(distSq);
    const force = p.mass / distSq;
    ax += (dx / dist) * force;
    ay += (dy / dist) * force;
  }
  return { ax, ay };
}

/** 4x sub-step semi-implicit Euler agar orbit gravitasi stabil. */
export function stepProbe(probe: ProbeState, level: SlingshotLevel, dt: number): StepOutcome {
  const subDt = dt / 4;
  for (let i = 0; i < 4; i++) {
    const { ax, ay } = gravityAccel(probe.x, probe.y, level.planets);
    probe.vx += ax * subDt;
    probe.vy += ay * subDt;
    probe.x += probe.vx * subDt;
    probe.y += probe.vy * subDt;

    for (const p of level.planets) {
      if (Math.hypot(probe.x - p.x, probe.y - p.y) <= p.r + PROBE_RADIUS) {
        return 'crash';
      }
    }
    if (Math.hypot(probe.x - level.portal.x, probe.y - level.portal.y) <= level.portal.r + PROBE_RADIUS * 0.5) {
      return 'portal';
    }
    if (probe.x < -80 || probe.x > WORLD_W + 80 || probe.y < -80 || probe.y > WORLD_H + 80) {
      return 'oob';
    }
  }
  probe.trail.push({ x: probe.x, y: probe.y });
  if (probe.trail.length > 140) probe.trail.shift();
  return 'flying';
}

export function predictTrajectory(
  startX: number,
  startY: number,
  vx: number,
  vy: number,
  level: SlingshotLevel,
  dotCount = 20,
): { x: number; y: number }[] {
  const sim: ProbeState = { x: startX, y: startY, vx, vy, trail: [] };
  const dots: { x: number; y: number }[] = [];
  for (let i = 0; i < dotCount; i++) {
    const outcome = stepProbe(sim, level, 0.09);
    dots.push({ x: sim.x, y: sim.y });
    if (outcome !== 'flying') break;
  }
  return dots;
}

export function starsForAttempts(attempts: number): number {
  if (attempts <= 1) return 3;
  if (attempts <= 3) return 2;
  return 1;
}
