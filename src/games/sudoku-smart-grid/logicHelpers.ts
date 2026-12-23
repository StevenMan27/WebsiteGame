import { clampFinite, isRecord } from '../../engine/security';
import type { Difficulty } from './generator';

export interface UndoSnapshot {
  values: number[];
  notes: number[];
}

export interface SudokuState {
  difficulty: Difficulty;
  puzzle: number[];
  solution: number[];
  values: number[];
  notes: number[]; // bitmask 1..9 per cell
  elapsedSec: number;
  hintsLeft: number;
  mistakes: number;
  won: boolean;
  history: UndoSnapshot[];
}

export interface MoveResult {
  state: SudokuState;
  changed: boolean;
  isConflict: boolean;
  completedCells: number[];
  justWon: boolean;
}

export const STATE_KEY = 'state_sudoku-smart-grid';
export const MAX_HINTS = 3;

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Mudah',
  medium: 'Sedang',
  hard: 'Sulit',
};

export function rowOf(idx: number): number {
  return Math.floor(idx / 9);
}

export function colOf(idx: number): number {
  return idx % 9;
}

export function boxOf(idx: number): number {
  return Math.floor(rowOf(idx) / 3) * 3 + Math.floor(colOf(idx) / 3);
}

export function peerIndices(idx: number): number[] {
  const r = rowOf(idx);
  const c = colOf(idx);
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  const set = new Set<number>();
  for (let i = 0; i < 9; i++) {
    set.add(r * 9 + i);
    set.add(i * 9 + c);
  }
  for (let dr = 0; dr < 3; dr++) {
    for (let dc = 0; dc < 3; dc++) {
      set.add((br + dr) * 9 + (bc + dc));
    }
  }
  set.delete(idx);
  return Array.from(set);
}

export function computeConflicts(values: readonly number[]): Set<number> {
  const conflicts = new Set<number>();
  for (let i = 0; i < 81; i++) {
    const v = values[i] ?? 0;
    if (v === 0) continue;
    const peers = peerIndices(i);
    for (const p of peers) {
      if ((values[p] ?? 0) === v) {
        conflicts.add(i);
        conflicts.add(p);
      }
    }
  }
  return conflicts;
}

export function isBoardSolved(values: readonly number[], solution: readonly number[]): boolean {
  for (let i = 0; i < 81; i++) {
    if ((values[i] ?? 0) !== (solution[i] ?? -1)) return false;
  }
  return true;
}

export function countRemainingDigits(values: readonly number[]): number[] {
  const counts = new Array<number>(10).fill(9);
  counts[0] = 0;
  for (let i = 0; i < 81; i++) {
    const v = values[i] ?? 0;
    if (v >= 1 && v <= 9) {
      counts[v] = Math.max(0, (counts[v] ?? 0) - 1);
    }
  }
  return counts;
}

export function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function isValidSudokuState(raw: unknown): raw is SudokuState {
  if (!isRecord(raw)) return false;
  const diff = raw['difficulty'];
  if (diff !== 'easy' && diff !== 'medium' && diff !== 'hard') return false;
  const isDigits81 = (v: unknown, allowZero: boolean): v is number[] =>
    Array.isArray(v) &&
    v.length === 81 &&
    v.every((n) => typeof n === 'number' && Number.isInteger(n) && n >= (allowZero ? 0 : 1) && n <= 9);
  if (!isDigits81(raw['puzzle'], true) || !isDigits81(raw['solution'], false) || !isDigits81(raw['values'], true)) {
    return false;
  }
  if (!Array.isArray(raw['notes']) || raw['notes'].length !== 81) return false;
  if (!raw['notes'].every((n) => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 0x3fe)) {
    return false;
  }
  raw['elapsedSec'] = clampFinite(raw['elapsedSec'], 0, 864000, 0);
  raw['hintsLeft'] = Math.round(clampFinite(raw['hintsLeft'], 0, MAX_HINTS, MAX_HINTS));
  raw['mistakes'] = Math.round(clampFinite(raw['mistakes'], 0, 9999, 0));
  raw['won'] = Boolean(raw['won']);
  raw['history'] = [];
  return true;
}
