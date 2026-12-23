import { generateSudoku, type Difficulty } from './generator';
import {
  MAX_HINTS,
  boxOf,
  colOf,
  computeConflicts,
  isBoardSolved,
  peerIndices,
  rowOf,
  type MoveResult,
  type SudokuState,
  type UndoSnapshot,
} from './logicHelpers';

export * from './logicHelpers';

const MAX_HISTORY = 40;

export function createNewGame(difficulty: Difficulty): SudokuState {
  const gen = generateSudoku(difficulty);
  return {
    difficulty,
    puzzle: gen.puzzle,
    solution: gen.solution,
    values: gen.puzzle.slice(),
    notes: new Array<number>(81).fill(0),
    elapsedSec: 0,
    hintsLeft: MAX_HINTS,
    mistakes: 0,
    won: false,
    history: [],
  };
}

function getRowCells(r: number): number[] {
  return Array.from({ length: 9 }, (_, c) => r * 9 + c);
}

function getColCells(c: number): number[] {
  return Array.from({ length: 9 }, (_, r) => r * 9 + c);
}

function getBoxCells(b: number): number[] {
  const br = Math.floor(b / 3) * 3;
  const bc = (b % 3) * 3;
  const out: number[] = [];
  for (let dr = 0; dr < 3; dr++) {
    for (let dc = 0; dc < 3; dc++) {
      out.push((br + dr) * 9 + (bc + dc));
    }
  }
  return out;
}

function isUnitComplete(values: readonly number[], cells: readonly number[]): boolean {
  let mask = 0;
  for (const idx of cells) {
    const v = values[idx] ?? 0;
    if (v < 1 || v > 9) return false;
    mask |= 1 << v;
  }
  return mask === 0x3fe;
}

function collectCompletedPeers(
  prevValues: readonly number[],
  nextValues: readonly number[],
  idx: number,
): number[] {
  const out = new Set<number>();
  const rCells = getRowCells(rowOf(idx));
  const cCells = getColCells(colOf(idx));
  const bCells = getBoxCells(boxOf(idx));
  if (!isUnitComplete(prevValues, rCells) && isUnitComplete(nextValues, rCells)) {
    for (const i of rCells) out.add(i);
  }
  if (!isUnitComplete(prevValues, cCells) && isUnitComplete(nextValues, cCells)) {
    for (const i of cCells) out.add(i);
  }
  if (!isUnitComplete(prevValues, bCells) && isUnitComplete(nextValues, bCells)) {
    for (const i of bCells) out.add(i);
  }
  return Array.from(out);
}

function pushHistory(history: readonly UndoSnapshot[], state: SudokuState): UndoSnapshot[] {
  const next = history.slice(-(MAX_HISTORY - 1));
  next.push({ values: state.values.slice(), notes: state.notes.slice() });
  return next;
}

export function placeDigit(
  state: SudokuState,
  idx: number,
  digit: number,
  noteMode: boolean,
): MoveResult {
  const noop: MoveResult = { state, changed: false, isConflict: false, completedCells: [], justWon: false };
  if (state.won || idx < 0 || idx >= 81 || digit < 1 || digit > 9) return noop;
  if ((state.puzzle[idx] ?? 0) !== 0) return noop;

  const history = pushHistory(state.history, state);

  if (noteMode) {
    if ((state.values[idx] ?? 0) !== 0) return noop;
    const notes = state.notes.slice();
    const mask = 1 << digit;
    notes[idx] = (notes[idx] ?? 0) ^ mask;
    return {
      state: { ...state, notes, history },
      changed: true,
      isConflict: false,
      completedCells: [],
      justWon: false,
    };
  }

  if ((state.values[idx] ?? 0) === digit) {
    const values = state.values.slice();
    values[idx] = 0;
    return {
      state: { ...state, values, history },
      changed: true,
      isConflict: false,
      completedCells: [],
      justWon: false,
    };
  }

  const values = state.values.slice();
  const notes = state.notes.slice();
  values[idx] = digit;
  notes[idx] = 0;

  const conflicts = computeConflicts(values);
  const isConflict = conflicts.has(idx);
  const isWrong = (state.solution[idx] ?? 0) !== digit;

  // Auto-clear pencil marks in peer row/col/box when no immediate conflict.
  if (!isConflict) {
    const mask = 1 << digit;
    for (const p of peerIndices(idx)) {
      notes[p] = (notes[p] ?? 0) & ~mask;
    }
  }

  const completedCells = isConflict ? [] : collectCompletedPeers(state.values, values, idx);
  const justWon = isBoardSolved(values, state.solution);

  return {
    state: {
      ...state,
      values,
      notes,
      mistakes: isWrong ? state.mistakes + 1 : state.mistakes,
      won: justWon,
      history,
    },
    changed: true,
    isConflict,
    completedCells,
    justWon,
  };
}

export function clearCell(state: SudokuState, idx: number): SudokuState {
  if (state.won || idx < 0 || idx >= 81) return state;
  if ((state.puzzle[idx] ?? 0) !== 0) return state;
  if ((state.values[idx] ?? 0) === 0 && (state.notes[idx] ?? 0) === 0) return state;
  const values = state.values.slice();
  const notes = state.notes.slice();
  values[idx] = 0;
  notes[idx] = 0;
  return { ...state, values, notes, history: pushHistory(state.history, state) };
}

export function undoMove(state: SudokuState): SudokuState {
  if (state.won || state.history.length === 0) return state;
  const last = state.history[state.history.length - 1];
  if (!last) return state;
  return {
    ...state,
    values: last.values.slice(),
    notes: last.notes.slice(),
    history: state.history.slice(0, -1),
  };
}

export function applyHint(state: SudokuState, preferredIdx: number | null): MoveResult & { hintIdx: number } {
  const noop = { state, changed: false, isConflict: false, completedCells: [], justWon: false, hintIdx: -1 };
  if (state.won || state.hintsLeft <= 0) return noop;

  let target = -1;
  if (
    preferredIdx !== null &&
    preferredIdx >= 0 &&
    preferredIdx < 81 &&
    (state.puzzle[preferredIdx] ?? 0) === 0 &&
    (state.values[preferredIdx] ?? 0) !== (state.solution[preferredIdx] ?? 0)
  ) {
    target = preferredIdx;
  } else {
    const candidates: number[] = [];
    for (let i = 0; i < 81; i++) {
      if ((state.puzzle[i] ?? 0) === 0 && (state.values[i] ?? 0) !== (state.solution[i] ?? 0)) {
        candidates.push(i);
      }
    }
    if (candidates.length === 0) return noop;
    target = candidates[Math.floor(Math.random() * candidates.length)] ?? -1;
  }

  if (target < 0) return noop;
  const correct = state.solution[target] ?? 0;
  if (correct < 1 || correct > 9) return noop;

  const res = placeDigit(state, target, correct, false);
  return {
    ...res,
    state: {
      ...res.state,
      hintsLeft: Math.max(0, state.hintsLeft - 1),
      mistakes: state.mistakes,
    },
    hintIdx: target,
  };
}
