import { CELLS, EMPTY, FIRE, GRID_H, GRID_W } from './types';
import type { SandStats } from './types';

// Noise per cell, stable for a run, so fire flickers without random draws each frame.
export function makeNoise(): Uint8Array {
  const noise = new Uint8Array(CELLS);
  for (let i = 0; i < CELLS; i += 1) noise[i] = Math.floor(Math.random() * 256);
  return noise;
}

function swap(grid: Uint8Array, a: number, b: number): void {
  const tmp = grid[a] ?? 0;
  grid[a] = grid[b] ?? 0;
  grid[b] = tmp;
}

type Visit = (grid: Uint8Array, index: number, target: number) => boolean;

// Calls visit on the four orthogonal neighbours; true stops the walk.
function around(grid: Uint8Array, index: number, visit: Visit): boolean {
  const x = index % GRID_W;
  const y = (index - x) / GRID_W;
  if (x > 0 && visit(grid, index, index - 1)) return true;
  if (x + 1 < GRID_W && visit(grid, index, index + 1)) return true;
  if (y > 0 && visit(grid, index, index - GRID_W)) return true;
  if (y + 1 < GRID_H && visit(grid, index, index + GRID_W)) return true;
  return false;
}

function spread(grid: Uint8Array, index: number, value: number, chance: number): void {
  if (Math.random() > chance) return;
  const tx = (index % GRID_W) + Math.floor(Math.random() * 3) - 1;
  const ty = Math.floor(index / GRID_W) + Math.floor(Math.random() * 3) - 1;
  if (tx < 0 || tx >= GRID_W || ty < 0 || ty >= GRID_H) return;
  const target = ty * GRID_W + tx;
  if ((grid[target] ?? 0) === EMPTY) grid[target] = value;
}

function stepPowder(grid: Uint8Array, index: number, dir: number): void {
  const x = index % GRID_W;
  const y = (index - x) / GRID_W;
  if (y + 1 >= GRID_H) return;
  const below = (y + 1) * GRID_W + x;
  if ((grid[below] ?? 0) === EMPTY) {
    swap(grid, index, below);
    return;
  }
  const nx = x + dir;
  if (nx < 0 || nx >= GRID_W) return;
  const diag = (y + 1) * GRID_W + nx;
  if ((grid[diag] ?? 0) === EMPTY) swap(grid, index, diag);
}

function stepLiquid(grid: Uint8Array, index: number, dir: number, spreadChance: number): void {
  const x = index % GRID_W;
  const y = (index - x) / GRID_W;
  if (y + 1 < GRID_H) {
    const below = (y + 1) * GRID_W + x;
    if ((grid[below] ?? 0) === EMPTY) {
      swap(grid, index, below);
      return;
    }
    const nx = x + dir;
    if (nx >= 0 && nx < GRID_W) {
      const diag = (y + 1) * GRID_W + nx;
      if ((grid[diag] ?? 0) === EMPTY) {
        swap(grid, index, diag);
        return;
      }
    }
  }
  if (Math.random() > spreadChance) return;
  const nx = x + dir;
  if (nx < 0 || nx >= GRID_W) return;
  const side = y * GRID_W + nx;
  if ((grid[side] ?? 0) === EMPTY) swap(grid, index, side);
}

function burn(grid: Uint8Array, _index: number, target: number): boolean {
  const value = grid[target] ?? 0;
  if ((value === 4 || value === 6 || value === 8) && Math.random() < 0.3) grid[target] = FIRE;
  return false;
}

function stepFire(grid: Uint8Array, index: number, noise: Uint8Array, dir: number, calm: boolean): void {
  const x = index % GRID_W;
  const y = (index - x) / GRID_W;
  around(grid, index, burn);
  const down = y + 1 < GRID_H ? index + GRID_W : -1;
  if (down >= 0 && (grid[down] ?? 0) === 2 && Math.random() < 0.6) {
    grid[down] = EMPTY;
    return;
  }
  if ((grid[index] ?? 0) !== FIRE) return;
  if (y > 0) {
    const lift = calm ? (noise[index] ?? 0) < 40 ? index - GRID_W : -1 : (noise[index] ?? 0) < 64 ? index - GRID_W : dir > 0 ? index + 1 : index - 1;
    if (lift >= 0 && (grid[lift] ?? 0) === EMPTY) {
      swap(grid, index, lift);
      return;
    }
  }
  if (!calm && Math.random() < 0.14) grid[index] = EMPTY;
}

function waterFire(grid: Uint8Array, _index: number, target: number): boolean {
  if ((grid[target] ?? 0) !== FIRE) return false;
  grid[target] = EMPTY;
  return true;
}

function waterLava(grid: Uint8Array, index: number): boolean {
  const x = index % GRID_W;
  const y = (index - x) / GRID_W;
  for (let d = 0; d < 2; d += 1) {
    const target = d === 0 ? (y + 1 < GRID_H ? index + GRID_W : -1) : (x > 0 ? index - 1 : -1);
    if (target >= 0 && (grid[target] ?? 0) === 10) {
      grid[target] = 5;
      grid[index] = EMPTY;
      return true;
    }
  }
  const right = x + 1 < GRID_W ? index + 1 : -1;
  if (right >= 0 && (grid[right] ?? 0) === 10) {
    grid[right] = 5;
    grid[index] = EMPTY;
    return true;
  }
  return false;
}

function freezeNear(grid: Uint8Array, index: number): boolean {
  if (Math.random() >= 0.012) return false;
  const x = index % GRID_W;
  const y = (index - x) / GRID_W;
  for (let k = 0; k < 3; k += 1) {
    const target = k === 0 ? (x > 0 ? index - 1 : -1) : k === 1 ? (x + 1 < GRID_W ? index + 1 : -1) : (y + 1 < GRID_H ? index + GRID_W : -1);
    if (target >= 0 && (grid[target] ?? 0) === 9) {
      grid[index] = 9;
      return true;
    }
  }
  return false;
}

