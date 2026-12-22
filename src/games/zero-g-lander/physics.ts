import { WORLD_H, WORLD_W } from './levels';
import type { LanderLevel, TerrainPoint } from './levels';

export interface LanderState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angleDeg: number;
  fuel: number;
  thrusting: boolean;
}

export type LanderOutcome = 'flying' | 'landed' | 'crash';

export const SAFE_VY = 2.2;
export const SAFE_VX = 1.2;
export const SAFE_ANGLE_DEG = 12;
export const CRAFT_RADIUS = 14;
const THRUST_POWER = 10.5;
const ROTATE_SPEED = 115;

export function createLander(level: LanderLevel): LanderState {
  return {
    x: level.spawn.x,
    y: level.spawn.y,
    vx: level.spawn.vx,
    vy: level.spawn.vy,
    angleDeg: 0,
    fuel: level.fuel,
    thrusting: false,
  };
}

function pointToSegmentDist(px: number, py: number, a: TerrainPoint, b: TerrainPoint): number {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const lenSq = abx * abx + aby * aby;
  if (lenSq === 0) return Math.hypot(px - a.x, py - a.y);
  const t = Math.max(0, Math.min(1, ((px - a.x) * abx + (py - a.y) * aby) / lenSq));
  return Math.hypot(px - (a.x + t * abx), py - (a.y + t * aby));
}

export function stepLander(
  st: LanderState,
  level: LanderLevel,
  dt: number,
  input: { left: boolean; right: boolean; thrust: boolean },
): { outcome: LanderOutcome; reason: string } {
  if (input.left) st.angleDeg -= ROTATE_SPEED * dt;
  if (input.right) st.angleDeg += ROTATE_SPEED * dt;
  if (st.angleDeg > 180) st.angleDeg -= 360;
  if (st.angleDeg < -180) st.angleDeg += 360;

  const rad = (st.angleDeg * Math.PI) / 180;
  st.thrusting = input.thrust && st.fuel > 0;
  if (st.thrusting) {
    st.fuel = Math.max(0, st.fuel - 24 * dt);
    st.vx += Math.sin(rad) * THRUST_POWER * dt;
    st.vy -= Math.cos(rad) * THRUST_POWER * dt;
  }

  st.vy += level.gravity * dt;
  st.x += st.vx * dt * 26;
  st.y += st.vy * dt * 26;

  if (st.x < 12) { st.x = 12; st.vx = Math.abs(st.vx) * 0.4; }
  if (st.x > WORLD_W - 12) { st.x = WORLD_W - 12; st.vx = -Math.abs(st.vx) * 0.4; }
  if (st.y < 10) { st.y = 10; st.vy = Math.abs(st.vy) * 0.2; }
  if (st.y > WORLD_H + 30) {
    return { outcome: 'crash', reason: 'Jatuh melewati batas asteroid.' };
  }

  // Check flat green pad first
  const onPadX = st.x >= level.pad.x1 + 8 && st.x <= level.pad.x2 - 8;
  if (onPadX && st.y + CRAFT_RADIUS >= level.pad.y) {
    st.y = level.pad.y - CRAFT_RADIUS;
    st.thrusting = false;
    if (Math.abs(st.vy) >= SAFE_VY) {
      return { outcome: 'crash', reason: `Kecepatan vertikal terlalu keras (vy=${Math.abs(st.vy).toFixed(1)}).` };
    }
    if (Math.abs(st.vx) >= SAFE_VX) {
      return { outcome: 'crash', reason: `Kecepatan geser terlalu tinggi (vx=${Math.abs(st.vx).toFixed(1)}).` };
    }
    if (Math.abs(st.angleDeg) >= SAFE_ANGLE_DEG) {
      return { outcome: 'crash', reason: `Sudut miring terlalu tajam (${Math.round(Math.abs(st.angleDeg))}°).` };
    }
    return { outcome: 'landed', reason: 'Pendaratan mulus!' };
  }

  // Check polyline terrain collision
  for (let i = 1; i < level.terrain.length; i++) {
    const a = level.terrain[i - 1]!;
    const b = level.terrain[i]!;
    if (pointToSegmentDist(st.x, st.y, a, b) <= CRAFT_RADIUS * 0.88) {
      st.thrusting = false;
      return { outcome: 'crash', reason: 'Menghantam permukaan berbatu asteroid.' };
    }
  }
  return { outcome: 'flying', reason: '' };
}
