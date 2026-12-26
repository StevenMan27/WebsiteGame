// Lembah: types, layout constants, crop catalog and season rules.

export type Crop = 'carrot' | 'potato' | 'tomato' | 'corn' | 'pumpkin';
export type Product = 'egg' | 'milk';
export type Season = 'semi' | 'panas' | 'gugur' | 'dingin';
export type Tool = 'hoe' | 'seed' | 'water' | 'harvest' | 'sell';
export type Tone = 'ok' | 'warn' | 'error';

export interface Plot {
  crop: Crop | null;
  stage: 0 | 1 | 2 | 3;
  progress: number;
  watered: boolean;
  dayPlanted: number;
  dead: boolean;
}

export interface Quest {
  npc: string;
  line: string;
  crop: Crop;
  need: number;
  reward: number;
}

export interface ValleyState {
  seed: number;
  day: number;
  money: number;
  plots: Plot[];
  inventory: Record<Crop, number>;
  seeds: Record<Crop, number>;
  products: Record<Product, number>;
  animals: { chicken: number; cow: number };
  harvested: Record<Crop, number>;
  totalHarvest: number;
  questIndex: number;
}

export interface CropDef {
  id: Crop;
  name: string;
  seed: number;
  value: number;
  days: number;
  seasons: readonly Season[];
}

export interface SeasonDef {
  id: Season;
  name: string;
  note: string;
}

export interface PlotCellStyle {
  left: string;
  top: string;
  width: string;
  height: string;
}

export const COLS = 4;
export const ROWS = 3;
export const PLOT_COUNT = COLS * ROWS;
export const SEASON_DAYS = 10;
export const HARVEST_GOAL = 100;
export const START_MONEY = 150;
export const FARM_SEED = 20261226;
export const CANVAS_W = 240;
export const CANVAS_H = 170;
export const PLOT_LAYOUT = { x: 44, y: 78, cell: 34, cellH: 20, gap: 4 } as const;
export const EMPTY_PLOT: Plot = { crop: null, stage: 0, progress: 0, watered: false, dayPlanted: 0, dead: false };
export const PRICES = { chicken: 250, cow: 700 } as const;
export const PRODUCT_PRICE: Record<Product, number> = { egg: 50, milk: 120 };
export const PRODUCT_ORDER: readonly Product[] = ['egg', 'milk'];
export const PRODUCT_NAME: Record<Product, string> = { egg: 'Telur', milk: 'Susu' };
export const ANIMAL_LIMIT = { chicken: 6, cow: 3 } as const;

export const CROPS: readonly CropDef[] = [
  { id: 'carrot', name: 'Wortel', seed: 10, value: 25, days: 1, seasons: ['semi', 'gugur'] },
  { id: 'potato', name: 'Kentang', seed: 16, value: 38, days: 2, seasons: ['semi', 'dingin'] },
  { id: 'tomato', name: 'Tomat', seed: 24, value: 58, days: 3, seasons: ['semi', 'panas'] },
  { id: 'corn', name: 'Jagung', seed: 36, value: 92, days: 4, seasons: ['panas', 'gugur'] },
  { id: 'pumpkin', name: 'Labu', seed: 52, value: 140, days: 5, seasons: ['gugur'] },
];

export const CROP_IDS: readonly Crop[] = CROPS.map((crop) => crop.id);

export const SEASONS: readonly SeasonDef[] = [
  { id: 'semi', name: 'Semi', note: 'Hujan lembut, tanah siap ditanami.' },
  { id: 'panas', name: 'Panas', note: 'Matahari tinggi, air cepat kering.' },
  { id: 'gugur', name: 'Gugur', note: 'Daun jatuh, panen melimpah.' },
  { id: 'dingin', name: 'Dingin', note: 'Tanah membeku, tanaman gugur.' },
];

const FALLBACK_CROP: CropDef = CROPS[0] ?? {
  id: 'carrot', name: 'Wortel', seed: 10, value: 25, days: 1, seasons: ['semi', 'gugur'],
};
const FALLBACK_SEASON: SeasonDef = SEASONS[0] ?? { id: 'semi', name: 'Semi', note: '' };

export function cropDef(crop: Crop): CropDef {
  return CROPS.find((item) => item.id === crop) ?? FALLBACK_CROP;
}

export function seasonOf(day: number): SeasonDef {
  const index = Math.floor((Math.max(1, day) - 1) / SEASON_DAYS) % SEASONS.length;
  return SEASONS[index] ?? FALLBACK_SEASON;
}

export function seasonDay(day: number): number {
  return ((Math.max(1, day) - 1) % SEASON_DAYS) + 1;
}

export function growsIn(crop: Crop, season: Season): boolean {
  return cropDef(crop).seasons.includes(season);
}

// Stage follows progress: 0 planted, 1 sprout, 2 growing, 3 ripe. The two middle
// stages share the wait, so even a one-night crop shows a sprout first.
export function stageFor(crop: Crop, progress: number): 0 | 1 | 2 | 3 {
  const days = cropDef(crop).days;
  if (progress <= 0) return 0;
  if (progress >= days) return 3;
  return Math.min(2, Math.floor((progress / days) * 2) + 1) as 1 | 2;
}

