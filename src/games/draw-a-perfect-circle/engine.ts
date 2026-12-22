export interface CirclePoint {
  x: number;
  y: number;
  r: number;
  angle: number;
  errorRatio: number;
}

export interface CircleEvaluation {
  valid: boolean;
  score: number;
  reason: string;
  avgRadius: number;
}

export const MIN_RADIUS_PX = 35;
export const MIN_POINTS = 18;
export const MIN_TOTAL_ANGLE_RAD = (325 * Math.PI) / 180;
const REVERSE_TOLERANCE_RAD = (35 * Math.PI) / 180;

export function normalizeAngleDelta(delta: number): number {
  let d = delta;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function accuracyToColor(errorRatio: number): string {
  const clamped = Math.max(0, Math.min(1, errorRatio / 0.28));
  if (clamped < 0.35) {
    return '#4ADE80';
  }
  if (clamped < 0.7) {
    return '#FACC15';
  }
  return '#F87171';
}

export function scoreFromErrorRatio(avgErrorRatio: number): number {
  const raw = 100 * (1 - avgErrorRatio * 2.15);
  return Math.round(Math.max(0, Math.min(100, raw)) * 10) / 10;
}

export class CircleStroke {
  points: CirclePoint[] = [];
  targetRadius = 0;
  totalAngle = 0;
  direction: 1 | -1 | 0 = 0;
  wrongWay = false;
  tooClose = false;
  private lastAngle = 0;
  private reverseAccum = 0;
  private errorSum = 0;

  reset(): void {
    this.points = [];
    this.targetRadius = 0;
    this.totalAngle = 0;
    this.direction = 0;
    this.wrongWay = false;
    this.tooClose = false;
    this.lastAngle = 0;
    this.reverseAccum = 0;
    this.errorSum = 0;
  }

  addPoint(x: number, y: number, cx: number, cy: number): CirclePoint | null {
    const dx = x - cx;
    const dy = y - cy;
    const r = Math.hypot(dx, dy);
    if (r < MIN_RADIUS_PX) {
      this.tooClose = true;
    }
    const angle = Math.atan2(dy, dx);

    if (this.points.length === 0) {
      this.targetRadius = r;
      this.lastAngle = angle;
      const p: CirclePoint = { x, y, r, angle, errorRatio: 0 };
      this.points.push(p);
      return p;
    }

    const prev = this.points[this.points.length - 1]!;
    if (Math.hypot(x - prev.x, y - prev.y) < 3) return null;

    const delta = normalizeAngleDelta(angle - this.lastAngle);
    this.lastAngle = angle;

    if (this.direction === 0 && Math.abs(delta) > 0.04) {
      this.direction = delta > 0 ? 1 : -1;
    } else if (this.direction !== 0) {
      if (delta * this.direction < 0) {
        this.reverseAccum += Math.abs(delta);
        if (this.reverseAccum > REVERSE_TOLERANCE_RAD) {
          this.wrongWay = true;
        }
      } else {
        this.reverseAccum = Math.max(0, this.reverseAccum - Math.abs(delta) * 0.5);
      }
    }

    this.totalAngle += delta;
    const errorRatio = this.targetRadius > 0 ? Math.abs(r - this.targetRadius) / this.targetRadius : 1;
    this.errorSum += errorRatio;
    const p: CirclePoint = { x, y, r, angle, errorRatio };
    this.points.push(p);
    return p;
  }

  getLiveScore(): number {
    if (this.points.length <= 1) return 100;
    return scoreFromErrorRatio(this.errorSum / (this.points.length - 1));
  }

  evaluate(): CircleEvaluation {
    const avgRadius =
      this.points.length === 0
        ? 0
        : this.points.reduce((sum, p) => sum + p.r, 0) / this.points.length;

    if (this.tooClose) {
      return { valid: false, score: 0, reason: 'Terlalu dekat dengan titik pusat (min 35px).', avgRadius };
    }
    if (this.wrongWay) {
      return { valid: false, score: 0, reason: 'Arah putaran berbalik drastis (wrong way).', avgRadius };
    }
    if (this.points.length < MIN_POINTS) {
      return { valid: false, score: 0, reason: 'Goresan terlalu pendek — coba buat lingkaran penuh.', avgRadius };
    }
    if (Math.abs(this.totalAngle) < MIN_TOTAL_ANGLE_RAD) {
      return { valid: false, score: 0, reason: 'Lingkaran belum menutup (minimal 325 derajat).', avgRadius };
    }
    return {
      valid: true,
      score: this.getLiveScore(),
      reason: 'Lingkaran sah!',
      avgRadius,
    };
  }
}
