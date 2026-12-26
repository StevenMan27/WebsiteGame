import { isRecord, packSave, unpackSave } from '../../engine/save';
import { readStorageRaw, writeStorageRaw } from '../../engine/storage';
import {
  ACID,
  CELLS,
  FIRE,
  ICE,
  LAVA,
  MAX_BRUSH,
  MAX_CODE,
  MIN_BRUSH,
  OIL,
  PLANT,
  SAND,
  STONE,
  WATER,
  WOOD,
} from './types';
import type { ElementDef, ElementId, SandSave } from './types';

export const ELEMENTS: readonly ElementDef[] = [
  { key: 'sand', code: SAND, name: 'Pasir', phase: 'padat', color: '#E8C39E', swatch: '#E8C39E', hint: 'Turun dan menumpuk membentuk bukit.', keycap: '1' },
  { key: 'water', code: WATER, name: 'Air', phase: 'cair', color: '#3B82F6', swatch: '#60A5FA', hint: 'Mengalir, memadamkan api, membeku jadi es.', keycap: '2' },
  { key: 'fire', code: FIRE, name: 'Api', phase: 'energi', color: '#F97316', swatch: '#FB923C', hint: 'Membakar kayu, minyak, dan tanaman.', keycap: '3' },
  { key: 'wood', code: WOOD, name: 'Kayu', phase: 'padat', color: '#92400E', swatch: '#B45309', hint: 'Diam, tetapi mudah terbakar.', keycap: '4' },
  { key: 'stone', code: STONE, name: 'Batu', phase: 'padat', color: '#78716C', swatch: '#A8A29E', hint: 'Kokoh, lumer oleh lava jadi kaca.', keycap: '5' },
  { key: 'oil', code: OIL, name: 'Minyak', phase: 'cair', color: '#422006', swatch: '#A16207', hint: 'Ringan di atas air dan sangat mudah menyala.', keycap: '6' },
  { key: 'acid', code: ACID, name: 'Asam', phase: 'cair', color: '#A3E635', swatch: '#BEF264', hint: 'Melarutkan batu, kayu, pasir, dan es.', keycap: '7' },
  { key: 'plant', code: PLANT, name: 'Tanaman', phase: 'padat', color: '#22C55E', swatch: '#4ADE80', hint: 'Tumbuh menjalar bila bersentuhan dengan air.', keycap: '8' },
  { key: 'ice', code: ICE, name: 'Es', phase: 'padat', color: '#BAE6FD', swatch: '#E0F2FE', hint: 'Membekukan air di sekitarnya, meleleh dekat api.', keycap: '9' },
  { key: 'lava', code: LAVA, name: 'Lava', phase: 'cair', color: '#DC2626', swatch: '#F87171', hint: 'Membakar, melelehkan, dan membeku jadi batu di air.', keycap: '0' },
];

export const REACTIONS: readonly string[] = [
  'Api menyambar kayu, minyak, dan tanaman.',
  'Air memadamkan api dan menguap di dekat lava.',
  'Air yang bersentuhan dengan lava membeku menjadi batu.',
  'Es membekukan air perlahan, lalu meleleh dekat api atau lava.',
  'Tanaman merambat memakai air sebagai bahan bakar.',
  'Asam melarutkan batu, kayu, pasir, tanaman, dan es.',
  'Pasir yang jatuh ke lava berubah menjadi batu.',
  'Minyak mengapung di atas air sebelum tersulut api.',
];

const FALLBACK_ELEMENT: ElementDef = {
  key: 'sand', code: SAND, name: 'Pasir', phase: 'padat', color: '#E8C39E', swatch: '#E8C39E', hint: 'Turun dan menumpuk.', keycap: '1',
};

export function elementByKey(key: ElementId): ElementDef {
  return ELEMENTS.find((item) => item.key === key) ?? FALLBACK_ELEMENT;
}

export function isElementId(value: unknown): value is ElementId {
  return typeof value === 'string' && ELEMENTS.some((item) => item.key === value);
}

export function encodeGrid(grid: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < grid.length; i += 1) binary += String.fromCharCode(grid[i] ?? 0);
  return btoa(binary);
}

export function decodeGrid(text: string): Uint8Array | null {
  if (typeof atob !== 'function') return null;
  try {
    const binary = atob(text);
    if (binary.length !== CELLS) return null;
    const out = new Uint8Array(CELLS);
    for (let i = 0; i < binary.length; i += 1) {
      const code = binary.charCodeAt(i);
      if (code > MAX_CODE) return null;
      out[i] = code;
    }
    return out;
  } catch {
    return null;
  }
}

function isSandSave(value: unknown): value is SandSave {
  if (!isRecord(value)) return false;
  if (typeof value.grid !== 'string' || value.grid.length < 100 || value.grid.length > 40_000) return false;
  if (!isElementId(value.element)) return false;
  if (typeof value.brush !== 'number' || !Number.isFinite(value.brush)) return false;
  return typeof value.guideSeen === 'boolean';
}

const SAVE_KEY = 'game.kinetic-sand-sandbox.v1';
const SAVE_VERSION = 1;

export function emptySave(): SandSave {
  return { grid: encodeGrid(new Uint8Array(CELLS)), element: 'sand', brush: 3, guideSeen: false };
}

// Corrupt or missing saves open a clean, empty box.
export function loadSand(): { save: SandSave; grid: Uint8Array } {
  const data = unpackSave<SandSave>(readStorageRaw(SAVE_KEY), SAVE_VERSION, isSandSave);
  const blank = new Uint8Array(CELLS);
  if (!data) return { save: emptySave(), grid: blank };
  const decoded = decodeGrid(data.grid);
  if (!decoded) return { save: emptySave(), grid: blank };
  return {
    save: {
      grid: data.grid,
      element: data.element,
      brush: Math.min(MAX_BRUSH, Math.max(MIN_BRUSH, Math.round(data.brush))),
      guideSeen: data.guideSeen,
    },
    grid: decoded,
  };
}

export function persistSand(grid: Uint8Array, element: ElementId, brush: number, guideSeen: boolean): void {
  writeStorageRaw(SAVE_KEY, packSave({ grid: encodeGrid(grid), element, brush, guideSeen } satisfies SandSave, SAVE_VERSION));
}
