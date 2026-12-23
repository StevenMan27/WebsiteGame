export const TD_COLS = 16;
export const TD_ROWS = 10;

export interface Waypoint {
  x: number;
  y: number;
}

export interface TdMapDef {
  id: string;
  name: string;
  themeBg: string;
  pathColor: string;
  waypoints: readonly Waypoint[];
}

export const TD_MAPS: readonly [TdMapDef, ...TdMapDef[]] = [
  {
    id: 'serpent',
    name: 'Lembah Ular',
    themeBg: '#1E293B',
    pathColor: '#475569',
    waypoints: [
      { x: 0, y: 2 }, { x: 4, y: 2 }, { x: 4, y: 7 }, { x: 9, y: 7 },
      { x: 9, y: 2 }, { x: 13, y: 2 }, { x: 13, y: 8 }, { x: 15, y: 8 },
    ],
  },
  {
    id: 'bastion',
    name: 'Celah Benteng',
    themeBg: '#1C2434',
    pathColor: '#52525B',
    waypoints: [
      { x: 0, y: 5 }, { x: 3, y: 5 }, { x: 3, y: 1 }, { x: 12, y: 1 },
      { x: 12, y: 8 }, { x: 6, y: 8 }, { x: 6, y: 4 }, { x: 15, y: 4 },
    ],
  },
  {
    id: 'cross',
    name: 'Jalur Ganda',
    themeBg: '#17252A',
    pathColor: '#3F4E5A',
    waypoints: [
      { x: 0, y: 1 }, { x: 7, y: 1 }, { x: 7, y: 8 }, { x: 3, y: 8 },
      { x: 3, y: 4 }, { x: 12, y: 4 }, { x: 12, y: 8 }, { x: 15, y: 8 },
    ],
  },
  {
    id: 'citadel',
    name: 'Spiral Citadel',
    themeBg: '#23192D',
    pathColor: '#4C3D5E',
    waypoints: [
      { x: 0, y: 0 }, { x: 14, y: 0 }, { x: 14, y: 9 }, { x: 2, y: 9 },
      { x: 2, y: 3 }, { x: 11, y: 3 }, { x: 11, y: 6 }, { x: 15, y: 6 },
    ],
  },
];

export function buildPathTileSet(map: TdMapDef): ReadonlySet<string> {
  const blocked = new Set<string>();
  for (let i = 0; i < map.waypoints.length - 1; i += 1) {
    const a = map.waypoints[i];
    const b = map.waypoints[i + 1];
    if (!a || !b) continue;
    let x = a.x;
    let y = a.y;
    blocked.add(`${x},${y}`);
    while (x !== b.x || y !== b.y) {
      if (x !== b.x) x += x < b.x ? 1 : -1;
      else if (y !== b.y) y += y < b.y ? 1 : -1;
      blocked.add(`${x},${y}`);
    }
  }
  return blocked;
}

export function getTdMap(id: string): TdMapDef {
  return TD_MAPS.find((m) => m.id === id) ?? TD_MAPS[0];
}
