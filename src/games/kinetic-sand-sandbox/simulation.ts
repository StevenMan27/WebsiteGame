import {
  EL_ACID, EL_EMPTY, EL_FIRE, EL_GUNPOWDER, EL_OIL, EL_PLANT,
  EL_SAND, EL_SMOKE, EL_STEAM, EL_STONE, EL_WATER, EL_WOOD, pickColorAbgr,
} from './elements';
import type { ElementId } from './elements';

export const GRID_W = 160;
export const GRID_H = 120;
const TOTAL = GRID_W * GRID_H;

export class SandSimulation {
  cells = new Uint8Array(TOTAL);
  variants = new Uint8Array(TOTAL);
  updated = new Uint8Array(TOTAL);
  private frameTick = 0;
  private imageData: ImageData | null = null;
  private pixels32: Uint32Array | null = null;

  clear(): void {
    this.cells.fill(EL_EMPTY);
    this.variants.fill(0);
    this.updated.fill(0);
  }

  private idx(x: number, y: number): number {
    return y * GRID_W + x;
  }

  private inBounds(x: number, y: number): boolean {
    return x >= 0 && x < GRID_W && y >= 0 && y < GRID_H;
  }

  setCell(x: number, y: number, el: ElementId): void {
    if (!this.inBounds(x, y)) return;
    const i = this.idx(x, y);
    this.cells[i] = el;
    this.variants[i] = Math.floor(Math.random() * 6);
  }

