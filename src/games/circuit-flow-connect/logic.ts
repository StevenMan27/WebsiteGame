import type { FlowLevel, GridPos } from './levels';

export type PathsMap = Record<number, GridPos[]>;

export function posEq(a: GridPos, b: GridPos): boolean {
  return a.r === b.r && a.c === b.c;
}

export function isOrthogonalNeighbor(a: GridPos, b: GridPos): boolean {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
}

export function findEndpointPair(level: FlowLevel, p: GridPos): number | null {
  for (const pair of level.pairs) {
    if (posEq(pair.start, p) || posEq(pair.end, p)) return pair.id;
  }
  return null;
}

export function findPathOwner(paths: PathsMap, p: GridPos): number | null {
  for (const [k, pts] of Object.entries(paths)) {
    if (pts.some((pt) => posEq(pt, p))) return Number(k);
  }
  return null;
}

export function isPairComplete(level: FlowLevel, paths: PathsMap, pairId: number): boolean {
  const pair = level.pairs.find((p) => p.id === pairId);
  const path = paths[pairId];
  if (!pair || !path || path.length < 2) return false;
  const first = path[0]!;
  const last = path[path.length - 1]!;
  return (posEq(first, pair.start) && posEq(last, pair.end)) || (posEq(first, pair.end) && posEq(last, pair.start));
}

export function countFilledCells(paths: PathsMap): number {
  const seen = new Set<string>();
  for (const pts of Object.values(paths)) {
    for (const pt of pts) seen.add(`${pt.r},${pt.c}`);
  }
  return seen.size;
}

export function isLevelSolved(level: FlowLevel, paths: PathsMap): boolean {
  const totalCells = level.size * level.size;
  if (countFilledCells(paths) !== totalCells) return false;
  return level.pairs.every((pair) => isPairComplete(level, paths, pair.id));
}

export function startPathAt(level: FlowLevel, paths: PathsMap, cell: GridPos): { paths: PathsMap; pairId: number | null } {
  const endpointPair = findEndpointPair(level, cell);
  if (endpointPair !== null) {
    return { paths: { ...paths, [endpointPair]: [cell] }, pairId: endpointPair };
  }
  const owner = findPathOwner(paths, cell);
  if (owner !== null) {
    const existing = paths[owner] ?? [];
    const idx = existing.findIndex((p) => posEq(p, cell));
    if (idx >= 0) {
      return { paths: { ...paths, [owner]: existing.slice(0, idx + 1) }, pairId: owner };
    }
  }
  return { paths, pairId: null };
}

export function extendPathTo(level: FlowLevel, paths: PathsMap, pairId: number, cell: GridPos): PathsMap {
  const current = paths[pairId];
  if (!current || current.length === 0) return paths;
  const last = current[current.length - 1]!;
  if (posEq(last, cell)) return paths;
  if (!isOrthogonalNeighbor(last, cell)) return paths;

  // Backtrack along own path truncates tail cleanly
  const selfIdx = current.findIndex((p) => posEq(p, cell));
  if (selfIdx >= 0) {
    return { ...paths, [pairId]: current.slice(0, selfIdx + 1) };
  }

  // Stop extending if current path already reached the matching other endpoint
  const pair = level.pairs.find((p) => p.id === pairId);
  if (!pair) return paths;
  if (current.length >= 2 && isPairComplete(level, paths, pairId)) return paths;

  // Prevent entering another color's endpoint node
  const ep = findEndpointPair(level, cell);
  if (ep !== null && ep !== pairId) return paths;

  // Trim any other path that occupied this non-endpoint cell
  const next: PathsMap = { ...paths };
  for (const [k, pts] of Object.entries(next)) {
    const id = Number(k);
    if (id === pairId) continue;
    const hitIdx = pts.findIndex((p) => posEq(p, cell));
    if (hitIdx >= 0) {
      next[id] = pts.slice(0, hitIdx);
    }
  }
  next[pairId] = [...current, cell];
  return next;
}
