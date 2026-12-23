/**
 * Pure SI physics constants, numerical integrators, and verified analytical
 * models shared across physics, astronomy, and simulation games. Zero DOM deps.
 */

export const G_CONST = 6.67430e-11;
export const C_LIGHT = 299_792_458;
export const G0 = 9.80665;
export const G_MOON = 1.62;
export const G_MARS = 3.72076;
export const R_EARTH_MEAN = 6_371_000;
export const R_EARTH_EQ = 6_378_137;
export const M_EARTH = 5.97219e24;
export const M_SUN = 1.98847e30;
export const M_MOON = 7.342e22;
export const R_MOON = 1_737_400;
export const D_MOON_AVG = 384_400_000;
export const OMEGA_EARTH = 7.292115e-5;
export const AU_METERS = 149_597_870_700;
export const LY_METERS = 9.4607304725808e15;
export const RHO_SEAWATER = 1025;
export const P0_ATM = 101_325;
export const TNT_MT_JOULES = 4.184e15;
export const H_GEO_METERS = 35_786_000;

export function damp(curr: number, target: number, lambda: number, dt: number): number {
  const safeDt = Math.min(Math.max(dt, 0), 0.05);
  return curr + (target - curr) * (1 - Math.exp(-lambda * safeDt));
}

export function stepSemiImplicitEuler(x: number, v: number, accel: number, dt: number): [number, number] {
  const nextV = v + accel * dt;
  return [x + nextV * dt, nextV];
}

export interface Rk4Scratch {
  k1: Float64Array;
  k2: Float64Array;
  k3: Float64Array;
  k4: Float64Array;
  tmp: Float64Array;
}

export function createRk4Scratch(dim: number): Rk4Scratch {
  return {
    k1: new Float64Array(dim),
    k2: new Float64Array(dim),
    k3: new Float64Array(dim),
    k4: new Float64Array(dim),
    tmp: new Float64Array(dim),
  };
}

export function rk4Step(
  y: Float64Array,
  dt: number,
  derivs: (state: Float64Array, out: Float64Array) => void,
  scratch: Rk4Scratch,
): void {
  const n = y.length;
  const { k1, k2, k3, k4, tmp } = scratch;
  const half = dt * 0.5;
  derivs(y, k1);
  for (let i = 0; i < n; i += 1) tmp[i] = (y[i] ?? 0) + half * (k1[i] ?? 0);
  derivs(tmp, k2);
  for (let i = 0; i < n; i += 1) tmp[i] = (y[i] ?? 0) + half * (k2[i] ?? 0);
  derivs(tmp, k3);
  for (let i = 0; i < n; i += 1) tmp[i] = (y[i] ?? 0) + dt * (k3[i] ?? 0);
  derivs(tmp, k4);
  const s = dt / 6;
  for (let i = 0; i < n; i += 1) {
    y[i] = (y[i] ?? 0) + s * ((k1[i] ?? 0) + 2 * (k2[i] ?? 0) + 2 * (k3[i] ?? 0) + (k4[i] ?? 0));
  }
}

export interface DriftInput {
  vx: number; vy: number; yaw: number; mass: number;
  corneringStiffness: number; aeroDrag: number; rollingDrag: number;
  steer: number; maxTurnRate: number; handbrake: boolean;
}

export interface DriftOutput {
  fLong: number; fLat: number; yawRate: number; skidIntensity: number; slipAngle: number;
}

export function computeDriftForces(input: DriftInput): DriftOutput {
  const cosY = Math.cos(input.yaw);
  const sinY = Math.sin(input.yaw);
  const vLong = input.vx * cosY + input.vy * sinY;
  const vLat = -input.vx * sinY + input.vy * cosY;
  const slipAngle = Math.atan2(vLat, Math.abs(vLong) + 1.5);
  const grip = input.handbrake ? 0.38 : 1;
  const fLat = -input.mass * grip * input.corneringStiffness * Math.tanh(slipAngle * 2.2);
  const fLong = -input.aeroDrag * vLong * Math.abs(vLong) - input.rollingDrag * vLong;
  const speedFactor = Math.min(1, Math.abs(vLong) / 3.5);
  const yawRate = input.steer * input.maxTurnRate * speedFactor * (vLong >= 0 ? 1 : -1);
  const skidIntensity = Math.max(0, Math.min(1, (Math.abs(slipAngle) - 0.14) / 0.55));
  return { fLong, fLat, yawRate, skidIntensity, slipAngle };
}

