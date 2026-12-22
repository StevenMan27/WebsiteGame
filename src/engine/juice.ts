/**
 * Frame-rate independent motion damping and game-feel primitives (shake, hit-stop, squash-stretch).
 */

export function damp(curr: number, target: number, lambda: number, dt: number): number {
  if (dt <= 0) return curr;
  return curr + (target - curr) * (1 - Math.exp(-lambda * dt));
}

export function dampAngle(curr: number, target: number, lambda: number, dt: number): number {
  const diff = ((target - curr + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return curr + diff * (1 - Math.exp(-lambda * Math.max(0, dt)));
}

export interface ShakeOffset {
  x: number;
  y: number;
}

export class ScreenShake {
  private amplitude = 0;
  private duration = 0;
  private remaining = 0;
  private dirX = 0;
  private dirY = 0;

  trigger(
    amplitudePx = 4,
    durationSec = 0.11,
    dirX = 0,
    dirY = 0,
    reducedMotion = false
  ): void {
    if (reducedMotion) {
      this.amplitude = 0;
      this.remaining = 0;
      return;
    }
    this.amplitude = Math.max(this.amplitude, Math.min(8, Math.max(0, amplitudePx)));
    this.duration = Math.max(0.05, Math.min(0.4, durationSec));
    this.remaining = this.duration;
    this.dirX = dirX;
    this.dirY = dirY;
  }

  update(dt: number, reducedMotion = false): ShakeOffset {
    if (reducedMotion || this.remaining <= 0 || this.amplitude <= 0) {
      this.remaining = 0;
      return { x: 0, y: 0 };
    }
    this.remaining = Math.max(0, this.remaining - Math.max(0, dt));
    const decay = this.duration > 0 ? this.remaining / this.duration : 0;
    const strength = this.amplitude * decay * decay;
    const hasDir = this.dirX !== 0 || this.dirY !== 0;
    if (hasDir) {
      const mag = Math.hypot(this.dirX, this.dirY) || 1;
      const wave = Math.sin(this.remaining * 95);
      const jitter = (Math.random() - 0.5) * 0.6;
      return {
        x: ((this.dirX / mag) * wave + jitter) * strength,
        y: ((this.dirY / mag) * wave + jitter) * strength,
      };
    }
    return {
      x: (Math.random() * 2 - 1) * strength,
      y: (Math.random() * 2 - 1) * strength,
    };
  }

  reset(): void {
    this.amplitude = 0;
    this.duration = 0;
    this.remaining = 0;
  }
}

export class HitStop {
  private remaining = 0;

  trigger(durationSec = 0.036): void {
    this.remaining = Math.max(this.remaining, Math.min(0.08, Math.max(0, durationSec)));
  }

  /**
   * Returns true while simulation physics should freeze for the current frame.
   */
  consume(dt: number): boolean {
    if (this.remaining <= 0) return false;
    this.remaining = Math.max(0, this.remaining - Math.max(0, dt));
    return true;
  }

  reset(): void {
    this.remaining = 0;
  }
}

export class HitFlash {
  private remaining = 0;

  trigger(durationSec = 0.06): void {
    this.remaining = Math.max(this.remaining, Math.min(0.15, Math.max(0, durationSec)));
  }

  update(dt: number): boolean {
    if (this.remaining <= 0) return false;
    this.remaining = Math.max(0, this.remaining - Math.max(0, dt));
    return this.remaining > 0;
  }

  reset(): void {
    this.remaining = 0;
  }
}

export class SquashStretch {
  scaleX = 1;
  scaleY = 1;

  punch(sx = 1.08, sy = 0.92, reducedMotion = false): void {
    if (reducedMotion) {
      this.scaleX = 1;
      this.scaleY = 1;
      return;
    }
    this.scaleX = sx;
    this.scaleY = sy;
  }

  update(dt: number, lambda = 16, reducedMotion = false): void {
    if (reducedMotion) {
      this.scaleX = 1;
      this.scaleY = 1;
      return;
    }
    this.scaleX = damp(this.scaleX, 1, lambda, dt);
    this.scaleY = damp(this.scaleY, 1, lambda, dt);
    if (Math.abs(this.scaleX - 1) < 0.001) this.scaleX = 1;
    if (Math.abs(this.scaleY - 1) < 0.001) this.scaleY = 1;
  }

  reset(): void {
    this.scaleX = 1;
    this.scaleY = 1;
  }
}
