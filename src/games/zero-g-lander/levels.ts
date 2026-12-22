export interface TerrainPoint {
  x: number;
  y: number;
}

export interface LanderLevel {
  id: number;
  name: string;
  gravity: number;
  fuel: number;
  spawn: { x: number; y: number; vx: number; vy: number };
  pad: { x1: number; x2: number; y: number };
  terrain: TerrainPoint[];
}

export const WORLD_W = 800;
export const WORLD_H = 460;

function makeLevel(
  id: number,
  name: string,
  gravity: number,
  fuel: number,
  padX1: number,
  padX2: number,
  padY: number,
  spawnX: number,
  spawnVx: number,
  ridgeAmp: number,
): LanderLevel {
  const pts: TerrainPoint[] = [];
  const leftSteps = 6;
  for (let i = 0; i < leftSteps; i++) {
    const x = (padX1 / leftSteps) * i;
    const h = padY - 26 - Math.abs(Math.sin(i * 1.4 + id)) * ridgeAmp;
    pts.push({ x, y: Math.max(180, Math.min(430, h)) });
  }
  pts.push({ x: padX1, y: padY });
  pts.push({ x: padX2, y: padY });
  const rightSteps = 6;
  const rem = WORLD_W - padX2;
  for (let i = 1; i <= rightSteps; i++) {
    const x = padX2 + (rem / rightSteps) * i;
    const h = padY - 26 - Math.abs(Math.cos(i * 1.3 + id)) * ridgeAmp;
    pts.push({ x, y: Math.max(180, Math.min(430, h)) });
  }
  return {
    id,
    name,
    gravity,
    fuel,
    spawn: { x: spawnX, y: 62, vx: spawnVx, vy: 0 },
    pad: { x1: padX1, x2: padX2, y: padY },
    terrain: pts,
  };
}

export const LANDER_LEVELS: readonly LanderLevel[] = [
  makeLevel(1, 'Kawah Tenang', 2.6, 120, 330, 470, 395, 220, 0.8, 34),
  makeLevel(2, 'Dataran Basalt', 2.9, 110, 500, 620, 385, 160, 1.1, 46),
  makeLevel(3, 'Lembah Debu', 3.2, 105, 190, 305, 405, 620, -1.2, 58),
  makeLevel(4, 'Tebing Kembar', 3.4, 100, 355, 455, 340, 150, 1.3, 66),
  makeLevel(5, 'Sabuk Komet', 3.6, 98, 560, 655, 350, 150, 1.5, 76),
  makeLevel(6, 'Kawah Dalam', 3.9, 96, 360, 450, 415, 640, -1.6, 86),
  makeLevel(7, 'Batu Tajam', 4.1, 95, 140, 230, 330, 650, -1.7, 94),
  makeLevel(8, 'Celah Es', 4.4, 92, 365, 445, 385, 140, 1.8, 102),
  makeLevel(9, 'Gravitasi Berat', 4.8, 95, 520, 600, 370, 130, 1.9, 110),
  makeLevel(10, 'Pendaratan Inti', 5.2, 92, 365, 435, 360, 120, 2.0, 120),
];
