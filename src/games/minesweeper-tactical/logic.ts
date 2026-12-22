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

const NEIGHBORS: readonly [number, number][] = [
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
function placeMines(cells: Cell[], config: DifficultyConfig, safeRow: number, safeCol: number): Cell[] {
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
    const tmp = candidates[i] as number;
    candidates[i] = candidates[j] as number;
    candidates[j] = tmp;
  }
  const count = Math.min(config.mines, candidates.length);
  for (let i = 0; i < count; i++) {
    const idx = candidates[i];
    if (idx !== undefined && next[idx]) next[idx].mine = true;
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

function revealAllMines(cells: Cell[], explodedIdx: number): void {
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
function bfsReveal(cells: Cell[], config: DifficultyConfig, startIdx: number): number {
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

function finalizeWin(cells: Cell[], config: DifficultyConfig, revealedCount: number): boolean {
  const safeTotal = config.rows * config.cols - config.mines;
  if (revealedCount < safeTotal) return false;
  for (const cell of cells) {
    if (cell.mine && !cell.flagged) cell.flagged = true;
  }
  return true;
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
  cell.flagged = !cell.flagged;
  const flagsUsed = state.flagsUsed + (cell.flagged ? 1 : -1);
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
