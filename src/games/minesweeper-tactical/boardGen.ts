import type { BoardState, Cell, DifficultyConfig } from './logic';

export const NEIGHBORS: readonly [number, number][] = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

export function cellIndex(cols: number, r: number, c: number): number {
  return r * cols + c;
}

export function createEmptyBoard(config: DifficultyConfig): BoardState {
  const cells: Cell[] = [];
  for (let r = 0; r < config.rows; r++) {
    for (let c = 0; c < config.cols; c++) {
      cells.push({
        row: r,
        col: c,
        mine: false,
        revealed: false,
        flagged: false,
        exploded: false,
        wrongFlag: false,
        adjacent: 0,
        revealDelay: 0,
      });
    }
  }
  return {
    config,
    cells,
    phase: 'ready',
    generated: false,
    flagsUsed: 0,
    revealedCount: 0,
  };
}

/** Generate ranjau setelah klik pertama, mengecualikan area 3x3 di sekitar sel awal. */
export function placeMines(cells: Cell[], config: DifficultyConfig, safeRow: number, safeCol: number): Cell[] {
  const next = cells.map((cell) => ({ ...cell }));
  const candidates: number[] = [];
  for (let r = 0; r < config.rows; r++) {
    for (let c = 0; c < config.cols; c++) {
      if (Math.abs(r - safeRow) <= 1 && Math.abs(c - safeCol) <= 1) continue;
      candidates.push(cellIndex(config.cols, r, c));
    }
  }
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = candidates[i];
    const b = candidates[j];
    if (a === undefined || b === undefined) continue;
    candidates[i] = b;
    candidates[j] = a;
  }
  const count = Math.min(config.mines, candidates.length);
  for (let i = 0; i < count; i++) {
    const idx = candidates[i];
    if (idx !== undefined) {
      const cell = next[idx];
      if (cell) cell.mine = true;
    }
  }
  for (let r = 0; r < config.rows; r++) {
    for (let c = 0; c < config.cols; c++) {
      const idx = cellIndex(config.cols, r, c);
      const cell = next[idx];
      if (!cell || cell.mine) continue;
      let adj = 0;
      for (const [dr, dc] of NEIGHBORS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= config.rows || nc < 0 || nc >= config.cols) continue;
        if (next[cellIndex(config.cols, nr, nc)]?.mine) adj += 1;
      }
      cell.adjacent = adj;
    }
  }
  return next;
}

export function revealAllMines(cells: Cell[], explodedIdx: number): void {
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    if (!cell) continue;
    if (cell.mine && !cell.flagged) {
      cell.revealed = true;
      cell.revealDelay = 0;
    } else if (!cell.mine && cell.flagged) {
      cell.wrongFlag = true;
    }
    if (i === explodedIdx) {
      cell.exploded = true;
      cell.revealed = true;
    }
  }
}

/** BFS flood-fill iteratif untuk membuka sel aman dan area kosong (0). */
export function bfsReveal(cells: Cell[], config: DifficultyConfig, startIdx: number): number {
  const start = cells[startIdx];
  if (!start || start.revealed || start.flagged) return 0;
  const queue: { idx: number; depth: number }[] = [{ idx: startIdx, depth: 0 }];
  const visited = new Uint8Array(cells.length);
  visited[startIdx] = 1;
  let head = 0;
  let opened = 0;

  while (head < queue.length) {
    const current = queue[head++];
    if (!current) continue;
    const cell = cells[current.idx];
    if (!cell || cell.revealed || cell.flagged || cell.mine) continue;
    cell.revealed = true;
    cell.revealDelay = Math.min(current.depth * 24, 360);
    opened += 1;
    if (cell.adjacent !== 0) continue;
    for (const [dr, dc] of NEIGHBORS) {
      const nr = cell.row + dr;
      const nc = cell.col + dc;
      if (nr < 0 || nr >= config.rows || nc < 0 || nc >= config.cols) continue;
      const nIdx = cellIndex(config.cols, nr, nc);
      if (visited[nIdx]) continue;
      const neighbor = cells[nIdx];
      if (!neighbor || neighbor.revealed || neighbor.flagged || neighbor.mine) continue;
      visited[nIdx] = 1;
      queue.push({ idx: nIdx, depth: current.depth + 1 });
    }
  }
  return opened;
}

export function finalizeWin(cells: Cell[], config: DifficultyConfig, revealedCount: number): boolean {
  const safeTotal = config.rows * config.cols - config.mines;
  if (revealedCount < safeTotal) return false;
  for (const cell of cells) {
    if (cell.mine && !cell.flagged) cell.flagged = true;
  }
  return true;
}
