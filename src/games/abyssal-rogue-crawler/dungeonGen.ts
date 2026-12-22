import { seededRandom } from '../../engine/mathUtils';
import { BOSSES, ENEMIES, type EnemyDef } from './data';

export const MAP_W = 24;
export const MAP_H = 18;

export type TileKind = 'wall' | 'floor' | 'stairs' | 'chest' | 'shrine' | 'merchant';

export interface Point { x: number; y: number; }
export interface Room { x: number; y: number; w: number; h: number; }

export interface EnemyInstance {
  uid: number;
  defId: string;
  name: string;
  glyph: string;
  color: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  xp: number;
  gold: number;
  shards: number;
  boss: boolean;
  hitFlashUntil: number;
}

export interface DungeonFloor {
  floor: number;
  tiles: TileKind[];
  seen: boolean[];
  visible: boolean[];
  spawn: Point;
  stairs: Point;
  enemies: EnemyInstance[];
}

export function tileIdx(x: number, y: number): number {
  return y * MAP_W + x;
}

export function inBounds(x: number, y: number): boolean {
  return x >= 0 && x < MAP_W && y >= 0 && y < MAP_H;
}

export function isWalkable(tile: TileKind | undefined): boolean {
  return tile !== undefined && tile !== 'wall';
}

function carveRoom(tiles: TileKind[], r: Room): void {
  for (let y = r.y; y < r.y + r.h; y += 1) {
    for (let x = r.x; x < r.x + r.w; x += 1) {
      if (inBounds(x, y)) tiles[tileIdx(x, y)] = 'floor';
    }
  }
}

function carveCorridor(tiles: TileKind[], a: Point, b: Point): void {
  let x = a.x;
  let y = a.y;
  while (x !== b.x) {
    if (inBounds(x, y)) tiles[tileIdx(x, y)] = 'floor';
    x += x < b.x ? 1 : -1;
  }
  while (y !== b.y) {
    if (inBounds(x, y)) tiles[tileIdx(x, y)] = 'floor';
    y += y < b.y ? 1 : -1;
  }
  if (inBounds(x, y)) tiles[tileIdx(x, y)] = 'floor';
}

function roomCenter(r: Room): Point {
  return { x: Math.floor(r.x + r.w / 2), y: Math.floor(r.y + r.h / 2) };
}

export function hasBfsPath(tiles: readonly TileKind[], start: Point, goal: Point): boolean {
  const visited = new Uint8Array(MAP_W * MAP_H);
  const queue: Point[] = [start];
  visited[tileIdx(start.x, start.y)] = 1;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

  let head = 0;
  while (head < queue.length) {
    const curr = queue[head];
    head += 1;
    if (!curr) continue;
    if (curr.x === goal.x && curr.y === goal.y) return true;
    for (const [dx, dy] of dirs) {
      const nx = curr.x + dx;
      const ny = curr.y + dy;
      if (!inBounds(nx, ny)) continue;
      const idx = tileIdx(nx, ny);
      if (visited[idx] === 1 || !isWalkable(tiles[idx])) continue;
      visited[idx] = 1;
      queue.push({ x: nx, y: ny });
    }
  }
  return false;
}

function pickEnemyDef(floor: number, rand: () => number): EnemyDef {
  const candidates = ENEMIES.filter((e) => floor >= e.minFloor && floor <= e.maxFloor);
  if (candidates.length > 0) {
    return candidates[Math.floor(rand() * candidates.length)] ?? ENEMIES[0] as EnemyDef;
  }
  return ENEMIES[Math.min(ENEMIES.length - 1, Math.floor(floor / 2))] ?? ENEMIES[0] as EnemyDef;
}

function spawnInstance(uid: number, def: EnemyDef, floor: number, x: number, y: number): EnemyInstance {
  const endlessScale = floor > 50 ? 1 + (floor - 50) * 0.14 : 1 + Math.max(0, floor - def.minFloor) * 0.04;
  const maxHp = Math.max(10, Math.round(def.hp * endlessScale));
  return {
    uid,
    defId: def.id,
    name: def.name,
    glyph: def.glyph,
    color: def.color,
    x,
    y,
    hp: maxHp,
    maxHp,
    atk: Math.max(3, Math.round(def.atk * (floor > 50 ? 1 + (floor - 50) * 0.1 : 1 + Math.max(0, floor - def.minFloor) * 0.03))),
    def: Math.max(0, Math.round(def.def * (floor > 50 ? 1 + (floor - 50) * 0.08 : 1))),
    xp: Math.round(def.xp * (floor > 50 ? 1.5 : 1)),
    gold: Math.round(def.gold * (floor > 50 ? 1.6 : 1)),
    shards: Math.round(def.shards * (floor > 50 ? 1.8 : 1)),
    boss: Boolean(def.boss),
    hitFlashUntil: 0,
  };
}

