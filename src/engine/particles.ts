/**
 * Zero-GC pre-allocated ParticlePool (capped at MAX_PARTICLES = 280)
 * for steady 60-144 FPS canvas feedback. Re-exports FloatingTextPool.
 */

export { FloatingTextPool, MAX_FLOATING_TEXTS } from './floatingText';

export const MAX_PARTICLES = 280;
const GROUND_RESTITUTION = 0.45;

export type ParticleKind =
  | 'confetti'
  | 'spark'
  | 'ring'
  | 'smoke'
  | 'star'
  | 'debris'
  | 'bubble'
  | 'ember';

interface ParticleSlot {
  active: boolean;
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  size: number;
  maxSize: number;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  color: string;
}

const CONFETTI_PALETTE = ['#2563EB', '#F59E0B', '#047857', '#DC2626', '#06B6D4', '#F8FAFC'] as const;

export class ParticlePool {
  private readonly slots: ParticleSlot[];
  private cursor = 0;

  constructor(capacity = MAX_PARTICLES) {
    const safeCap = Math.min(MAX_PARTICLES, Math.max(1, Math.floor(capacity)));
    this.slots = Array.from({ length: safeCap }, () => ({
      active: false,
      kind: 'spark',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      gravity: 0,
      drag: 0,
      size: 4,
      maxSize: 20,
      rotation: 0,
      vRot: 0,
      life: 0,
      maxLife: 0.5,
      color: '#2563EB',
    }));
  }

  private acquire(): ParticleSlot | null {
    const len = this.slots.length;
    for (let i = 0; i < len; i += 1) {
      const idx = (this.cursor + i) % len;
      const slot = this.slots[idx];
      if (slot && !slot.active) {
        this.cursor = (idx + 1) % len;
        return slot;
      }
    }
    const fallback = this.slots[this.cursor];
    this.cursor = (this.cursor + 1) % len;
    return fallback ?? null;
  }

  confettiBurst(x: number, y: number, count = 28): void {
    const clamped = Math.min(count, 60);
    for (let i = 0; i < clamped; i += 1) {
      const p = this.acquire();
      if (!p) break;
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.9;
      const speed = 130 + Math.random() * 240;
      p.active = true;
      p.kind = 'confetti';
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - 60;
      p.gravity = 420;
      p.drag = 1.8;
      p.size = 5 + Math.random() * 5;
      p.maxSize = p.size;
      p.rotation = Math.random() * Math.PI * 2;
      p.vRot = (Math.random() - 0.5) * 11;
      p.maxLife = 0.75 + Math.random() * 0.65;
      p.life = p.maxLife;
      p.color = CONFETTI_PALETTE[i % CONFETTI_PALETTE.length] ?? '#2563EB';
    }
  }

  sparkImpact(x: number, y: number, color = '#FBBF24', count = 12): void {
    const clamped = Math.min(count, 32);
    for (let i = 0; i < clamped; i += 1) {
      const p = this.acquire();
      if (!p) break;
      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 210;
      p.active = true;
      p.kind = 'spark';
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.gravity = 220;
      p.drag = 2.2;
      p.size = 2 + Math.random() * 2.5;
      p.maxSize = p.size;
      p.rotation = angle;
      p.vRot = 0;
      p.maxLife = 0.25 + Math.random() * 0.25;
      p.life = p.maxLife;
      p.color = color;
    }
  }

  debrisBurst(x: number, y: number, color = '#94A3B8', count = 10): void {
    const clamped = Math.min(count, 28);
    for (let i = 0; i < clamped; i += 1) {
      const p = this.acquire();
      if (!p) break;
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.2;
      const speed = 90 + Math.random() * 190;
      p.active = true;
      p.kind = 'debris';
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.gravity = 560;
      p.drag = 0.6;
      p.size = 3 + Math.random() * 4.5;
      p.maxSize = p.size;
      p.rotation = Math.random() * Math.PI * 2;
      p.vRot = (Math.random() - 0.5) * 14;
      p.maxLife = 0.55 + Math.random() * 0.45;
      p.life = p.maxLife;
      p.color = color;
    }
  }

  bubbleRise(x: number, y: number, color = '#93C5FD', count = 6): void {
    const clamped = Math.min(count, 16);
    for (let i = 0; i < clamped; i += 1) {
      const p = this.acquire();
      if (!p) break;
      p.active = true;
      p.kind = 'bubble';
      p.x = x + (Math.random() - 0.5) * 14;
      p.y = y + (Math.random() - 0.5) * 8;
      p.vx = (Math.random() - 0.5) * 22;
      p.vy = -(32 + Math.random() * 48);
      p.gravity = -18;
      p.drag = 1.2;
      p.size = 2.5 + Math.random() * 4;
      p.maxSize = p.size * 1.35;
      p.rotation = 0;
      p.vRot = 0;
      p.maxLife = 0.8 + Math.random() * 0.7;
      p.life = p.maxLife;
      p.color = color;
    }
  }

