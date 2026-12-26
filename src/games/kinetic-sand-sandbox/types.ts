export type ElementId =
  | 'sand'
  | 'water'
  | 'fire'
  | 'wood'
  | 'stone'
  | 'oil'
  | 'acid'
  | 'plant'
  | 'ice'
  | 'lava';

export type ElementPhase = 'padat' | 'cair' | 'gas' | 'energi';

export interface ElementDef {
  key: ElementId;
  code: number;
  name: string;
  phase: ElementPhase;
  color: string;
  swatch: string;
  hint: string;
  keycap: string;
}

export const GRID_W = 160;
export const GRID_H = 120;
export const CELLS = GRID_W * GRID_H;

export const EMPTY = 0;
export const SAND = 1;
export const WATER = 2;
export const FIRE = 3;
export const WOOD = 4;
export const STONE = 5;
export const OIL = 6;
export const ACID = 7;
export const PLANT = 8;
export const ICE = 9;
export const LAVA = 10;
export const MAX_CODE = 10;

export const MIN_BRUSH = 1;
export const MAX_BRUSH = 8;

export const BG_RGB: readonly [number, number, number] = [20, 17, 14];

// Base colour per cell value, indexed 0..10. Empty uses the stage colour.
export const CELL_RGB: readonly (readonly [number, number, number])[] = [
  BG_RGB,
  [232, 195, 158],
  [59, 130, 246],
  [249, 115, 22],
  [146, 64, 14],
  [120, 113, 108],
  [82, 44, 14],
  [163, 230, 53],
  [34, 197, 94],
  [186, 230, 253],
  [220, 38, 38],
];

export interface SandSave {
  grid: string;
  element: ElementId;
  brush: number;
  guideSeen: boolean;
}

export interface SandStats {
  particles: number;
  fire: number;
  lava: number;
  frame: number;
}
