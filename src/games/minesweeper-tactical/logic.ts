import {
  NEIGHBORS,
  bfsReveal,
  cellIndex,
  finalizeWin,
  placeMines,
  revealAllMines,
} from './boardGen';

export { cellIndex, createEmptyBoard } from './boardGen';

export type DifficultyId = 'beginner' | 'intermediate' | 'expert';

export interface DifficultyConfig {
  id: DifficultyId;
  label: string;
  rows: number;
  cols: number;
  mines: number;
}

export const DIFFICULTIES: readonly DifficultyConfig[] = [
  { id: 'beginner', label: 'Pemula (9x9)', rows: 9, cols: 9, mines: 10 },
  { id: 'intermediate', label: 'Menengah (16x16)', rows: 16, cols: 16, mines: 40 },
  { id: 'expert', label: 'Ahli (16x30)', rows: 16, cols: 30, mines: 99 },
];

export interface Cell {
  row: number;
  col: number;
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  exploded: boolean;
  wrongFlag: boolean;
  adjacent: number;
  revealDelay: number;
}

export type GamePhase = 'ready' | 'playing' | 'won' | 'lost';

export interface BoardState {
  config: DifficultyConfig;
  cells: Cell[];
  phase: GamePhase;
  generated: boolean;
  flagsUsed: number;
  revealedCount: number;
}

export interface ActionResult {
  state: BoardState;
  changed: boolean;
  revealedNow: number;
  hitMine: boolean;
  wonNow: boolean;
  flaggedNow: boolean | null;
}

export function revealCell(state: BoardState, r: number, c: number): ActionResult {
  const noOp: ActionResult = {
    state,
    changed: false,
    revealedNow: 0,
    hitMine: false,
    wonNow: false,
    flaggedNow: null,
  };
  if (state.phase === 'won' || state.phase === 'lost') return noOp;
  const idx = cellIndex(state.config.cols, r, c);
  const target = state.cells[idx];
  if (!target || target.revealed || target.flagged) return noOp;

  const cells = state.generated
    ? state.cells.map((cell) => ({ ...cell, revealDelay: 0 }))
    : placeMines(state.cells, state.config, r, c);
  const cell = cells[idx];
  if (!cell) return noOp;

  if (cell.mine) {
    revealAllMines(cells, idx);
    return {
      state: { ...state, cells, phase: 'lost', generated: true },
      changed: true,
      revealedNow: 0,
      hitMine: true,
      wonNow: false,
      flaggedNow: null,
    };
  }

  const opened = bfsReveal(cells, state.config, idx);
  const revealedCount = state.revealedCount + opened;
  const wonNow = finalizeWin(cells, state.config, revealedCount);
  const flagsUsed = wonNow ? state.config.mines : state.flagsUsed;
  return {
    state: {
      ...state,
      cells,
      phase: wonNow ? 'won' : 'playing',
      generated: true,
      revealedCount,
      flagsUsed,
    },
    changed: opened > 0,
    revealedNow: opened,
    hitMine: false,
    wonNow,
    flaggedNow: null,
  };
}

export function toggleFlag(state: BoardState, r: number, c: number): ActionResult {
  const noOp: ActionResult = {
    state,
    changed: false,
    revealedNow: 0,
    hitMine: false,
    wonNow: false,
    flaggedNow: null,
  };
  if (state.phase === 'won' || state.phase === 'lost') return noOp;
  const idx = cellIndex(state.config.cols, r, c);
  const target = state.cells[idx];
  if (!target || target.revealed) return noOp;

  const cells = state.cells.map((cell) => ({ ...cell, revealDelay: 0 }));
  const cell = cells[idx];
  if (!cell) return noOp;
  // Cap: bendera baru tidak boleh melebihi jumlah ranjau; melepas bendera tetap boleh.
  if (!cell.flagged && state.flagsUsed >= state.config.mines) return noOp;
  cell.flagged = !cell.flagged;
  const flagsUsed = Math.max(0, state.flagsUsed + (cell.flagged ? 1 : -1));
  return {
    state: { ...state, cells, flagsUsed },
    changed: true,
    revealedNow: 0,
    hitMine: false,
    wonNow: false,
    flaggedNow: cell.flagged,
  };
}

/** Chord-click: jika jumlah bendera tetangga cocok dengan angka, buka semua tetangga tertutup. */
export function chordReveal(state: BoardState, r: number, c: number): ActionResult {
  const noOp: ActionResult = {
    state,
    changed: false,
    revealedNow: 0,
    hitMine: false,
    wonNow: false,
    flaggedNow: null,
  };
  if (state.phase !== 'playing') return noOp;
  const idx = cellIndex(state.config.cols, r, c);
  const center = state.cells[idx];
  if (!center || !center.revealed || center.adjacent <= 0) return noOp;

  let flaggedAround = 0;
  const closed: [number, number][] = [];
  for (const [dr, dc] of NEIGHBORS) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= state.config.rows || nc < 0 || nc >= state.config.cols) continue;
    const neighbor = state.cells[cellIndex(state.config.cols, nr, nc)];
    if (!neighbor) continue;
    if (neighbor.flagged) flaggedAround += 1;
    else if (!neighbor.revealed) closed.push([nr, nc]);
  }
  if (flaggedAround !== center.adjacent || closed.length === 0) return noOp;

  let next = state;
  let totalOpened = 0;
  for (const [nr, nc] of closed) {
    const res = revealCell(next, nr, nc);
    if (!res.changed) continue;
    next = res.state;
    totalOpened += res.revealedNow;
    if (res.hitMine || res.wonNow) {
      return { ...res, revealedNow: totalOpened };
    }
  }
  return {
    state: next,
    changed: totalOpened > 0,
    revealedNow: totalOpened,
    hitMine: false,
    wonNow: false,
    flaggedNow: null,
  };
}
