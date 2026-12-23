import { clampFinite } from '../../engine/security';
import { WORLD_H, WORLD_W, distanceToRoad } from './tracks';
import type { DriftTrack } from './tracks';

export const TOTAL_LAPS = 3;
export const GHOST_INTERVAL_SEC = 0.05;
export const MAX_GHOST_SAMPLES = 1200;

export interface GhostSample {
  x: number;
  y: number;
  angle: number;
}

export interface GhostRecord {
  lapSec: number;
  samples: GhostSample[];
}

export interface SkidMark {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  alpha: number;
}

export interface CarState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  drifting: boolean;
  speed: number;
  lap: number;
  nextCp: number;
  lapElapsed: number;
  lapTimes: number[];
  finished: boolean;
  ghostAccum: number;
  currentLapSamples: GhostSample[];
  bestGhost: GhostRecord | null;
}

export function createCar(track: DriftTrack, savedGhost: GhostRecord | null): CarState {
  return {
    x: track.startX,
    y: track.startY,
    vx: 0,
    vy: 0,
    angle: track.startAngle,
    drifting: false,
    speed: 0,
    lap: 1,
    nextCp: 0,
    lapElapsed: 0,
    lapTimes: [],
    finished: false,
    ghostAccum: 0,
    currentLapSamples: [{ x: track.startX, y: track.startY, angle: track.startAngle }],
    bestGhost: savedGhost,
  };
}

export interface CarInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

export function stepCar(
  car: CarState,
  track: DriftTrack,
  input: CarInput,
  dt: number,
  skids: SkidMark[],
): { newBestLap: boolean; lapCompleted: boolean; raceFinished: boolean } {
  let newBestLap = false;
  let lapCompleted = false;
  let raceFinished = false;
  if (!Number.isFinite(dt) || dt <= 0) {
    return { newBestLap, lapCompleted, raceFinished };
  }
  dt = Math.min(dt, 0.05);

  if (car.finished) {
    car.vx *= Math.exp(-3 * dt);
    car.vy *= Math.exp(-3 * dt);
    car.x += car.vx * dt;
    car.y += car.vy * dt;
    car.speed = Math.hypot(car.vx, car.vy);
    return { newBestLap, lapCompleted, raceFinished };
  }

  const prevX = car.x;
  const prevY = car.y;
  const fx = Math.cos(car.angle);
  const fy = Math.sin(car.angle);
  const rx = -fy;
  const ry = fx;

  let fwdVel = car.vx * fx + car.vy * fy;
  let latVel = car.vx * rx + car.vy * ry;

  const offRoad = distanceToRoad(car.x, car.y, track) > track.roadWidth / 2 + 6;
  const enginePower = offRoad ? 190 : 340;
  if (input.up) fwdVel += enginePower * dt;
  if (input.down) {
    if (fwdVel > 40) fwdVel -= 420 * dt;
    else fwdVel -= 160 * dt;
  }

  const steerDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (Math.abs(fwdVel) > 12) {
    const steerScale = Math.min(1, Math.abs(fwdVel) / 140) * (fwdVel >= 0 ? 1 : -1);
    const driftBoost = input.down && fwdVel > 40 ? 1.3 : 1;
    car.angle += steerDir * 3.1 * steerScale * driftBoost * dt;
  }

  // Separate lateral friction for controlled drifting
  const latGrip = input.down ? 2.1 : offRoad ? 3.8 : 4.9;
  const drag = offRoad ? 2.4 : 0.72;
  fwdVel *= Math.exp(-drag * dt);
  latVel *= Math.exp(-latGrip * dt);

  const maxSpeed = offRoad ? 175 : 310;
  fwdVel = Math.max(-110, Math.min(maxSpeed, fwdVel));

  const nfx = Math.cos(car.angle);
  const nfy = Math.sin(car.angle);
  const nrx = -nfy;
  const nry = nfx;

  car.vx = nfx * fwdVel + nrx * latVel;
  car.vy = nfy * fwdVel + nry * latVel;
  car.x = Math.max(20, Math.min(WORLD_W - 20, car.x + car.vx * dt));
  car.y = Math.max(20, Math.min(WORLD_H - 20, car.y + car.vy * dt));
  car.speed = Math.hypot(car.vx, car.vy);
  car.drifting = Math.abs(latVel) > 38 && car.speed > 75;

  if (car.drifting && !offRoad) {
    skids.push({ x1: prevX, y1: prevY, x2: car.x, y2: car.y, alpha: 0.45 });
    if (skids.length > 260) skids.shift();
  }

  car.lapElapsed += dt;
  car.ghostAccum += dt;
  if (car.ghostAccum >= GHOST_INTERVAL_SEC && car.currentLapSamples.length < MAX_GHOST_SAMPLES) {
    car.ghostAccum = 0;
    car.currentLapSamples.push({
      x: Math.round(car.x * 10) / 10,
      y: Math.round(car.y * 10) / 10,
      angle: Math.round(car.angle * 100) / 100,
    });
  }

  // Sequential checkpoint validation
  const cp = track.checkpoints[car.nextCp];
  if (cp && Math.hypot(car.x - cp.x, car.y - cp.y) < track.roadWidth * 0.72) {
    car.nextCp += 1;
    if (car.nextCp >= track.checkpoints.length) {
      car.nextCp = 0;
      const lapTime = Math.round(car.lapElapsed * 100) / 100;
      car.lapTimes.push(lapTime);
      lapCompleted = true;
      if (!car.bestGhost || lapTime < car.bestGhost.lapSec) {
        car.bestGhost = { lapSec: lapTime, samples: [...car.currentLapSamples] };
        newBestLap = true;
      }
      car.lapElapsed = 0;
      car.currentLapSamples = [{ x: car.x, y: car.y, angle: car.angle }];
      if (car.lap >= TOTAL_LAPS) {
        car.finished = true;
        raceFinished = true;
      } else {
        car.lap += 1;
      }
    }
  }

  return { newBestLap, lapCompleted, raceFinished };
}

