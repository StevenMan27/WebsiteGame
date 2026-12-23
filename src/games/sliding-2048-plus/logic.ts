import type { SwipeDirection } from '../../engine/usePointer';
import { isRecord } from '../../engine/security';

export type Size = 4 | 5;
export const WIN_VALUE = 2048;
export const UNDO_QUOTA = 3;

export interface Tile {
  id: number;
  value: number;
  r: number;
  c: number;
  merged: boolean;
  fresh: boolean;
}

export interface Snapshot {
  tiles: Tile[];
  score: number;
}

export interface BoardState {
  size: Size;
  tiles: Tile[];
  score: number;
  won: boolean;
  keepPlaying: boolean;
  over: boolean;
  undoLeft: number;
  history: Snapshot[];
}

export interface MoveResult {
  state: BoardState;
  moved: boolean;
  gained: number;
  mergedCount: number;
  reachedWin: boolean;
}

let nextId = 1;
const makeTile = (value: number, r: number, c: number, fresh: boolean): Tile => ({
  id: nextId++,
  value,
  r,
  c,
  merged: false,
  fresh,
});

function spawn(tiles: Tile[], size: Size): Tile[] {
  const taken = new Set(tiles.map((t) => t.r * size + t.c));
  const free: number[] = [];
  for (let i = 0; i < size * size; i++) if (!taken.has(i)) free.push(i);
  if (free.length === 0) return tiles;
  const pick = free[Math.floor(Math.random() * free.length)] ?? 0;
  const value = Math.random() < 0.9 ? 2 : 4;
  return [...tiles, makeTile(value, Math.floor(pick / size), pick % size, true)];
}

export function newGame(size: Size): BoardState {
  let tiles: Tile[] = [];
  tiles = spawn(spawn(tiles, size), size);
  return { size, tiles, score: 0, won: false, keepPlaying: false, over: false, undoLeft: UNDO_QUOTA, history: [] };
}

/** Gabungkan satu baris (sudah berurutan ke arah gerak). Anti double-merge: [2,2,4,0] -> [4,4,0,0]. */
export function slideLine(values: readonly number[]): { out: number[]; gained: number } {
  const packed = values.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < packed.length; i++) {
    const cur = packed[i] ?? 0;
    const nxt = packed[i + 1];
    if (nxt !== undefined && nxt === cur) {
      out.push(cur * 2);
      gained += cur * 2;
      i++;
    } else {
      out.push(cur);
    }
  }
  while (out.length < values.length) out.push(0);
  return { out, gained };
}

export function canMove(tiles: readonly Tile[], size: Size): boolean {
  if (tiles.length < size * size) return true;
  const grid = new Map(tiles.map((t) => [t.r * size + t.c, t.value]));
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const v = grid.get(r * size + c);
      if (c + 1 < size && grid.get(r * size + c + 1) === v) return true;
      if (r + 1 < size && grid.get((r + 1) * size + c) === v) return true;
    }
  }
  return false;
}

export function move(state: BoardState, dir: SwipeDirection): MoveResult {
  const { size } = state;
  const byPos = new Map(state.tiles.map((t) => [t.r * size + t.c, t]));
  const next: Tile[] = [];
  let gained = 0;
  let mergedCount = 0;
  let moved = false;
  let reachedWin = false;

  for (let line = 0; line < size; line++) {
    const cells: [number, number][] = [];
    for (let k = 0; k < size; k++) {
      if (dir === 'left') cells.push([line, k]);
      else if (dir === 'right') cells.push([line, size - 1 - k]);
      else if (dir === 'up') cells.push([k, line]);
      else cells.push([size - 1 - k, line]);
    }
    const src = cells.map(([r, c]) => byPos.get(r * size + c));
    const present = src.filter((t): t is Tile => t !== undefined);
    let slot = 0;
    for (let i = 0; i < present.length; i++) {
      const a = present[i];
      if (!a) continue;
      const b = present[i + 1];
      const dest = cells[slot];
      if (!dest) break;
      if (b && b.value === a.value) {
        const value = a.value * 2;
        const t = makeTile(value, dest[0], dest[1], false);
        t.merged = true;
        next.push(t);
        gained += value;
        mergedCount += 1;
        if (value === WIN_VALUE) reachedWin = true;
        i++;
      } else {
        next.push({ ...a, r: dest[0], c: dest[1], merged: false, fresh: false });
      }
      slot++;
    }
  }

  for (const t of next) {
    if (!t.merged) {
      const old = state.tiles.find((o) => o.id === t.id);
      if (old && (old.r !== t.r || old.c !== t.c)) moved = true;
    }
  }
  if (mergedCount > 0) moved = true;
  if (!moved) return { state, moved: false, gained: 0, mergedCount: 0, reachedWin: false };

  const tiles = spawn(next, size);
  const score = state.score + gained;
  const won = state.won || reachedWin;
  const snap: Snapshot = { tiles: state.tiles.map((t) => ({ ...t })), score: state.score };
  return {
    state: {
      ...state,
      tiles,
      score,
      won,
      over: !canMove(tiles, size),
      history: [...state.history, snap].slice(-UNDO_QUOTA),
    },
    moved: true,
    gained,
    mergedCount,
    reachedWin: reachedWin && !state.won,
  };
}

export function undo(state: BoardState): BoardState {
  const snap = state.history[state.history.length - 1];
  if (!snap || state.undoLeft <= 0) return state;
  return {
    ...state,
    tiles: snap.tiles.map((t) => ({ ...t, merged: false, fresh: false })),
    score: snap.score,
    over: false,
    undoLeft: state.undoLeft - 1,
    history: state.history.slice(0, -1),
  };
}

export interface SavedBoard {
  size: Size;
  cells: number[];
  score: number;
  won: boolean;
  keepPlaying: boolean;
  undoLeft: number;
}

export function serialize(s: BoardState): SavedBoard {
  const cells = new Array<number>(s.size * s.size).fill(0);
  for (const t of s.tiles) cells[t.r * s.size + t.c] = t.value;
  return { size: s.size, cells, score: s.score, won: s.won, keepPlaying: s.keepPlaying, undoLeft: s.undoLeft };
}

export function validateSaved(raw: unknown): SavedBoard | null {
  if (!isRecord(raw)) return null;
  const o = raw;
  const size = o.size;
  if (size !== 4 && size !== 5) return null;
  const cells = o.cells;
  if (!Array.isArray(cells) || cells.length !== size * size) return null;
  const nums: number[] = [];
  for (const v of cells) {
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > 1 << 20) return null;
    if (v !== 0 && (v & (v - 1)) !== 0) return null;
    nums.push(v);
  }
  const score = o.score;
  const undoLeft = o.undoLeft;
  if (typeof score !== 'number' || !Number.isFinite(score) || score < 0) return null;
  if (typeof undoLeft !== 'number' || !Number.isInteger(undoLeft) || undoLeft < 0 || undoLeft > UNDO_QUOTA) return null;
  return {
    size,
    cells: nums,
    score,
    won: o.won === true,
    keepPlaying: o.keepPlaying === true,
    undoLeft,
  };
}

export function restore(saved: SavedBoard): BoardState {
  const tiles: Tile[] = [];
  saved.cells.forEach((v, i) => {
    if (v > 0) tiles.push(makeTile(v, Math.floor(i / saved.size), i % saved.size, false));
  });
  return {
    size: saved.size,
    tiles,
    score: saved.score,
    won: saved.won,
    keepPlaying: saved.keepPlaying,
    over: tiles.length > 0 && !canMove(tiles, saved.size),
    undoLeft: saved.undoLeft,
    history: [],
  };
}