// Advances one tile after a night. A watered crop gains one progress point;
// a missed watering pauses growth. Dead crops stay until cleared.
export function advanceNight(plot: Plot): Plot {
  if (!plot.crop) return plot;
  if (plot.dead || plot.stage >= 3) return { ...plot, watered: false };
  const progress = plot.watered ? plot.progress + 1 : plot.progress;
  return { ...plot, progress, stage: stageFor(plot.crop, progress), watered: false };
}

// Harvest yield: a lucky pick pays a bonus unit now and then.
export function harvestYield(roll: number): number {
  return roll > 0.72 ? 2 : 1;
}

// True when the tile holds a living crop the coming season cannot support.
export function atRisk(plot: Plot, season: Season): boolean {
  if (!plot.crop || plot.dead) return false;
  return !growsIn(plot.crop, season);
}

// Absolute percentage boxes so the DOM grid lines up with the painted plots.
export const PLOT_CELLS: readonly PlotCellStyle[] = Array.from({ length: PLOT_COUNT }, (_, index) => {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const { x, y, cell, cellH, gap } = PLOT_LAYOUT;
  const left = x + col * (cell + gap);
  const top = y + row * (cellH + gap);
  return {
    left: `${(left / CANVAS_W) * 100}%`,
    top: `${(top / CANVAS_H) * 100}%`,
    width: `${(cell / CANVAS_W) * 100}%`,
    height: `${(cellH / CANVAS_H) * 100}%`,
  };
});

export const START_SEEDS: Record<Crop, number> = { carrot: 3, potato: 0, tomato: 0, corn: 0, pumpkin: 0 };

export type SoundEvent = 'plant' | 'water' | 'harvest' | 'hoe' | 'sell' | 'buy' | 'day' | 'season' | 'blocked';

// Everything a rule can report back: a line for the status strip, a sound cue,
// or a change of season that the screen answers with a fade.
export type GameEvent =
  | { kind: 'message'; text: string; tone: Tone }
  | { kind: 'season'; previous: Season; next: Season }
  | { kind: 'sound'; event: SoundEvent };

// The neighbours of the valley ask for one crop at a time, in order.
export const QUESTS: readonly Quest[] = [
  { npc: 'Bu Sari', line: 'Tolong antarkan wortel segar untuk sup malam.', crop: 'carrot', need: 3, reward: 60 },
  { npc: 'Pak Tani', line: 'Kentang panen barumu ditunggu warung desa.', crop: 'potato', need: 4, reward: 90 },
  { npc: 'Mbak Rina', line: 'Tomat matang untuk saus keluarga.', crop: 'tomato', need: 5, reward: 140 },
  { npc: 'Kak Dimas', line: 'Jagung manis untuk bakar-bakar akhir pekan.', crop: 'corn', need: 5, reward: 220 },
  { npc: 'Nek Wati', line: 'Labu besar untuk festival panen lembah.', crop: 'pumpkin', need: 3, reward: 320 },
  { npc: 'Mas Adi', line: 'Stok sayur untuk balai desa.', crop: 'carrot', need: 10, reward: 180 },
  { npc: 'Bu Sari', line: 'Sup kentang lagi ramai peminat.', crop: 'potato', need: 8, reward: 240 },
  { npc: 'Kak Dimas', line: 'Jagung bakar lagi, sepuluh buah.', crop: 'corn', need: 10, reward: 420 },
  { npc: 'Nek Wati', line: 'Labu terakhir sebelum dingin, delapan buah.', crop: 'pumpkin', need: 8, reward: 700 },
  { npc: 'Pak Tani', line: 'Wortel muda untuk benih musim depan.', crop: 'carrot', need: 12, reward: 260 },
  { npc: 'Mbak Rina', line: 'Tomat segar untuk pasar pagi.', crop: 'tomato', need: 9, reward: 330 },
  { npc: 'Mas Adi', line: 'Kentang gudang desa hampir habis.', crop: 'potato', need: 10, reward: 300 },
  { npc: 'Bu Sari', line: 'Jagung untuk bubur jagung bersama.', crop: 'corn', need: 8, reward: 480 },
  { npc: 'Kak Dimas', line: 'Labu ukir untuk lomba desa.', crop: 'pumpkin', need: 5, reward: 560 },
  { npc: 'Nek Wati', line: 'Tomat untuk acara syukuran lembah.', crop: 'tomato', need: 14, reward: 620 },
  { npc: 'Pak Tani', line: 'Kentang bibit untuk ladang baru.', crop: 'potato', need: 12, reward: 460 },
  { npc: 'Bu Sari', line: 'Wortel untuk tiga hari pasar.', crop: 'carrot', need: 15, reward: 400 },
  { npc: 'Mas Adi', line: 'Jagung terakhir sebelum musim dingin.', crop: 'corn', need: 12, reward: 760 },
];
