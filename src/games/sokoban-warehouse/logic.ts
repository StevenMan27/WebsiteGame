import type { SokobanLevel } from './levels';

export interface Pos {
  r: number;
  c: number;
}

export interface Snapshot {
  player: Pos;
  boxes: Pos[];
  moves: number;
}

export interface SokobanState {
  rows: number;
  cols: number;
  walls: Set<string>;
  goals: Set<string>;
  player: Pos;
  boxes: Pos[];
  moves: number;
  history: Snapshot[];
  won: boolean;
}

export const keyOf = (r: number, c: number): string => `${r},${c}`;

export function parseLevel(level: SokobanLevel): SokobanState {
  const rows = level.map.length;
  const cols = Math.max(...level.map.map((line) => line.length));
  const walls = new Set<string>();
  const goals = new Set<string>();
  const boxes: Pos[] = [];
  let player: Pos = { r: 1, c: 1 };

  level.map.forEach((line, r) => {
    for (let c = 0; c < line.length; c++) {
      const ch = line.charAt(c);
      if (ch === '#') walls.add(keyOf(r, c));
      if (ch === '.' || ch === '*' || ch === '+') goals.add(keyOf(r, c));
      if (ch === '$' || ch === '*') boxes.push({ r, c });
      if (ch === '@' || ch === '+') player = { r, c };
    }
  });

  return { rows, cols, walls, goals, player, boxes, moves: 0, history: [], won: false };
}

export function isSolved(goals: ReadonlySet<string>, boxes: readonly Pos[]): boolean {
  if (boxes.length === 0 || boxes.length !== goals.size) return false;
  return boxes.every((b) => goals.has(keyOf(b.r, b.c)));
}

export function tryMove(state: SokobanState, dr: number, dc: number): { state: SokobanState; moved: boolean; pushed: boolean } {
  if (state.won) return { state, moved: false, pushed: false };
  const nr = state.player.r + dr;
  const nc = state.player.c + dc;
  if (state.walls.has(keyOf(nr, nc))) return { state, moved: false, pushed: false };

  const boxIdx = state.boxes.findIndex((b) => b.r === nr && b.c === nc);
  let nextBoxes = state.boxes;
  let pushed = false;

  if (boxIdx >= 0) {
    const br = nr + dr;
    const bc = nc + dc;
    if (state.walls.has(keyOf(br, bc))) return { state, moved: false, pushed: false };
    if (state.boxes.some((b) => b.r === br && b.c === bc)) return { state, moved: false, pushed: false };
    nextBoxes = state.boxes.map((b, i) => (i === boxIdx ? { r: br, c: bc } : b));
    pushed = true;
  }

  const snap: Snapshot = {
    player: { ...state.player },
    boxes: state.boxes.map((b) => ({ ...b })),
    moves: state.moves,
  };
  const won = isSolved(state.goals, nextBoxes);
  return {
    state: {
      ...state,
      player: { r: nr, c: nc },
      boxes: nextBoxes,
      moves: state.moves + 1,
      history: [...state.history, snap],
      won,
    },
    moved: true,
    pushed,
  };
}

export function undoMove(state: SokobanState): SokobanState {
  const snap = state.history[state.history.length - 1];
  if (!snap) return state;
  return {
    ...state,
    player: snap.player,
    boxes: snap.boxes,
    moves: snap.moves,
    history: state.history.slice(0, -1),
    won: false,
  };
}
