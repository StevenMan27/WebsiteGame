export interface PendulumParams {
  theta1Deg: number;
  theta2Deg: number;
  m1: number;
  m2: number;
  l1: number;
  l2: number;
  gravity: number;
}

export interface PendulumState {
  t1: number; // angle 1 (rad)
  t2: number; // angle 2 (rad)
  w1: number; // angular velocity 1 (rad/s)
  w2: number; // angular velocity 2 (rad/s)
  trail: { x: number; y: number }[];
}

export const MAX_TRAIL_POINTS = 600;
const FIXED_H = 0.004;

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function createPendulum(t1Deg: number, t2Deg: number): PendulumState {
  return { t1: degToRad(t1Deg), t2: degToRad(t2Deg), w1: 0, w2: 0, trail: [] };
}

interface Deriv {
  dt1: number;
  dt2: number;
  dw1: number;
  dw2: number;
}

/**
 * Turunan persamaan gerak Lagrangian penuh untuk pendulum ganda.
 */
function derivatives(
  t1: number,
  t2: number,
  w1: number,
  w2: number,
  p: PendulumParams,
): Deriv {
  const g = p.gravity;
  const m1 = p.m1;
  const m2 = p.m2;
  const l1 = p.l1;
  const l2 = p.l2;
  const delta = t1 - t2;
  const sinD = Math.sin(delta);
  const cosD = Math.cos(delta);
  const denomBase = 2 * m1 + m2 - m2 * Math.cos(2 * delta);

  const dw1 =
    (-g * (2 * m1 + m2) * Math.sin(t1) -
      m2 * g * Math.sin(t1 - 2 * t2) -
      2 * sinD * m2 * (w2 * w2 * l2 + w1 * w1 * l1 * cosD)) /
    (l1 * denomBase);

  const dw2 =
    (2 *
      sinD *
      (w1 * w1 * l1 * (m1 + m2) +
        g * (m1 + m2) * Math.cos(t1) +
        w2 * w2 * l2 * m2 * cosD)) /
    (l2 * denomBase);

  return { dt1: w1, dt2: w2, dw1, dw2 };
}

function rk4SubStep(s: PendulumState, p: PendulumParams, h: number): void {
  const k1 = derivatives(s.t1, s.t2, s.w1, s.w2, p);
  const k2 = derivatives(
    s.t1 + 0.5 * h * k1.dt1,
    s.t2 + 0.5 * h * k1.dt2,
    s.w1 + 0.5 * h * k1.dw1,
    s.w2 + 0.5 * h * k1.dw2,
    p,
  );
  const k3 = derivatives(
    s.t1 + 0.5 * h * k2.dt1,
    s.t2 + 0.5 * h * k2.dt2,
    s.w1 + 0.5 * h * k2.dw1,
    s.w2 + 0.5 * h * k2.dw2,
    p,
  );
  const k4 = derivatives(
    s.t1 + h * k3.dt1,
    s.t2 + h * k3.dt2,
    s.w1 + h * k3.dw1,
    s.w2 + h * k3.dw2,
    p,
  );

  s.t1 += (h / 6) * (k1.dt1 + 2 * k2.dt1 + 2 * k3.dt1 + k4.dt1);
  s.t2 += (h / 6) * (k1.dt2 + 2 * k2.dt2 + 2 * k3.dt2 + k4.dt2);
  s.w1 += (h / 6) * (k1.dw1 + 2 * k2.dw1 + 2 * k3.dw1 + k4.dw1);
  s.w2 += (h / 6) * (k1.dw2 + 2 * k2.dw2 + 2 * k3.dw2 + k4.dw2);

  if (!Number.isFinite(s.t1) || !Number.isFinite(s.t2)) {
    s.t1 = 0; s.t2 = 0; s.w1 = 0; s.w2 = 0;
  }
}

export function stepPendulumRK4(s: PendulumState, p: PendulumParams, rawDt: number, scalePx: number): void {
  const dt = Math.max(0, Math.min(0.05, rawDt));
  const steps = Math.max(1, Math.ceil(dt / FIXED_H));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    rk4SubStep(s, p, h);
  }
  const x1 = Math.sin(s.t1) * p.l1 * scalePx;
  const y1 = Math.cos(s.t1) * p.l1 * scalePx;
  const x2 = x1 + Math.sin(s.t2) * p.l2 * scalePx;
  const y2 = y1 + Math.cos(s.t2) * p.l2 * scalePx;
  s.trail.push({ x: x2, y: y2 });
  if (s.trail.length > MAX_TRAIL_POINTS) {
    s.trail.shift();
  }
}

export function bobPositions(s: PendulumState, p: PendulumParams, scalePx: number) {
  const x1 = Math.sin(s.t1) * p.l1 * scalePx;
  const y1 = Math.cos(s.t1) * p.l1 * scalePx;
  const x2 = x1 + Math.sin(s.t2) * p.l2 * scalePx;
  const y2 = y1 + Math.cos(s.t2) * p.l2 * scalePx;
  return { x1, y1, x2, y2 };
}

export function mechanicalEnergy(s: PendulumState, p: PendulumParams): number {
  const { m1, m2, l1, l2, gravity: g } = p;
  const y1 = -l1 * Math.cos(s.t1);
  const y2 = y1 - l2 * Math.cos(s.t2);
  const v1sq = l1 * l1 * s.w1 * s.w1;
  const v2sq = v1sq + l2 * l2 * s.w2 * s.w2 + 2 * l1 * l2 * s.w1 * s.w2 * Math.cos(s.t1 - s.t2);
  const ke = 0.5 * m1 * v1sq + 0.5 * m2 * v2sq;
  const pe = m1 * g * y1 + m2 * g * y2;
  return ke + pe;
}