export function doublePendulumDerivs(
  state: Float64Array, out: Float64Array,
  m1: number, m2: number, l1: number, l2: number, g = G0,
): void {
  const t1 = state[0] ?? 0; const w1 = state[1] ?? 0;
  const t2 = state[2] ?? 0; const w2 = state[3] ?? 0;
  const delta = t1 - t2;
  const sinD = Math.sin(delta); const cosD = Math.cos(delta);
  const mSum = m1 + m2;
  const den1 = mSum * l1 - m2 * l1 * cosD * cosD;
  const den2 = (l2 / l1) * den1;
  out[0] = w1;
  out[1] = (m2 * l1 * w1 * w1 * sinD * cosD + m2 * g * Math.sin(t2) * cosD + m2 * l2 * w2 * w2 * sinD - mSum * g * Math.sin(t1)) / den1;
  out[2] = w2;
  out[3] = (-m2 * l2 * w2 * w2 * sinD * cosD + mSum * (g * Math.sin(t1) * cosD - l1 * w1 * w1 * sinD - g * Math.sin(t2))) / den2;
}

export function doublePendulumEnergy(
  t1: number, w1: number, t2: number, w2: number,
  m1: number, m2: number, l1: number, l2: number, g = G0,
): number {
  const y1 = -l1 * Math.cos(t1);
  const y2 = y1 - l2 * Math.cos(t2);
  const v1Sq = l1 * l1 * w1 * w1;
  const v2Sq = v1Sq + l2 * l2 * w2 * w2 + 2 * l1 * l2 * w1 * w2 * Math.cos(t1 - t2);
  return 0.5 * m1 * v1Sq + 0.5 * m2 * v2Sq + m1 * g * y1 + m2 * g * y2;
}

export function orbitalVelocity(mass: number, radius: number): number {
  return Math.sqrt((G_CONST * mass) / Math.max(1, radius));
}

export function escapeVelocity(mass: number, radius: number): number {
  return Math.sqrt((2 * G_CONST * mass) / Math.max(1, radius));
}

export function specificOrbitalEnergy(speed: number, mass: number, radius: number): number {
  return 0.5 * speed * speed - (G_CONST * mass) / Math.max(1, radius);
}

export function rocketDeltaV(exhaustVelocity: number, totalMass: number, dryMass: number): number {
  const safeDry = Math.max(1e-6, dryMass);
  return exhaustVelocity * Math.log(Math.max(safeDry, totalMass) / safeDry);
}

export interface AsteroidImpactResult {
  massKg: number; energyJoules: number; energyMtTnt: number;
  transientCraterMeters: number; finalCraterMeters: number; seismicMw: number;
}

export function asteroidImpactEstimate(
  diameterM: number, densityImpactor: number, densityTarget: number,
  velocityMs: number, angleDeg: number, g = G0,
): AsteroidImpactResult {
  const r = Math.max(0.5, diameterM) * 0.5;
  const massKg = densityImpactor * (4 / 3) * Math.PI * r * r * r;
  const energyJoules = 0.5 * massKg * velocityMs * velocityMs;
  const sinTheta = Math.sin(Math.max(5, Math.min(90, angleDeg)) * (Math.PI / 180));
  const transientCraterMeters =
    1.161 * Math.cbrt(densityImpactor / Math.max(1, densityTarget)) *
    Math.pow(Math.max(0.5, diameterM), 0.78) * Math.pow(Math.max(1, velocityMs), 0.44) *
    Math.pow(Math.max(0.01, g), -0.22) * Math.cbrt(sinTheta);
  return {
    massKg, energyJoules, energyMtTnt: energyJoules / TNT_MT_JOULES,
    transientCraterMeters, finalCraterMeters: transientCraterMeters * 1.25,
    seismicMw: 0.67 * Math.log10(Math.max(1, 1e-4 * energyJoules)) - 5.87,
  };
}

export function spaceElevatorEffectiveG(altitudeMeters: number): number {
  const r = R_EARTH_EQ + Math.max(0, altitudeMeters);
  return (G_CONST * M_EARTH) / (r * r) - OMEGA_EARTH * OMEGA_EARTH * r;
}

export function hydrostaticPressurePa(depthMeters: number): number {
  return P0_ATM + RHO_SEAWATER * G0 * Math.max(0, depthMeters);
}

export function beerLambertRGB(depthMeters: number): [number, number, number] {
  const d = Math.max(0, depthMeters);
  return [Math.exp(-0.35 * d), Math.exp(-0.07 * d), Math.exp(-0.03 * d)];
}

export function paperFoldLog10Meters(folds: number, baseMeters = 1e-4): number {
  return Math.log10(Math.max(1e-9, baseMeters)) + folds * Math.log10(2);
}

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function rgbToOklab(r01: number, g01: number, b01: number): [number, number, number] {
  const r = srgbToLinear(r01);
  const g = srgbToLinear(g01);
  const b = srgbToLinear(b01);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
  ];
}

export function oklabDeltaE(a: [number, number, number], b: [number, number, number]): number {
  const dL = a[0] - b[0]; const dA = a[1] - b[1]; const dB = a[2] - b[2];
  return Math.sqrt(dL * dL + dA * dA + dB * dB);
}
