import type { LifePreset } from './presets';

export const COLS = 80;
export const ROWS = 50;
const TOTAL = COLS * ROWS;

/**
 * Engine Conway's Game of Life dengan double-buffering Uint8Array
 * (zero allocation di dalam loop simulasi) + pelacak usia sel untuk age shading.
 */
export class LifeEngine {
  gridA = new Uint8Array(TOTAL);
  gridB = new Uint8Array(TOTAL);
  ages = new Uint8Array(TOTAL);
  generation = 0;
  population = 0;

  clear(): void {
    this.gridA.fill(0);
    this.gridB.fill(0);
    this.ages.fill(0);
    this.generation = 0;
    this.population = 0;
  }

  randomize(density = 0.24): void {
    this.clear();
    let pop = 0;
    for (let i = 0; i < TOTAL; i++) {
      if (Math.random() < density) {
        this.gridA[i] = 1;
        this.ages[i] = 1;
        pop += 1;
      }
    }
    this.population = pop;
  }

  applyPreset(preset: LifePreset): void {
    this.clear();
    let maxR = 0;
    let maxC = 0;
    for (const [r, c] of preset.cells) {
      if (r > maxR) maxR = r;
      if (c > maxC) maxC = c;
    }
    const offsetR = Math.floor((ROWS - maxR) / 2);
    const offsetC = Math.floor((COLS - maxC) / 2);
    let pop = 0;
    for (const [dr, dc] of preset.cells) {
      const r = offsetR + dr;
      const c = offsetC + dc;
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) continue;
      const idx = r * COLS + c;
      this.gridA[idx] = 1;
      this.ages[idx] = 1;
      pop += 1;
    }
    this.population = pop;
  }

  setCell(r: number, c: number, alive: boolean): void {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;
    const idx = r * COLS + c;
    const cur = this.gridA[idx] === 1;
    if (cur === alive) return;
    this.gridA[idx] = alive ? 1 : 0;
    this.ages[idx] = alive ? 1 : 0;
    this.population += alive ? 1 : -1;
  }

  getCell(r: number, c: number): number {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return 0;
    return this.gridA[r * COLS + c] ?? 0;
  }

  step(wrap: boolean): void {
    const src = this.gridA;
    const dst = this.gridB;
    const ages = this.ages;
    let pop = 0;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        let neighbors = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            let nr = r + dr;
            let nc = c + dc;
            if (wrap) {
              if (nr < 0) nr = ROWS - 1;
              else if (nr >= ROWS) nr = 0;
              if (nc < 0) nc = COLS - 1;
              else if (nc >= COLS) nc = 0;
            } else if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) {
              continue;
            }
            neighbors += src[nr * COLS + nc] ?? 0;
          }
        }
        const idx = r * COLS + c;
        const alive = src[idx] === 1;
        const nextAlive = alive ? neighbors === 2 || neighbors === 3 : neighbors === 3;
        dst[idx] = nextAlive ? 1 : 0;
        if (nextAlive) {
          ages[idx] = Math.min(255, (ages[idx] ?? 0) + 1);
          pop += 1;
        } else {
          ages[idx] = 0;
        }
      }
    }

    // Swap buffer references (zero GC)
    this.gridA = dst;
    this.gridB = src;
    this.generation += 1;
    this.population = pop;
  }
}
