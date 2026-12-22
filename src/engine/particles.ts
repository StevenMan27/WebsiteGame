/**
 * Zero-GC pre-allocated ParticlePool (capped at MAX_PARTICLES = 150)
 * and FloatingTextPool (capped at 32) for steady 60-144 FPS canvas feedback.
 */

export const MAX_PARTICLES = 150;
export const MAX_FLOATING_TEXTS = 32;

export type ParticleKind = 'confetti' | 'spark' | 'ring' | 'smoke' | 'star';

interface ParticleSlot {
  active: boolean;
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  size: number;
  maxSize: number;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  color: string;
}

interface FloatingTextSlot {
  active: boolean;
  text: string;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const CONFETTI_PALETTE = ['#2563EB', '#F59E0B', '#10B981', '#EF4444', '#06B6D4', '#F8FAFC'] as const;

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
      size: 4,
      maxSize: 20,
      rotation: 0,
      vRot: 0,
      life: 0,
      maxLife: 0.5,
      color: '#2563EB',
    }));
  }

  private acquire(): ParticleSlot {
    const len = this.slots.length;
    for (let i = 0; i < len; i++) {
      const idx = (this.cursor + i) % len;
      const slot = this.slots[idx];
      if (slot && !slot.active) {
        this.cursor = (idx + 1) % len;
        return slot;
      }
    }
    const fallback = this.slots[this.cursor] as ParticleSlot;
    this.cursor = (this.cursor + 1) % len;
    return fallback;
  }

  confettiBurst(x: number, y: number, count = 28): void {
    const clamped = Math.min(count, 60);
    for (let i = 0; i < clamped; i++) {
      const p = this.acquire();
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.9;
      const speed = 130 + Math.random() * 240;
      p.active = true;
      p.kind = 'confetti';
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - 60;
      p.gravity = 420;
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
    for (let i = 0; i < clamped; i++) {
      const p = this.acquire();
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 190;
      p.active = true;
      p.kind = 'spark';
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.gravity = 220;
      p.size = 2.5 + Math.random() * 3;
      p.maxSize = p.size;
      p.rotation = angle;
      p.vRot = 0;
      p.maxLife = 0.25 + Math.random() * 0.25;
      p.life = p.maxLife;
      p.color = color;
    }
  }

  rippleRing(x: number, y: number, color = '#3B82F6', maxRadius = 48): void {
    const p = this.acquire();
    p.active = true;
    p.kind = 'ring';
    p.x = x;
    p.y = y;
    p.vx = 0;
    p.vy = 0;
    p.gravity = 0;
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
    p.active = true;
    p.kind = 'smoke';
    p.x = x + (Math.random() - 0.5) * 4;
    p.y = y + (Math.random() - 0.5) * 4;
    p.vx = vx + (Math.random() - 0.5) * 18;
    p.vy = vy + (Math.random() - 0.5) * 18;
    p.gravity = -18;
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
    p.active = true;
    p.kind = 'star';
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.gravity = 0;
    p.size = 1.2 + Math.random() * 2;
    p.maxSize = p.size;
    p.rotation = 0;
    p.vRot = 0;
    p.maxLife = 1.2 + Math.random() * 1.4;
    p.life = p.maxLife;
    p.color = color;
  }

  update(dt: number): void {
    const safeDt = Math.max(0, Math.min(0.05, dt));
    for (let i = 0; i < this.slots.length; i++) {
      const p = this.slots[i];
      if (!p || !p.active) continue;
      p.life -= safeDt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * safeDt;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.rotation += p.vRot * safeDt;
      if (p.kind === 'confetti') {
        p.vx *= 1 - Math.min(0.95, safeDt * 1.8);
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (let i = 0; i < this.slots.length; i++) {
      const p = this.slots[i];
      if (!p || !p.active) continue;
      const ratio = Math.max(0, Math.min(1, p.life / p.maxLife));
      const progress = 1 - ratio;
      ctx.globalAlpha = ratio;

      if (p.kind === 'confetti') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        ctx.restore();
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
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.8, p.size * (p.kind === 'spark' ? ratio : 1)), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  clear(): void {
    for (let i = 0; i < this.slots.length; i++) {
      const p = this.slots[i];
      if (p) p.active = false;
    }
  }
}

export class FloatingTextPool {
  private readonly slots: FloatingTextSlot[];
  private cursor = 0;

  constructor(capacity = MAX_FLOATING_TEXTS) {
    const safeCap = Math.min(MAX_FLOATING_TEXTS, Math.max(1, Math.floor(capacity)));
    this.slots = Array.from({ length: safeCap }, () => ({
      active: false,
      text: '',
      x: 0,
      y: 0,
      vy: -48,
      life: 0,
      maxLife: 0.65,
      color: '#F8FAFC',
      size: 16,
    }));
  }

  spawn(text: string, x: number, y: number, color = '#FBBF24', size = 16, duration = 0.65): void {
    const slot = this.slots[this.cursor] as FloatingTextSlot;
    this.cursor = (this.cursor + 1) % this.slots.length;
    slot.active = true;
    slot.text = text;
    slot.x = x;
    slot.y = y;
    slot.vy = -52;
    slot.maxLife = Math.max(0.25, Math.min(2, duration));
    slot.life = slot.maxLife;
    slot.color = color;
    slot.size = size;
  }

  update(dt: number): void {
    const safeDt = Math.max(0, Math.min(0.05, dt));
    for (let i = 0; i < this.slots.length; i++) {
      const t = this.slots[i];
      if (!t || !t.active) continue;
      t.life -= safeDt;
      if (t.life <= 0) {
        t.active = false;
        continue;
      }
      t.y += t.vy * safeDt;
      t.vy *= 1 - Math.min(0.95, safeDt * 2.4);
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < this.slots.length; i++) {
      const t = this.slots[i];
      if (!t || !t.active) continue;
      const ratio = Math.max(0, Math.min(1, t.life / t.maxLife));
      ctx.globalAlpha = ratio;
      ctx.font = `700 ${t.size}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.restore();
  }

  clear(): void {
    for (let i = 0; i < this.slots.length; i++) {
      const t = this.slots[i];
      if (t) t.active = false;
    }
  }
}