  paintDisc(cx: number, cy: number, radius: number, el: ElementId): void {
    const r = Math.max(1, Math.min(7, radius));
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        if (el !== EL_EMPTY && el !== EL_STONE && el !== EL_WOOD && Math.random() < 0.25) continue;
        const nx = cx + dx;
        const ny = cy + dy;
        if (!this.inBounds(nx, ny)) continue;
        if (el === EL_EMPTY || this.cells[this.idx(nx, ny)] === EL_EMPTY) {
          this.setCell(nx, ny, el);
        }
      }
    }
  }

  /** Interpolasi garis Bresenham agar goresan cepat di layar sentuh tidak putus. */
  paintLine(x0: number, y0: number, x1: number, y1: number, radius: number, el: ElementId): void {
    let cx = Math.round(x0);
    let cy = Math.round(y0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);
    const dx = Math.abs(tx - cx);
    const dy = -Math.abs(ty - cy);
    const sx = cx < tx ? 1 : -1;
    const sy = cy < ty ? 1 : -1;
    let err = dx + dy;
    let guard = 0;
    while (guard++ < 260) {
      this.paintDisc(cx, cy, radius, el);
      if (cx === tx && cy === ty) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; cx += sx; }
      if (e2 <= dx) { err += dx; cy += sy; }
    }
  }

  private swap(a: number, b: number): void {
    const ct = this.cells[a]!;
    const vt = this.variants[a]!;
    this.cells[a] = this.cells[b]!;
    this.variants[a] = this.variants[b]!;
    this.cells[b] = ct;
    this.variants[b] = vt;
    this.updated[a] = 1;
    this.updated[b] = 1;
  }

  private explode(cx: number, cy: number): void {
    const r = 6;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        const nx = cx + dx;
        const ny = cy + dy;
        if (!this.inBounds(nx, ny)) continue;
        const ni = this.idx(nx, ny);
        const cur = this.cells[ni]!;
        if (cur === EL_STONE) continue;
        this.cells[ni] = Math.random() < 0.6 ? EL_FIRE : EL_SMOKE;
        this.variants[ni] = Math.floor(Math.random() * 4);
        this.updated[ni] = 1;
      }
    }
  }

  private isLiquid(el: number): boolean {
    return el === EL_WATER || el === EL_OIL || el === EL_ACID;
  }

  step(): void {
    this.updated.fill(0);
    this.frameTick += 1;
    const leftToRight = (this.frameTick & 1) === 0;

    for (let y = GRID_H - 1; y >= 0; y--) {
      for (let xi = 0; xi < GRID_W; xi++) {
        const x = leftToRight ? xi : GRID_W - 1 - xi;
        const i = this.idx(x, y);
        if (this.updated[i]) continue;
        const el = this.cells[i]!;
        if (el === EL_EMPTY || el === EL_STONE || el === EL_WOOD) continue;

        const dir = Math.random() < 0.5 ? -1 : 1;

        if (el === EL_SAND || el === EL_GUNPOWDER) {
          if (y + 1 < GRID_H) {
            const below = this.idx(x, y + 1);
            const bt = this.cells[below]!;
            if (bt === EL_EMPTY || this.isLiquid(bt)) { this.swap(i, below); continue; }
            for (const d of [dir, -dir]) {
              const nx = x + d;
              if (nx >= 0 && nx < GRID_W) {
                const diag = this.idx(nx, y + 1);
                const dt = this.cells[diag]!;
                if (dt === EL_EMPTY || this.isLiquid(dt)) { this.swap(i, diag); break; }
              }
            }
          }
        } else if (el === EL_WATER || el === EL_OIL || el === EL_ACID) {
          // Acid dissolves stone/wood/sand
          if (el === EL_ACID) {
            let dissolved = false;
            for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]] as const) {
              const nx = x + dx; const ny = y + dy;
              if (!this.inBounds(nx, ny)) continue;
              const ni = this.idx(nx, ny);
              const nt = this.cells[ni]!;
              if (nt === EL_STONE || nt === EL_WOOD || nt === EL_SAND || nt === EL_PLANT) {
                if (Math.random() < 0.14) {
                  this.cells[ni] = EL_SMOKE;
                  this.cells[i] = EL_EMPTY;
                  this.updated[ni] = 1;
                  this.updated[i] = 1;
                  dissolved = true;
                  break;
                }
              }
            }
            if (dissolved) continue;
          }
          // Water grows plant
          if (el === EL_WATER && Math.random() < 0.06) {
            for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]] as const) {
              const nx = x + dx; const ny = y + dy;
              if (!this.inBounds(nx, ny)) continue;
              if (this.cells[this.idx(nx, ny)] === EL_PLANT) {
                this.cells[i] = EL_PLANT;
                this.updated[i] = 1;
                break;
              }
            }
            if (this.updated[i]) continue;
          }
          if (y + 1 < GRID_H && this.cells[this.idx(x, y + 1)] === EL_EMPTY) {
            this.swap(i, this.idx(x, y + 1)); continue;
          }
          if (y + 1 < GRID_H && this.inBounds(x + dir, y + 1) && this.cells[this.idx(x + dir, y + 1)] === EL_EMPTY) {
            this.swap(i, this.idx(x + dir, y + 1)); continue;
          }
          if (this.inBounds(x + dir, y) && this.cells[this.idx(x + dir, y)] === EL_EMPTY) {
            this.swap(i, this.idx(x + dir, y)); continue;
          }
          if (this.inBounds(x - dir, y) && this.cells[this.idx(x - dir, y)] === EL_EMPTY) {
            this.swap(i, this.idx(x - dir, y)); continue;
          }
        } else if (el === EL_FIRE) {
          let exploded = false;
          for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]] as const) {
            const nx = x + dx; const ny = y + dy;
            if (!this.inBounds(nx, ny)) continue;
            const ni = this.idx(nx, ny);
            const nt = this.cells[ni]!;
            if (nt === EL_GUNPOWDER) { this.explode(nx, ny); exploded = true; break; }
            if (nt === EL_WATER) { this.cells[i] = EL_STEAM; this.cells[ni] = EL_STEAM; this.updated[ni] = 1; break; }
            if ((nt === EL_OIL || nt === EL_WOOD || nt === EL_PLANT) && Math.random() < (nt === EL_OIL ? 0.35 : 0.08)) {
              this.cells[ni] = EL_FIRE;
              this.updated[ni] = 1;
            }
          }
          if (exploded) continue;
          if (Math.random() < 0.08) {
            this.cells[i] = Math.random() < 0.3 ? EL_SMOKE : EL_EMPTY;
            continue;
          }
          if (y > 0 && this.cells[this.idx(x, y - 1)] === EL_EMPTY && Math.random() < 0.55) {
            this.swap(i, this.idx(x, y - 1));
          }
        } else if (el === EL_STEAM || el === EL_SMOKE) {
          if (Math.random() < (el === EL_SMOKE ? 0.025 : 0.018)) {
            this.cells[i] = EL_EMPTY; continue;
          }
          if (y > 0 && this.cells[this.idx(x, y - 1)] === EL_EMPTY) {
            this.swap(i, this.idx(x, y - 1)); continue;
          }
          if (y > 0 && this.inBounds(x + dir, y - 1) && this.cells[this.idx(x + dir, y - 1)] === EL_EMPTY) {
            this.swap(i, this.idx(x + dir, y - 1));
          }
        }
      }
    }
  }

  countActive(): number {
    let n = 0;
    for (let i = 0; i < TOTAL; i++) if (this.cells[i] !== EL_EMPTY) n += 1;
    return n;
  }

  renderTo(ctx: CanvasRenderingContext2D): void {
    if (!this.imageData || !this.pixels32) {
      this.imageData = ctx.createImageData(GRID_W, GRID_H);
      this.pixels32 = new Uint32Array(this.imageData.data.buffer);
    }
    const px = this.pixels32;
    for (let i = 0; i < TOTAL; i++) {
      px[i] = pickColorAbgr(this.cells[i]!, this.variants[i]!);
    }
    ctx.putImageData(this.imageData, 0, 0);
  }
}
