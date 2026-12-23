/**
 * Zero-GC pre-allocated FloatingTextPool for steady 60-144 FPS score pops,
 * combat feedback, and milestone labels.
 */

export const MAX_FLOATING_TEXTS = 32;

const TEXT_DRAG = 2.4;
const OUTLINE_COLOR = 'rgba(15, 23, 42, 0.72)';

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
      vy: -52,
      life: 0,
      maxLife: 0.65,
      color: '#F8FAFC',
      size: 16,
    }));
  }

  private acquire(): FloatingTextSlot | null {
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

  spawn(text: string, x: number, y: number, color = '#FBBF24', size = 16, duration = 0.65): void {
    const slot = this.acquire();
    if (!slot) return;
    const safeX = Number.isFinite(x) ? x : 0;
    const safeY = Number.isFinite(y) ? y : 0;
    const safeSize = Number.isFinite(size) ? Math.max(8, Math.min(72, size)) : 16;
    const safeDuration = Number.isFinite(duration) ? duration : 0.65;
    const safeText = text.length > 48 ? `${text.slice(0, 47)}…` : text;
    slot.active = true;
    slot.text = safeText;
    slot.x = safeX;
    slot.y = safeY;
    slot.vy = -56;
    slot.maxLife = Math.max(0.25, Math.min(2, safeDuration));
    slot.life = slot.maxLife;
    slot.color = color;
    slot.size = safeSize;
  }

  update(dt: number): void {
    const safeDt = Math.max(0, Math.min(0.05, dt));
    const decay = Math.exp(-TEXT_DRAG * safeDt);
    for (let i = 0; i < this.slots.length; i += 1) {
      const t = this.slots[i];
      if (!t || !t.active) continue;
      t.life -= safeDt;
      if (t.life <= 0) {
        t.active = false;
        continue;
      }
      t.y += t.vy * safeDt;
      t.vy *= decay;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3;
    let lastFontSize = -1;

    for (let i = 0; i < this.slots.length; i += 1) {
      const t = this.slots[i];
      if (!t || !t.active) continue;
      const ratio = Math.max(0, Math.min(1, t.life / t.maxLife));
      const progress = 1 - ratio;
      // Pop-in scale: 0.85 -> 1.12 -> 1.0 within the first 20% of lifetime.
      let scale = 1;
      if (progress < 0.1) {
        scale = 0.85 + (progress / 0.1) * 0.27;
      } else if (progress < 0.2) {
        scale = 1.12 - ((progress - 0.1) / 0.1) * 0.12;
      }

      ctx.save();
      ctx.globalAlpha = ratio;
      ctx.translate(t.x, t.y);
      ctx.scale(scale, scale);
      if (t.size !== lastFontSize) {
        lastFontSize = t.size;
        ctx.font = `700 ${t.size}px "JetBrains Mono", ui-monospace, monospace`;
      }
      ctx.strokeText(t.text, 0, 0);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  clear(): void {
    for (let i = 0; i < this.slots.length; i += 1) {
      const t = this.slots[i];
      if (t) t.active = false;
    }
  }
}
