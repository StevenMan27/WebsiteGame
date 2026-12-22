export interface TrackPoint {
  x: number;
  y: number;
}

export interface DriftTrack {
  id: string;
  name: string;
  roadWidth: number;
  points: TrackPoint[];
  checkpoints: TrackPoint[];
  startX: number;
  startY: number;
  startAngle: number;
}

export const WORLD_W = 800;
export const WORLD_H = 460;

export const DRIFT_TRACKS: readonly DriftTrack[] = [
  {
    id: 'oval',
    name: 'Oval Kota',
    roadWidth: 86,
    points: [
      { x: 240, y: 110 }, { x: 560, y: 110 }, { x: 675, y: 230 },
      { x: 560, y: 350 }, { x: 240, y: 350 }, { x: 125, y: 230 },
    ],
    checkpoints: [{ x: 640, y: 230 }, { x: 400, y: 350 }, { x: 160, y: 230 }, { x: 400, y: 110 }],
    startX: 380, startY: 110, startAngle: 0,
  },
  {
    id: 'chicane',
    name: 'Tanjakan Chicane',
    roadWidth: 80,
    points: [
      { x: 180, y: 100 }, { x: 430, y: 95 }, { x: 510, y: 170 }, { x: 680, y: 150 },
      { x: 680, y: 325 }, { x: 430, y: 365 }, { x: 180, y: 345 }, { x: 105, y: 220 },
    ],
    checkpoints: [{ x: 510, y: 170 }, { x: 680, y: 325 }, { x: 300, y: 355 }, { x: 180, y: 100 }],
    startX: 280, startY: 98, startAngle: 0,
  },
  {
    id: 'hairpin',
    name: 'Jepit Rambut',
    roadWidth: 78,
    points: [
      { x: 160, y: 95 }, { x: 660, y: 95 }, { x: 690, y: 220 },
      { x: 410, y: 220 }, { x: 410, y: 350 }, { x: 660, y: 355 },
      { x: 660, y: 390 }, { x: 140, y: 385 }, { x: 120, y: 215 },
    ],
    checkpoints: [{ x: 660, y: 160 }, { x: 410, y: 260 }, { x: 240, y: 385 }, { x: 280, y: 95 }],
    startX: 260, startY: 95, startAngle: 0,
  },
  {
    id: 'clover',
    name: 'Sirkuit Danau',
    roadWidth: 78,
    points: [
      { x: 220, y: 95 }, { x: 560, y: 95 }, { x: 690, y: 180 },
      { x: 590, y: 270 }, { x: 690, y: 360 }, { x: 480, y: 390 },
      { x: 280, y: 330 }, { x: 140, y: 360 }, { x: 110, y: 195 },
    ],
    checkpoints: [{ x: 640, y: 150 }, { x: 620, y: 330 }, { x: 240, y: 345 }, { x: 380, y: 95 }],
    startX: 360, startY: 95, startAngle: 0,
  },
  {
    id: 'apex',
    name: 'Puncak Apex',
    roadWidth: 74,
    points: [
      { x: 140, y: 105 }, { x: 390, y: 85 }, { x: 650, y: 115 },
      { x: 700, y: 260 }, { x: 520, y: 260 }, { x: 580, y: 375 },
      { x: 240, y: 380 }, { x: 120, y: 280 }, { x: 260, y: 210 },
    ],
    checkpoints: [{ x: 650, y: 115 }, { x: 560, y: 320 }, { x: 180, y: 330 }, { x: 350, y: 90 }],
    startX: 250, startY: 96, startAngle: 0,
  },
];

export function distanceToRoad(x: number, y: number, track: DriftTrack): number {
  let min = Infinity;
  const pts = track.points;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!;
    const b = pts[(i + 1) % pts.length]!;
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const lenSq = abx * abx + aby * aby;
    const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((x - a.x) * abx + (y - a.y) * aby) / lenSq));
    const d = Math.hypot(x - (a.x + t * abx), y - (a.y + t * aby));
    if (d < min) min = d;
  }
  return min;
}