export function sampleGhost(ghost: GhostRecord | null, elapsedSec: number): GhostSample | null {
  if (!ghost || ghost.samples.length === 0) return null;
  const elapsed = clampFinite(elapsedSec, 0, MAX_GHOST_SAMPLES * GHOST_INTERVAL_SEC, 0);
  const f = elapsed / GHOST_INTERVAL_SEC;
  const i0 = Math.min(ghost.samples.length - 1, Math.max(0, Math.floor(f)));
  const i1 = Math.min(ghost.samples.length - 1, i0 + 1);
  const t = f - i0;
  const a = ghost.samples[i0]!;
  const b = ghost.samples[i1]!;
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    angle: a.angle + (b.angle - a.angle) * t,
  };
}

export function validateGhost(raw: unknown): GhostRecord | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const o: Record<string, unknown> = Object(raw);
  if (typeof o.lapSec !== 'number' || !Number.isFinite(o.lapSec) || o.lapSec <= 0) return null;
  const lapSec = clampFinite(o.lapSec, 0.01, 3600, NaN);
  if (!Number.isFinite(lapSec)) return null;
  if (!Array.isArray(o.samples) || o.samples.length === 0 || o.samples.length > MAX_GHOST_SAMPLES) return null;
  const clean: GhostSample[] = [];
  for (const item of o.samples) {
    if (typeof item !== 'object' || item === null) return null;
    const s: Record<string, unknown> = Object(item);
    if (typeof s.x !== 'number' || typeof s.y !== 'number' || typeof s.angle !== 'number') return null;
    if (!Number.isFinite(s.x) || !Number.isFinite(s.y) || !Number.isFinite(s.angle)) return null;
    clean.push({
      x: clampFinite(s.x, 0, WORLD_W, 0),
      y: clampFinite(s.y, 0, WORLD_H, 0),
      angle: clampFinite(s.angle, -1000, 1000, 0),
    });
  }
  return { lapSec, samples: clean };
}
