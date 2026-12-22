import { GRID_SIZE } from './raycast';
import type { CellState, Dir, MirrorAngle } from './raycast';

export interface LevelDef {
  id: number;
  name: string;
  emitter: { x: number; y: number; dir: Dir };
  targets: [number, number][];
  walls: [number, number][];
  mirrors: { x: number; y: number; solved: MirrorAngle; start: MirrorAngle }[];
  splitters: { x: number; y: number; solved: MirrorAngle; start: MirrorAngle }[];
}

const R: Dir = { dx: 1, dy: 0 };
const D: Dir = { dx: 0, dy: 1 };
const U: Dir = { dx: 0, dy: -1 };
const L: Dir = { dx: -1, dy: 0 };

const S: MirrorAngle = 'slash';
const B: MirrorAngle = 'backslash';
const flip = (a: MirrorAngle): MirrorAngle => (a === S ? B : S);
const m = (x: number, y: number, solved: MirrorAngle) => ({ x, y, solved, start: flip(solved) });

export const LASER_LEVELS: readonly LevelDef[] = [
  { id: 1, name: 'Pantulan Pertama', emitter: { x: 0, y: 2, dir: R }, targets: [[5, 6]], walls: [], mirrors: [m(5, 2, B)], splitters: [] },
  { id: 2, name: 'Sudut Ganda', emitter: { x: 0, y: 1, dir: R }, targets: [[1, 6]], walls: [[3, 4]], mirrors: [m(6, 1, B), m(6, 6, S)], splitters: [] },
  { id: 3, name: 'Zigzag Dasar', emitter: { x: 0, y: 0, dir: R }, targets: [[7, 6]], walls: [[2, 3], [5, 3]], mirrors: [m(3, 0, B), m(3, 6, B)], splitters: [] },
  { id: 4, name: 'Gerbang Bawah', emitter: { x: 1, y: 0, dir: D }, targets: [[6, 5]], walls: [[3, 2], [4, 2]], mirrors: [m(1, 5, B)], splitters: [] },
  { id: 5, name: 'Dua Target', emitter: { x: 0, y: 3, dir: R }, targets: [[7, 3], [4, 0]], walls: [], mirrors: [], splitters: [m(4, 3, S)] },
  { id: 6, name: 'Cahaya Terbelah', emitter: { x: 0, y: 4, dir: R }, targets: [[7, 4], [3, 7]], walls: [[5, 2]], mirrors: [], splitters: [m(3, 4, B)] },
  { id: 7, name: 'Tembok Tengah', emitter: { x: 0, y: 2, dir: R }, targets: [[7, 5]], walls: [[4, 0], [4, 1], [4, 2], [4, 3]], mirrors: [m(2, 2, B), m(2, 5, B)], splitters: [] },
  { id: 8, name: 'Jalur Berliku', emitter: { x: 0, y: 6, dir: R }, targets: [[7, 1]], walls: [[4, 4]], mirrors: [m(2, 6, S), m(2, 1, S)], splitters: [] },
  { id: 9, name: 'Tiga Sensor', emitter: { x: 0, y: 3, dir: R }, targets: [[7, 3], [2, 0], [5, 7]], walls: [], mirrors: [], splitters: [m(2, 3, S), m(5, 3, B)] },
  { id: 10, name: 'Kotak Optik', emitter: { x: 0, y: 1, dir: R }, targets: [[0, 6]], walls: [[3, 3], [4, 3]], mirrors: [m(6, 1, B), m(6, 6, S)], splitters: [] },
  { id: 11, name: 'Pemecah Atas', emitter: { x: 3, y: 7, dir: U }, targets: [[3, 0], [7, 4]], walls: [[1, 4]], mirrors: [], splitters: [m(3, 4, S)] },
  { id: 12, name: 'Refleksi Utara', emitter: { x: 7, y: 5, dir: L }, targets: [[1, 1]], walls: [[4, 3]], mirrors: [m(1, 5, B)], splitters: [] },
  { id: 13, name: 'Sayap Ganda', emitter: { x: 0, y: 4, dir: R }, targets: [[3, 0], [6, 7]], walls: [[5, 2]], mirrors: [m(6, 4, B)], splitters: [m(3, 4, S)] },
  { id: 14, name: 'Lorong Cermin', emitter: { x: 0, y: 0, dir: R }, targets: [[7, 7]], walls: [[4, 0], [4, 1], [4, 2]], mirrors: [m(2, 0, B), m(2, 4, B), m(6, 4, B), m(6, 7, B)], splitters: [] },
  { id: 15, name: 'Simpul Tengah', emitter: { x: 0, y: 3, dir: R }, targets: [[7, 3], [3, 0], [6, 6]], walls: [], mirrors: [m(6, 6, S)], splitters: [m(3, 3, S), m(6, 3, B)] },
  { id: 16, name: 'Prisma Kembar', emitter: { x: 0, y: 2, dir: R }, targets: [[7, 2], [2, 7], [5, 7]], walls: [[4, 5]], mirrors: [], splitters: [m(2, 2, B), m(5, 2, B)] },
  { id: 17, name: 'Langkah Kuda', emitter: { x: 0, y: 7, dir: R }, targets: [[7, 0]], walls: [[3, 5], [5, 3]], mirrors: [m(2, 7, S), m(2, 3, S), m(5, 3, S), m(5, 0, S)], splitters: [] },
  { id: 18, name: 'Labirin Selatan', emitter: { x: 4, y: 0, dir: D }, targets: [[1, 6], [7, 3]], walls: [[4, 7]], mirrors: [m(1, 5, S)], splitters: [m(4, 3, B), m(4, 5, S)] },
  { id: 19, name: 'Jaring Tiga Sinar', emitter: { x: 0, y: 2, dir: R }, targets: [[7, 2], [2, 6], [6, 6]], walls: [], mirrors: [m(2, 6, B), m(6, 6, B)], splitters: [m(2, 2, B), m(6, 2, B)] },
  { id: 20, name: 'Puncak Optik', emitter: { x: 0, y: 4, dir: R }, targets: [[7, 4], [2, 0], [5, 7], [2, 2], [7, 2]], walls: [], mirrors: [], splitters: [m(2, 4, S), m(2, 2, S), m(5, 4, B)] },
];

export function buildGrid(level: LevelDef, useSolved = false): CellState[][] {
  const grid: CellState[][] = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, (): CellState => ({ kind: 'empty', angle: 'slash' })),
  );
  grid[level.emitter.y]![level.emitter.x] = { kind: 'emitter', angle: 'slash', dir: level.emitter.dir, locked: true };
  for (const [wx, wy] of level.walls) {
    grid[wy]![wx] = { kind: 'wall', angle: 'slash', locked: true };
  }
  for (const [tx, ty] of level.targets) {
    grid[ty]![tx] = { kind: 'target', angle: 'slash', locked: true };
  }
  for (const mr of level.mirrors) {
    grid[mr.y]![mr.x] = { kind: 'mirror', angle: useSolved ? mr.solved : mr.start };
  }
  for (const sp of level.splitters) {
    grid[sp.y]![sp.x] = { kind: 'splitter', angle: useSolved ? sp.solved : sp.start };
  }
  return grid;
}
