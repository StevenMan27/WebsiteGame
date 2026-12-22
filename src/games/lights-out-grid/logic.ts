export type GridSize = 3 | 4 | 5 | 6;

export interface LightsOutPuzzle {
  readonly size: GridSize;
  readonly board: boolean[];
  readonly solutionSet: Set<number>;
  readonly optimalMoves: number;
}

export const GRID_SIZES: readonly GridSize[] = [3, 4, 5, 6];

export function toggleCross(board: readonly boolean[], size: GridSize, idx: number): boolean[] {
  const next = [...board];
  const row = Math.floor(idx / size);
  const col = idx % size;
  const targets = [
    [row, col],
    [row - 1, col],
    [row + 1, col],
    [row, col - 1],
    [row, col + 1],
  ];

  for (const [r, c] of targets) {
    if (r === undefined || c === undefined) continue;
    if (r >= 0 && r < size && c >= 0 && c < size) {
      const targetIdx = r * size + c;
      next[targetIdx] = !next[targetIdx];
    }
  }
  return next;
}

export function generatePuzzle(size: GridSize): LightsOutPuzzle {
  const total = size * size;
  const minMoves = Math.max(3, Math.floor(total * 0.22));
  const maxMoves = Math.max(minMoves + 1, Math.floor(total * 0.45));
  const moveCount = minMoves + Math.floor(Math.random() * (maxMoves - minMoves + 1));

  const indices = Array.from({ length: total }, (_, idx) => idx);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = indices[i] as number;
    indices[i] = indices[j] as number;
    indices[j] = tmp;
  }

  let board = Array<boolean>(total).fill(false);
  const solutionSet = new Set<number>();

  for (let i = 0; i < moveCount; i++) {
    const pick = indices[i];
    if (pick === undefined) continue;
    board = toggleCross(board, size, pick);
    solutionSet.add(pick);
  }

  if (board.every((cell) => !cell)) {
    board = toggleCross(board, size, 0);
    solutionSet.add(0);
  }

  return {
    size,
    board,
    solutionSet,
    optimalMoves: solutionSet.size,
  };
}

export function applyPlayerMove(
  board: readonly boolean[],
  solutionSet: ReadonlySet<number>,
  size: GridSize,
  idx: number,
): { board: boolean[]; solutionSet: Set<number>; solved: boolean } {
  const nextBoard = toggleCross(board, size, idx);
  const nextSolution = new Set(solutionSet);
  if (nextSolution.has(idx)) nextSolution.delete(idx);
  else nextSolution.add(idx);

  return {
    board: nextBoard,
    solutionSet: nextSolution,
    solved: nextBoard.every((cell) => !cell),
  };
}

export function pickHintCell(solutionSet: ReadonlySet<number>): number | null {
  const first = solutionSet.values().next();
  return first.done ? null : first.value;
}
