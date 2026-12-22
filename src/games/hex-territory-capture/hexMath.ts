export type HexOwner = 0 | 1 | 2; // 0 = empty, 1 = blue (P1), 2 = red (P2/AI)
export type HexBoard = Record<string, HexOwner>;

export interface Axial {
  q: number;
  r: number;
}

export const BOARD_RADIUS = 3;

export const HEX_KEY = (q: number, r: number): string => `${q},${r}`;

export function parseKey(key: string): Axial {
  const [qStr, rStr] = key.split(',');
  return { q: Number(qStr), r: Number(rStr) };
}

export const AXIAL_DIRS: readonly Axial[] = [
  { q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 },
  { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 },
];

export function hexDist(a: Axial, b: Axial): number {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dq + dr) + Math.abs(dr)) / 2;
}

export function buildAllCoords(radius = BOARD_RADIUS): Axial[] {
  const out: Axial[] = [];
  for (let q = -radius; q <= radius; q++) {
    const r1 = Math.max(-radius, -q - radius);
    const r2 = Math.min(radius, -q + radius);
    for (let r = r1; r <= r2; r++) {
      out.push({ q, r });
    }
  }
  return out;
}

export const ALL_HEXES: readonly Axial[] = buildAllCoords(BOARD_RADIUS);

export function createInitialBoard(): HexBoard {
  const board: HexBoard = {};
  for (const c of ALL_HEXES) board[HEX_KEY(c.q, c.r)] = 0;
  // Classic 3v3 symmetric corners
  board[HEX_KEY(0, -BOARD_RADIUS)] = 1;
  board[HEX_KEY(-BOARD_RADIUS, BOARD_RADIUS)] = 1;
  board[HEX_KEY(BOARD_RADIUS, 0)] = 1;

  board[HEX_KEY(0, BOARD_RADIUS)] = 2;
  board[HEX_KEY(BOARD_RADIUS, -BOARD_RADIUS)] = 2;
  board[HEX_KEY(-BOARD_RADIUS, 0)] = 2;
  return board;
}

export interface HexMove {
  from: Axial;
  to: Axial;
  kind: 'clone' | 'jump';
}

export function getLegalMovesForCell(board: HexBoard, from: Axial, owner: 1 | 2): HexMove[] {
  if (board[HEX_KEY(from.q, from.r)] !== owner) return [];
  const moves: HexMove[] = [];
  for (const target of ALL_HEXES) {
    if (board[HEX_KEY(target.q, target.r)] !== 0) continue;
    const d = hexDist(from, target);
    if (d === 1) moves.push({ from, to: target, kind: 'clone' });
    else if (d === 2) moves.push({ from, to: target, kind: 'jump' });
  }
  return moves;
}

export function getAllLegalMoves(board: HexBoard, owner: 1 | 2): HexMove[] {
  const moves: HexMove[] = [];
  for (const cell of ALL_HEXES) {
    if (board[HEX_KEY(cell.q, cell.r)] === owner) {
      moves.push(...getLegalMovesForCell(board, cell, owner));
    }
  }
  return moves;
}

export function applyHexMove(board: HexBoard, move: HexMove, owner: 1 | 2): { board: HexBoard; converted: string[] } {
  const next: HexBoard = { ...board };
  const opp: 1 | 2 = owner === 1 ? 2 : 1;
  if (move.kind === 'jump') {
    next[HEX_KEY(move.from.q, move.from.r)] = 0;
  }
  next[HEX_KEY(move.to.q, move.to.r)] = owner;
  const converted: string[] = [];
  for (const dir of AXIAL_DIRS) {
    const k = HEX_KEY(move.to.q + dir.q, move.to.r + dir.r);
    if (next[k] === opp) {
      next[k] = owner;
      converted.push(k);
    }
  }
  return { board: next, converted };
}

export function countPieces(board: HexBoard): { p1: number; p2: number; empty: number } {
  let p1 = 0;
  let p2 = 0;
  let empty = 0;
  for (const v of Object.values(board)) {
    if (v === 1) p1 += 1;
    else if (v === 2) p2 += 1;
    else empty += 1;
  }
  return { p1, p2, empty };
}

export function fillRemainingForWinner(board: HexBoard, owner: 1 | 2): HexBoard {
  const next: HexBoard = { ...board };
  for (const [k, v] of Object.entries(next)) {
    if (v === 0) next[k] = owner;
  }
  return next;
}
