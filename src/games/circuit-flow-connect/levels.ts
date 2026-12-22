export interface GridPos {
  r: number;
  c: number;
}

export interface FlowPair {
  id: number;
  color: string;
  start: GridPos;
  end: GridPos;
}

export interface FlowLevel {
  id: number;
  size: number;
  pairs: FlowPair[];
}

export const FLOW_COLORS: readonly string[] = [
  '#2563EB', '#EF4444', '#16A34A', '#F59E0B', '#A855F7', '#06B6D4', '#EC4899', '#84CC16',
];

function transformPos(p: GridPos, size: number, mode: number): GridPos {
  let { r, c } = p;
  if (mode & 1) {
    const tmp = r;
    r = c;
    c = tmp;
  }
  if (mode & 2) r = size - 1 - r;
  if (mode & 4) c = size - 1 - c;
  return { r, c };
}

function buildSnakePath(size: number, variant: number): GridPos[] {
  const path: GridPos[] = [];
  if (variant % 3 === 0) {
    for (let r = 0; r < size; r++) {
      if (r % 2 === 0) {
        for (let c = 0; c < size; c++) path.push({ r, c });
      } else {
        for (let c = size - 1; c >= 0; c--) path.push({ r, c });
      }
    }
  } else if (variant % 3 === 1) {
    // Spiral inward Hamiltonian path
    let top = 0;
    let bot = size - 1;
    let left = 0;
    let right = size - 1;
    while (top <= bot && left <= right) {
      for (let c = left; c <= right; c++) path.push({ r: top, c });
      top++;
      for (let r = top; r <= bot; r++) path.push({ r, c: right });
      right--;
      if (top <= bot) {
        for (let c = right; c >= left; c--) path.push({ r: bot, c });
        bot--;
      }
      if (left <= right) {
        for (let r = bot; r >= top; r--) path.push({ r, c: left });
        left++;
      }
    }
  } else {
    // Vertical boustrophedon with paired edge folds
    for (let c = 0; c < size; c++) {
      if (c % 2 === 0) {
        for (let r = 0; r < size; r++) path.push({ r, c });
      } else {
        for (let r = size - 1; r >= 0; r--) path.push({ r, c });
      }
    }
  }
  return path.map((p) => transformPos(p, size, variant % 8));
}

function makePartitionLevel(id: number): FlowLevel {
  const size = id <= 8 ? 5 : id <= 16 ? 6 : id <= 24 ? 7 : 8;
  const pairCount = Math.min(size === 5 ? 5 : size === 6 ? 6 : size === 7 ? 7 : 8, 4 + Math.floor(id / 7));
  const fullPath = buildSnakePath(size, id);
  const total = fullPath.length;

  const baseLen = Math.floor(total / pairCount);
  const rem = total % pairCount;
  const pairs: FlowPair[] = [];
  let cursor = 0;
  for (let i = 0; i < pairCount; i++) {
    const jitter = i < pairCount - 1 && id % 2 === 0 && baseLen >= 4 ? (i % 2 === 0 ? 1 : -1) : 0;
    const len = Math.max(3, baseLen + (i < rem ? 1 : 0) + jitter);
    const endIdx = i === pairCount - 1 ? total - 1 : Math.min(total - 1 - (pairCount - 1 - i) * 2, cursor + len - 1);
    const start = fullPath[cursor]!;
    const end = fullPath[endIdx]!;
    pairs.push({
      id: i,
      color: FLOW_COLORS[i % FLOW_COLORS.length] ?? '#2563EB',
      start,
      end,
    });
    cursor = endIdx + 1;
  }
  return { id, size, pairs };
}

/**
 * 30 level (5x5 hingga 8x8) yang diturunkan dari partisi jalur Hamiltonian penuh
 * sehingga 100% dijamin memiliki solusi pengisian penuh papan.
 */
export const FLOW_LEVELS: readonly FlowLevel[] = Array.from({ length: 30 }, (_, i) => makePartitionLevel(i + 1));