  emberRise(x: number, y: number, color = '#F97316', count = 8): void {
    const clamped = Math.min(count, 20);
    for (let i = 0; i < clamped; i += 1) {
      const p = this.acquire();
      if (!p) break;
      p.active = true;
      p.kind = 'ember';
      p.x = x + (Math.random() - 0.5) * 12;
      p.y = y;
      p.vx = (Math.random() - 0.5) * 44;
      p.vy = -(60 + Math.random() * 90);
      p.gravity = -24;
      p.drag = 1.1;
      p.size = 1.6 + Math.random() * 2.2;
      p.maxSize = p.size;
      p.rotation = 0;
      p.vRot = 0;
      p.maxLife = 0.45 + Math.random() * 0.5;
      p.life = p.maxLife;
      p.color = color;
    }
  }

  rippleRing(x: number, y: number, color = '#3B82F6', maxRadius = 48): void {
    const p = this.acquire();
    if (!p) return;
    p.active = true;
    p.kind = 'ring';
    p.x = x;
    p.y = y;
    p.vx = 0;
    p.vy = 0;
    p.gravity = 0;
    p.drag = 0;
    p.size = 6;
    p.maxSize = Math.max(12, maxRadius);
    p.rotation = 0;
    p.vRot = 0;
    p.maxLife = 0.36;
    p.life = p.maxLife;
    p.color = color;
  }

  smokeTrail(x: number, y: number, vx = 0, vy = -20, color = '#94A3B8'): void {
    const p = this.acquire();
    if (!p) return;
    p.active = true;
    p.kind = 'smoke';
    p.x = x + (Math.random() - 0.5) * 4;
    p.y = y + (Math.random() - 0.5) * 4;
    p.vx = vx + (Math.random() - 0.5) * 18;
    p.vy = vy + (Math.random() - 0.5) * 18;
    p.gravity = -18;
    p.drag = 1.4;
    p.size = 4;
    p.maxSize = 14 + Math.random() * 6;
    p.rotation = 0;
    p.vRot = 0;
    p.maxLife = 0.45 + Math.random() * 0.3;
    p.life = p.maxLife;
    p.color = color;
  }

  starDust(x: number, y: number, vx = 0, vy = 8, color = '#E2E8F0'): void {
    const p = this.acquire();
    if (!p) return;
    p.active = true;
    p.kind = 'star';
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.gravity = 0;
    p.drag = 0;
    p.size = 1.2 + Math.random() * 2;
    p.maxSize = p.size;
    p.rotation = 0;
    p.vRot = 0;
    p.maxLife = 1.2 + Math.random() * 1.4;
    p.life = p.maxLife;
    p.color = color;
  }

  update(dt: number, groundY?: number): void {
    const safeDt = Math.max(0, Math.min(0.05, dt));
    for (let i = 0; i < this.slots.length; i += 1) {
      const p = this.slots[i];
      if (!p || !p.active) continue;
      p.life -= safeDt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      if (p.drag > 0) {
        const decay = Math.exp(-p.drag * safeDt);
        p.vx *= decay;
        p.vy *= decay;
      }
      p.vy += p.gravity * safeDt;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.rotation += p.vRot * safeDt;

      if (
        groundY !== undefined &&
        (p.kind === 'debris' || p.kind === 'confetti') &&
        p.y + p.size * 0.5 >= groundY &&
        p.vy > 0
      ) {
        p.y = groundY - p.size * 0.5;
        p.vy = -p.vy * GROUND_RESTITUTION;
        p.vx *= 0.72;
        p.vRot *= 0.65;
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (let i = 0; i < this.slots.length; i += 1) {
      const p = this.slots[i];
      if (!p || !p.active) continue;
      const ratio = Math.max(0, Math.min(1, p.life / p.maxLife));
      const progress = 1 - ratio;
      ctx.globalAlpha = ratio;

      if (p.kind === 'confetti' || p.kind === 'debris') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        const h = p.kind === 'confetti' ? p.size * 0.6 : p.size * 0.85;
        ctx.fillRect(-p.size * 0.5, -h * 0.5, p.size, h);
        ctx.restore();
      } else if (p.kind === 'spark') {
        ctx.strokeStyle = p.color;
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(1, p.size * ratio);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.025, p.y - p.vy * 0.025);
        ctx.stroke();
      } else if (p.kind === 'ring') {
        const radius = p.size + (p.maxSize - p.size) * (1 - (1 - progress) * (1 - progress));
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1, 3 * ratio);
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'smoke') {
        const radius = p.size + (p.maxSize - p.size) * progress;
        ctx.globalAlpha = ratio * 0.45;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'bubble') {
        const radius = p.size + (p.maxSize - p.size) * progress;
        ctx.globalAlpha = ratio * 0.7;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.8, p.size * (p.kind === 'ember' ? ratio : 1)), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  clear(): void {
    for (let i = 0; i < this.slots.length; i += 1) {
      const p = this.slots[i];
      if (p) p.active = false;
    }
  }
}
