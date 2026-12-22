export type CellMark = 0 | 1 | 2; // 0 = kosong, 1 = isi, 2 = silang X

export function computeLineClue(line: readonly boolean[]): number[] {
  const groups: number[] = [];
  let run = 0;
  for (const filled of line) {
    if (filled) {
      run += 1;
    } else if (run > 0) {
      groups.push(run);
      run = 0;
    }
  }
  if (run > 0) groups.push(run);
  return groups.length === 0 ? [0] : groups;
}

export function cluesEqual(a: readonly number[], b: readonly number[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export function getRowClues(solution: readonly (readonly boolean[])[]): number[][] {
  return solution.map((row) => computeLineClue(row));
}

export function getColClues(solution: readonly (readonly boolean[])[]): number[][] {
  const size = solution.length;
  const cols: number[][] = [];
  for (let c = 0; c < size; c++) {
    const col: boolean[] = [];
    for (let r = 0; r < size; r++) {
      col.push(Boolean(solution[r]?.[c]));
    }
    cols.push(computeLineClue(col));
  }
  return cols;
}

export function createEmptyGrid(size: number): CellMark[][] {
  return Array.from({ length: size }, () => Array.from({ length: size }, (): CellMark => 0));
}

export function isRowSatisfied(boardRow: readonly CellMark[], targetClue: readonly number[]): boolean {
  return cluesEqual(computeLineClue(boardRow.map((v) => v === 1)), targetClue);
}

export function isColSatisfied(board: readonly (readonly CellMark[])[], colIdx: number, targetClue: readonly number[]): boolean {
  const col = board.map((row) => row[colIdx] === 1);
  return cluesEqual(computeLineClue(col), targetClue);
}

/**
 * Validasi kemenangan membandingkan petunjuk aktual papan pemain terhadap petunjuk target
 * sehingga solusi alternatif yang sah secara matematis tetap diterima 100%.
 */
export function isSolvedByClues(
  board: readonly (readonly CellMark[])[],
  rowClues: readonly (readonly number[])[],
  colClues: readonly (readonly number[])[],
): boolean {
  for (let r = 0; r < rowClues.length; r++) {
    const row = board[r];
    const clue = rowClues[r];
    if (!row || !clue || !isRowSatisfied(row, clue)) return false;
  }
  for (let c = 0; c < colClues.length; c++) {
    const clue = colClues[c];
    if (!clue || !isColSatisfied(board, c, clue)) return false;
  }
  return true;
}

export function parseBitmap(rows: readonly string[]): boolean[][] {
  return rows.map((row) => Array.from(row).map((ch) => ch === '#'));
}