export function generateDungeonFloor(floor: number, runSeed: number): DungeonFloor {
  const rand = seededRandom((runSeed ^ Math.imul(floor, 2654435761)) >>> 0);
  const tiles: TileKind[] = Array<TileKind>(MAP_W * MAP_H).fill('wall');

  // 4-quadrant BSP leaves split slightly randomly for varied layouts
  const leaves: Room[] = [
    { x: 1, y: 1, w: 10, h: 7 },
    { x: 12, y: 1, w: 11, h: 7 },
    { x: 1, y: 9, w: 10, h: 8 },
    { x: 12, y: 9, w: 11, h: 8 },
  ];
  const rooms: Room[] = leaves.map((leaf) => {
    const w = Math.max(4, Math.min(leaf.w - 1, 4 + Math.floor(rand() * (leaf.w - 4))));
    const h = Math.max(4, Math.min(leaf.h - 1, 4 + Math.floor(rand() * (leaf.h - 4))));
    const x = leaf.x + Math.floor(rand() * Math.max(1, leaf.w - w));
    const y = leaf.y + Math.floor(rand() * Math.max(1, leaf.h - h));
    const r = { x, y, w, h };
    carveRoom(tiles, r);
    return r;
  });

  // Extra center room for loop navigation
  const midRoom: Room = { x: 8, y: 6, w: 8, h: 6 };
  carveRoom(tiles, midRoom);
  rooms.splice(2, 0, midRoom);

  for (let i = 1; i < rooms.length; i += 1) {
    const prev = rooms[i - 1];
    const curr = rooms[i];
    if (prev && curr) carveCorridor(tiles, roomCenter(prev), roomCenter(curr));
  }

  const spawn = roomCenter(rooms[0] as Room);
  const stairs = roomCenter(rooms[rooms.length - 1] as Room);
  tiles[tileIdx(stairs.x, stairs.y)] = 'stairs';

  // Guaranteed BFS connectivity check
  if (!hasBfsPath(tiles, spawn, stairs)) {
    carveCorridor(tiles, spawn, stairs);
    tiles[tileIdx(stairs.x, stairs.y)] = 'stairs';
  }

  // Place shrine, chest, and merchant (every 5th floor)
  const midPoints = rooms.slice(1, -1).map(roomCenter);
  if (midPoints[0]) tiles[tileIdx(midPoints[0].x, midPoints[0].y)] = 'chest';
  if (midPoints[1] && floor % 2 === 0) tiles[tileIdx(midPoints[1].x, midPoints[1].y)] = 'shrine';
  if (midPoints[2] && floor % 5 === 0) tiles[tileIdx(midPoints[2].x, midPoints[2].y)] = 'merchant';

  const enemies: EnemyInstance[] = [];
  const occupied = new Set<number>([tileIdx(spawn.x, spawn.y), tileIdx(stairs.x, stairs.y)]);
  let nextUid = floor * 100;

  // Boss spawn on floors 10, 20, 30, 40, 50 (and every 10th floor in Abyss+)
  const bossDef = floor % 10 === 0
    ? BOSSES[Math.min(BOSSES.length - 1, Math.floor(floor / 10) - 1)]
    : undefined;
  if (bossDef) {
    const bx = Math.max(1, stairs.x - 1);
    const by = stairs.y;
    const bPos = isWalkable(tiles[tileIdx(bx, by)]) ? { x: bx, y: by } : stairs;
    enemies.push(spawnInstance(nextUid++, bossDef, floor, bPos.x, bPos.y));
    occupied.add(tileIdx(bPos.x, bPos.y));
  }

  const enemyCount = Math.min(8, 3 + Math.floor(floor / 9));
  let guard = 0;
  while (enemies.length < enemyCount + (bossDef ? 1 : 0) && guard < 180) {
    guard += 1;
    const room = rooms[1 + Math.floor(rand() * (rooms.length - 1))];
    if (!room) continue;
    const ex = room.x + Math.floor(rand() * room.w);
    const ey = room.y + Math.floor(rand() * room.h);
    const idx = tileIdx(ex, ey);
    if (!inBounds(ex, ey) || tiles[idx] !== 'floor' || occupied.has(idx)) continue;
    occupied.add(idx);
    enemies.push(spawnInstance(nextUid++, pickEnemyDef(floor, rand), floor, ex, ey));
  }

  const floorObj: DungeonFloor = {
    floor,
    tiles,
    seen: Array<boolean>(MAP_W * MAP_H).fill(false),
    visible: Array<boolean>(MAP_W * MAP_H).fill(false),
    spawn,
    stairs,
    enemies,
  };
  return updateVisibility(floorObj, spawn, 5);
}

export function updateVisibility(floor: DungeonFloor, origin: Point, radius: number): DungeonFloor {
  const visible = Array<boolean>(MAP_W * MAP_H).fill(false);
  const seen = [...floor.seen];
  const r2 = radius * radius;
  for (let y = Math.max(0, origin.y - radius); y <= Math.min(MAP_H - 1, origin.y + radius); y += 1) {
    for (let x = Math.max(0, origin.x - radius); x <= Math.min(MAP_W - 1, origin.x + radius); x += 1) {
      const dx = x - origin.x;
      const dy = y - origin.y;
      if (dx * dx + dy * dy <= r2) {
        const idx = tileIdx(x, y);
        visible[idx] = true;
        seen[idx] = true;
      }
    }
  }
  return { ...floor, visible, seen };
}
