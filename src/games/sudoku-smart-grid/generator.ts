export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GeneratedPuzzle {
  puzzle: number[];
  solution: number[];
  clues: number;
  difficulty: Difficulty;
}

const TARGET_REMOVALS: Record<Difficulty, number> = {
  easy: 42,
  medium: 50,
  hard: 55,
};

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    const swap = arr[j];
    if (tmp !== undefined && swap !== undefined) {
      arr[i] = swap;
      arr[j] = tmp;
    }
  }
  return arr;
}

function boxOf(idx: number): number {
  const r = Math.floor(idx / 9);
  const c = idx % 9;
  return Math.floor(r / 3) * 3 + Math.floor(c / 3);
}

function bitFor(digit: number): number {
  return 1 << digit;
}

function buildMasks(board: number[]): { rows: number[]; cols: number[]; boxes: number[] } | null {
  const rows = new Array<number>(9).fill(0);
  const cols = new Array<number>(9).fill(0);
  const boxes = new Array<number>(9).fill(0);
  for (let i = 0; i < 81; i++) {
    const v = board[i] ?? 0;
    if (v === 0) continue;
    if (v < 1 || v > 9) return null;
    const r = Math.floor(i / 9);
    const c = i % 9;
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    const mask = bitFor(v);
    if (((rows[r] ?? 0) & mask) !== 0) return null;
    if (((cols[c] ?? 0) & mask) !== 0) return null;
    if (((boxes[b] ?? 0) & mask) !== 0) return null;
    rows[r] = (rows[r] ?? 0) | mask;
    cols[c] = (cols[c] ?? 0) | mask;
    boxes[b] = (boxes[b] ?? 0) | mask;
  }
  return { rows, cols, boxes };
}

function countBits(x: number): number {
  let n = 0;
  let v = x;
  while (v !== 0) {
    v &= v - 1;
    n++;
  }
  return n;
}

const ALL_DIGITS_MASK = 0x3fe; // bits 1..9

function findBestEmpty(
  board: number[],
  rows: number[],
  cols: number[],
  boxes: number[],
): { idx: number; candidates: number } | null {
  let bestIdx = -1;
  let bestCount = 10;
  let bestMask = 0;

  for (let i = 0; i < 81; i++) {
    if ((board[i] ?? 0) !== 0) continue;
    const r = Math.floor(i / 9);
    const c = i % 9;
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    const used = (rows[r] ?? 0) | (cols[c] ?? 0) | (boxes[b] ?? 0);
    const cand = ALL_DIGITS_MASK & ~used;
    if (cand === 0) return { idx: i, candidates: 0 };
    const cnt = countBits(cand);
    if (cnt < bestCount) {
      bestCount = cnt;
      bestIdx = i;
      bestMask = cand;
      if (cnt === 1) break;
    }
  }

  if (bestIdx === -1) return null;
  return { idx: bestIdx, candidates: bestMask };
}

export function countSolutions(inputBoard: readonly number[], limit = 2): number {
  if (inputBoard.length !== 81) return 0;
  const board = inputBoard.slice();
  const masks = buildMasks(board);
  if (!masks) return 0;
  const { rows, cols, boxes } = masks;
  let found = 0;
  let nodes = 0;
  const maxNodes = 40000;

  const solve = (): void => {
    if (found >= limit || nodes > maxNodes) return;
    nodes++;
    const next = findBestEmpty(board, rows, cols, boxes);
    if (!next) {
      found++;
      return;
    }
    if (next.candidates === 0) return;

    const r = Math.floor(next.idx / 9);
    const c = next.idx % 9;
    const b = boxOf(next.idx);

    for (let d = 1; d <= 9; d++) {
      const m = bitFor(d);
      if ((next.candidates & m) === 0) continue;
      board[next.idx] = d;
      rows[r] = (rows[r] ?? 0) | m;
      cols[c] = (cols[c] ?? 0) | m;
      boxes[b] = (boxes[b] ?? 0) | m;
      solve();
      rows[r] = (rows[r] ?? 0) & ~m;
      cols[c] = (cols[c] ?? 0) & ~m;
      boxes[b] = (boxes[b] ?? 0) & ~m;
      board[next.idx] = 0;
      if (found >= limit || nodes > maxNodes) return;
    }
  };

  solve();
  return found;
}

function generateFullBoard(): number[] {
  const board = new Array<number>(81).fill(0);
  const rows = new Array<number>(9).fill(0);
  const cols = new Array<number>(9).fill(0);
  const boxes = new Array<number>(9).fill(0);

  const fill = (idx: number): boolean => {
    if (idx === 81) return true;
    const r = Math.floor(idx / 9);
    const c = idx % 9;
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const d of digits) {
      const m = bitFor(d);
      if (((rows[r] ?? 0) & m) !== 0) continue;
      if (((cols[c] ?? 0) & m) !== 0) continue;
      if (((boxes[b] ?? 0) & m) !== 0) continue;
      board[idx] = d;
      rows[r] = (rows[r] ?? 0) | m;
      cols[c] = (cols[c] ?? 0) | m;
      boxes[b] = (boxes[b] ?? 0) | m;
      if (fill(idx + 1)) return true;
      rows[r] = (rows[r] ?? 0) & ~m;
      cols[c] = (cols[c] ?? 0) & ~m;
      boxes[b] = (boxes[b] ?? 0) & ~m;
      board[idx] = 0;
    }
    return false;
  };

  fill(0);
  return board;
}

export function generateSudoku(difficulty: Difficulty): GeneratedPuzzle {
  const solution = generateFullBoard();
  const puzzle = solution.slice();
  const targetRemovals = TARGET_REMOVALS[difficulty];

  // Build symmetric pairs so puzzles look balanced and editorial.
  const order: number[] = [];
  for (let i = 0; i < 41; i++) order.push(i);
  shuffle(order);

  let removed = 0;
  for (const idx of order) {
    if (removed >= targetRemovals) break;
    const mirror = 80 - idx;
    const v1 = puzzle[idx] ?? 0;
    const v2 = puzzle[mirror] ?? 0;
    if (v1 === 0) continue;

    if (idx === mirror) {
      puzzle[idx] = 0;
      if (countSolutions(puzzle, 2) === 1) {
        removed += 1;
      } else {
        puzzle[idx] = v1;
      }
      continue;
    }

    if (removed + 2 <= targetRemovals) {
      puzzle[idx] = 0;
      puzzle[mirror] = 0;
      if (countSolutions(puzzle, 2) === 1) {
        removed += 2;
        continue;
      }
      puzzle[idx] = v1;
      puzzle[mirror] = v2;
    }

    // Fallback: try removing one of the pair independently.
    if (removed < targetRemovals) {
      puzzle[idx] = 0;
      if (countSolutions(puzzle, 2) === 1) {
        removed += 1;
      } else {
        puzzle[idx] = v1;
      }
    }
  }

  // If symmetry capped slightly short, sweep remaining filled cells randomly.
  if (removed < targetRemovals) {
    const rest = shuffle(
      Array.from({ length: 81 }, (_, i) => i).filter((i) => (puzzle[i] ?? 0) !== 0),
    );
    for (const idx of rest) {
      if (removed >= targetRemovals) break;
      const v = puzzle[idx] ?? 0;
      puzzle[idx] = 0;
      if (countSolutions(puzzle, 2) === 1) {
        removed += 1;
      } else {
        puzzle[idx] = v;
      }
    }
  }

  const clues = puzzle.reduce((acc, v) => acc + (v !== 0 ? 1 : 0), 0);
  return { puzzle, solution, clues, difficulty };
}
