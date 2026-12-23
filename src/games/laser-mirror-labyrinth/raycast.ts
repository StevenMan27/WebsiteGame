export const GRID_SIZE = 8;
export const MAX_SEGMENTS = 64;

export type Dir = { dx: 1 | -1 | 0; dy: 1 | -1 | 0 };
export type MirrorAngle = 'slash' | 'backslash';
export type CellKind = 'empty' | 'wall' | 'emitter' | 'target' | 'mirror' | 'splitter';

export interface CellState {
  kind: CellKind;
  angle: MirrorAngle;
  dir?: Dir;
  locked?: boolean;
}

export interface BeamSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface TraceResult {
  segments: BeamSegment[];
  litTargets: Set<string>;
  allLit: boolean;
}

function opposite(v: 1 | -1 | 0): 1 | -1 | 0 {
  if (v === 1) return -1;
  if (v === -1) return 1;
  return 0;
}

function reflect(dir: Dir, angle: MirrorAngle): Dir {
  // '/' mirror: (1,0)->(0,-1), (-1,0)->(0,1), (0,1)->(-1,0), (0,-1)->(1,0)
  // '\' mirror: (1,0)->(0,1),  (-1,0)->(0,-1), (0,1)->(1,0), (0,-1)->(-1,0)
  if (angle === 'slash') {
    return { dx: opposite(dir.dy), dy: opposite(dir.dx) };
  }
  return { dx: dir.dy, dy: dir.dx };
}

/**
 * BFS raycaster dengan Set("x,y,dx,dy") dan cap keras MAX_SEGMENTS = 64
 * untuk mencegah infinite loop pada konfigurasi cermin melingkar.
 */
export function traceLasers(grid: readonly (readonly CellState[])[]): TraceResult {
  const queue: { x: number; y: number; dx: 1 | -1 | 0; dy: 1 | -1 | 0 }[] = [];
  const visited = new Set<string>();
  const segments: BeamSegment[] = [];
  const litTargets = new Set<string>();
  let totalTargets = 0;

  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const cell = grid[y]?.[x];
      if (!cell) continue;
      if (cell.kind === 'target') totalTargets += 1;
      if (cell.kind === 'emitter' && cell.dir) {
        const key = `${x},${y},${cell.dir.dx},${cell.dir.dy}`;
        if (!visited.has(key)) {
          visited.add(key);
          queue.push({ x, y, dx: cell.dir.dx, dy: cell.dir.dy });
        }
      }
    }
  }

  let head = 0;
  while (head < queue.length && segments.length < MAX_SEGMENTS) {
    const ray = queue[head++]!;
    let cx = ray.x;
    let cy = ray.y;
    const dx = ray.dx;
    const dy = ray.dy;

    let hitX = cx;
    let hitY = cy;
    let stepped = false;

    while (true) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE) {
        hitX = cx + dx * 0.5;
        hitY = cy + dy * 0.5;
        break;
      }
      const next = grid[ny]?.[nx];
      if (!next) break;
      cx = nx;
      cy = ny;
      hitX = cx;
      hitY = cy;
      stepped = true;

      if (next.kind === 'wall' || next.kind === 'emitter') {
        break;
      }
      if (next.kind === 'target') {
        litTargets.add(`${cx},${cy}`);
        continue;
      }
      if (next.kind === 'mirror') {
        const nd = reflect({ dx, dy }, next.angle);
        const key = `${cx},${cy},${nd.dx},${nd.dy}`;
        if (!visited.has(key)) {
          visited.add(key);
          queue.push({ x: cx, y: cy, dx: nd.dx, dy: nd.dy });
        }
        break;
      }
      if (next.kind === 'splitter') {
        // Split perpendicular to incoming beam, keeping ray continuing forward OR turning both ways.
        // Standard optical splitter reflects perpendicular AND passes straight through.
        const r1 = reflect({ dx, dy }, next.angle);
        const k1 = `${cx},${cy},${r1.dx},${r1.dy}`;
        const k2 = `${cx},${cy},${dx},${dy}`;
        if (!visited.has(k1)) {
          visited.add(k1);
          queue.push({ x: cx, y: cy, dx: r1.dx, dy: r1.dy });
        }
        if (!visited.has(k2)) {
          visited.add(k2);
          queue.push({ x: cx, y: cy, dx, dy });
        }
        break;
      }
    }

    if (stepped || hitX !== ray.x || hitY !== ray.y) {
      segments.push({ x1: ray.x, y1: ray.y, x2: hitX, y2: hitY });
    }
  }

  return {
    segments,
    litTargets,
    allLit: totalTargets > 0 && litTargets.size === totalTargets,
  };
}