function stepWater(grid: Uint8Array, index: number, dir: number): void {
  if (waterLava(grid, index)) return;
  if (around(grid, index, waterFire)) return;
  if (freezeNear(grid, index)) return;
  stepLiquid(grid, index, dir, 0.5);
}

function dissolve(grid: Uint8Array, _index: number, target: number): boolean {
  const value = grid[target] ?? 0;
  if (value !== 4 && value !== 5 && value !== 1 && value !== 8 && value !== 9) return false;
  if (Math.random() >= 0.2) return false;
  grid[target] = EMPTY;
  return true;
}

function stepAcid(grid: Uint8Array, index: number, dir: number): void {
  if (around(grid, index, dissolve)) {
    grid[index] = EMPTY;
    return;
  }
  stepLiquid(grid, index, dir, 0.5);
}

function meltIce(grid: Uint8Array, _index: number, target: number): boolean {
  const value = grid[target] ?? 0;
  return (value === FIRE || value === 10) && Math.random() < 0.3;
}

function chillWater(grid: Uint8Array, _index: number, target: number): boolean {
  if ((grid[target] ?? 0) !== 2 || Math.random() >= 0.004) return false;
  grid[target] = 9;
  return true;
}

function stepIce(grid: Uint8Array, index: number): void {
  if (around(grid, index, meltIce)) {
    grid[index] = 2;
    return;
  }
  around(grid, index, chillWater);
}

function stepPlant(grid: Uint8Array, index: number): void {
  const x = index % GRID_W;
  const y = (index - x) / GRID_W;
  if (Math.random() < 0.015) {
    const up = y > 0 ? index - GRID_W : -1;
    const side = index + (Math.random() < 0.5 ? -1 : 1);
    if (up >= 0 && (grid[up] ?? 0) === EMPTY) grid[up] = 8;
    else if (side >= 0 && side < CELLS && Math.floor(side / GRID_W) === y && (grid[side] ?? 0) === EMPTY) grid[side] = 8;
  }
  if (Math.random() < 0.003) around(grid, index, drinkWater);
}

function drinkWater(grid: Uint8Array, _index: number, target: number): boolean {
  if ((grid[target] ?? 0) !== 2) return false;
  grid[target] = EMPTY;
  return true;
}

function lavaTouch(grid: Uint8Array, index: number, target: number): boolean {
  if (target < 0) return false;
  const value = grid[target] ?? 0;
  if (value === 2) {
    grid[target] = EMPTY;
    grid[index] = 5;
    return true;
  }
  if ((value === 4 || value === 8) && Math.random() < 0.2) grid[target] = FIRE;
  else if (value === 1 && Math.random() < 0.04) grid[target] = 5;
  return false;
}

function stepLava(grid: Uint8Array, index: number, noise: Uint8Array, dir: number): void {
  if (around(grid, index, lavaTouch)) return;
  if (Math.random() < 0.02) spread(grid, index, FIRE, 0.2);
  stepLiquid(grid, index, dir, 0.08);
  if ((grid[index] ?? 0) === 10 && (noise[index] ?? 0) < 10) grid[index] = 5;
}

// One pass over the grid, bottom up, with alternating scan direction.
export function stepGrid(grid: Uint8Array, noise: Uint8Array, frame: number, reduceFx: boolean): void {
  const odd = frame % 2 === 1;
  for (let y = GRID_H - 1; y >= 0; y -= 1) {
    const dir = odd ? 1 : -1;
    for (let i = 0; i < GRID_W; i += 1) {
      const index = y * GRID_W + (odd ? i : GRID_W - 1 - i);
      const cell = grid[index] ?? 0;
      if (cell === EMPTY) continue;
      if (cell === 1) stepPowder(grid, index, dir);
      else if (cell === 2) stepWater(grid, index, dir);
      else if (cell === FIRE) stepFire(grid, index, noise, dir, reduceFx);
      else if (cell === 6) stepLiquid(grid, index, dir, 0.3);
      else if (cell === 7) stepAcid(grid, index, dir);
      else if (cell === 8) stepPlant(grid, index);
      else if (cell === 9) stepIce(grid, index);
      else if (cell === 10) stepLava(grid, index, noise, dir);
    }
  }
}

export function clearGrid(grid: Uint8Array): void {
  grid.fill(EMPTY);
}

export function stamp(grid: Uint8Array, cx: number, cy: number, radius: number, value: number): void {
  const r2 = radius * radius;
  for (let y = cy - radius; y <= cy + radius; y += 1) {
    if (y < 0 || y >= GRID_H) continue;
    for (let x = cx - radius; x <= cx + radius; x += 1) {
      if (x < 0 || x >= GRID_W) continue;
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy > r2) continue;
      grid[y * GRID_W + x] = value;
    }
  }
}

export function paintSegment(grid: Uint8Array, x0: number, y0: number, x1: number, y1: number, radius: number, value: number): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    stamp(grid, Math.round(x0 + dx * t), Math.round(y0 + dy * t), radius, value);
  }
}

export function countCells(grid: Uint8Array): SandStats {
  let particles = 0;
  let fire = 0;
  let lava = 0;
  for (let i = 0; i < CELLS; i += 1) {
    const cell = grid[i] ?? 0;
    if (cell === EMPTY) continue;
    particles += 1;
    if (cell === FIRE) fire += 1;
    else if (cell === 10) lava += 1;
  }
  return { particles, fire, lava, frame: 0 };
}
