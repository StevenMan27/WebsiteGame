import { isRecord, isStringArray, packSave, unpackSave } from '../../engine/save';
import { readStorageRaw, writeStorageRaw } from '../../engine/storage';
import { clamp, lerp } from '../../engine/math';

export type ZoneId = 'permukaan' | 'senja' | 'gelap' | 'jurang' | 'hadal' | 'dasar';

export type ArtKey =
  | 'whale'
  | 'jelly'
  | 'turtle'
  | 'fish'
  | 'shark'
  | 'squid'
  | 'angler'
  | 'worm'
  | 'snail'
  | 'eel'
  | 'shrimp'
  | 'tripod'
  | 'anemone';

export interface SeaZone {
  id: ZoneId;
  name: string;
  short: string;
  start: number;
  end: number;
  note: string;
}

// One creature on the descent line. `x` is the horizontal placement, 0 to 1.
export interface SeaCreature {
  id: string;
  name: string;
  depthM: number;
  zone: ZoneId;
  art: ArtKey;
  fact: string;
  x: number;
  photo: 'cover' | 'hero' | null;
}

export interface DeepSeaSave {
  depth: number;
  found: string[];
}

export const MAX_DEPTH = 10994;

export const ZONES: readonly SeaZone[] = [
  { id: 'permukaan', name: 'Permukaan', short: 'Permukaan', start: 0, end: 200, note: 'Cahaya penuh, air hangat, ombak masih terasa.' },
  { id: 'senja', name: 'Zona Senja', short: 'Senja', start: 200, end: 1000, note: 'Cahaya terakhir memudar jadi biru.' },
  { id: 'gelap', name: 'Zona Gelap', short: 'Gelap', start: 1000, end: 4000, note: 'Matahari tidak pernah sampai ke sini.' },
  { id: 'jurang', name: 'Zona Jurang', short: 'Jurang', start: 4000, end: 6000, note: 'Tekanan menekan setiap rongga udara.' },
  { id: 'hadal', name: 'Zona Hadal', short: 'Hadal', start: 6000, end: 10000, note: 'Hanya palung yang sedalam ini.' },
  { id: 'dasar', name: 'Dasar Palung', short: 'Dasar', start: 10000, end: MAX_DEPTH, note: 'Titik terdalam yang pernah diukur.' },
];

export function zoneAt(depth: number): SeaZone {
  const fallback: SeaZone = { id: 'permukaan', name: 'Permukaan', short: 'Permukaan', start: 0, end: MAX_DEPTH, note: '' };
  const d = clamp(depth, 0, MAX_DEPTH);
  for (const zone of ZONES) {
    if (d < zone.end) return zone;
  }
  return ZONES[ZONES.length - 1] ?? fallback;
}

// Piecewise depth to scroll mapping: shallow water gets room, the deep plain stays compact.
const SEGMENTS: readonly { d0: number; d1: number; p0: number; p1: number }[] = [
  { d0: 0, d1: 200, p0: 0, p1: 900 },
  { d0: 200, d1: 1000, p0: 900, p1: 2600 },
  { d0: 1000, d1: 4000, p0: 2600, p1: 4400 },
  { d0: 4000, d1: 6000, p0: 4400, p1: 5200 },
  { d0: 6000, d1: 10000, p0: 5200, p1: 6600 },
  { d0: 10000, d1: MAX_DEPTH, p0: 6600, p1: 7200 },
];

export const CONTENT_PX = 7200;

export function depthToPx(depth: number): number {
  const d = clamp(depth, 0, MAX_DEPTH);
  for (const seg of SEGMENTS) {
    if (d <= seg.d1) return lerp(seg.p0, seg.p1, (d - seg.d0) / (seg.d1 - seg.d0));
  }
  return CONTENT_PX;
}

export function pxToDepth(px: number): number {
  const p = clamp(px, 0, CONTENT_PX);
  for (const seg of SEGMENTS) {
    if (p <= seg.p1) return lerp(seg.d0, seg.d1, (p - seg.p0) / (seg.p1 - seg.p0));
  }
  return MAX_DEPTH;
}

// Water colour anchors: light surface blue fading to near black at the trench.
const COLOR_STOPS: readonly { d: number; c: readonly [number, number, number] }[] = [
  { d: 0, c: [56, 189, 248] },
  { d: 200, c: [14, 165, 233] },
  { d: 1000, c: [12, 74, 110] },
  { d: 4000, c: [8, 47, 73] },
  { d: 6000, c: [4, 26, 43] },
  { d: MAX_DEPTH, c: [1, 5, 13] },
];

export function colorAt(depth: number): [number, number, number] {
  const d = clamp(depth, 0, MAX_DEPTH);
  for (let i = 0; i < COLOR_STOPS.length - 1; i += 1) {
    const a = COLOR_STOPS[i];
    const b = COLOR_STOPS[i + 1];
    if (!a || !b || d > b.d) continue;
    const t = (d - a.d) / Math.max(1, b.d - a.d);
    return [
      Math.round(lerp(a.c[0], b.c[0], t)),
      Math.round(lerp(a.c[1], b.c[1], t)),
      Math.round(lerp(a.c[2], b.c[2], t)),
    ];
  }
  return [1, 5, 13];
}

export const CREATURES: readonly SeaCreature[] = [
  { id: 'terbang', name: 'Ikan terbang', depthM: 5, zone: 'permukaan', art: 'fish', x: 0.62, photo: null, fact: 'Siripnya seperti sayap, melayang sampai 50 meter.' },
  { id: 'penyu', name: 'Penyu hijau', depthM: 30, zone: 'permukaan', art: 'turtle', x: 0.3, photo: null, fact: 'Berenang ribuan kilometer hanya untuk bertelur.' },
  { id: 'hiu-paus', name: 'Hiu paus', depthM: 55, zone: 'permukaan', art: 'shark', x: 0.74, photo: null, fact: 'Ikan terbesar, makan plankton seukuran debu.' },
  { id: 'tuna', name: 'Tuna sirip biru', depthM: 90, zone: 'permukaan', art: 'fish', x: 0.48, photo: null, fact: 'Melaju 70 kilometer per jam di air hangat.' },
  { id: 'ubur-bulan', name: 'Ubur-ubur bulan', depthM: 130, zone: 'permukaan', art: 'jelly', x: 0.22, photo: null, fact: 'Tanpa otak dan jantung, tetap berdenyut.' },
  { id: 'paus-biru', name: 'Paus biru', depthM: 170, zone: 'permukaan', art: 'whale', x: 0.62, photo: 'cover', fact: 'Hewan terbesar di Bumi, jantungnya seberat mobil.' },
  { id: 'hiu-goblin', name: 'Hiu goblin', depthM: 300, zone: 'senja', art: 'shark', x: 0.34, photo: null, fact: 'Moncong panjang, mata kecil, hidup di cahaya samar.' },
  { id: 'todak', name: 'Ikan todak', depthM: 500, zone: 'senja', art: 'fish', x: 0.68, photo: null, fact: 'Menembus kawanan ikan dengan todak tiga meter.' },
  { id: 'cumi-raksasa', name: 'Cumi-cumi raksasa', depthM: 700, zone: 'senja', art: 'squid', x: 0.3, photo: 'hero', fact: 'Matanya sebesar bola, terbesar di dunia hewan.' },
  { id: 'ubur-mahkota', name: 'Ubur-ubur mahkota', depthM: 900, zone: 'senja', art: 'jelly', x: 0.7, photo: null, fact: 'Merah gelap, nyaris tak terlihat di air hitam.' },
  { id: 'ikan-kapak', name: 'Ikan kapak', depthM: 1100, zone: 'gelap', art: 'fish', x: 0.4, photo: null, fact: 'Tubuhnya seperti cermin, memantulkan cahaya sekitar.' },
  { id: 'angler', name: 'Ikan angler', depthM: 1500, zone: 'gelap', art: 'angler', x: 0.66, photo: null, fact: 'Lampu di kepalanya memancing mangsa yang penasaran.' },
  { id: 'cumi-vampir', name: 'Cumi vampir', depthM: 2000, zone: 'gelap', art: 'squid', x: 0.28, photo: null, fact: 'Membalik selimut tubuhnya jadi jubah, bukan tinta.' },
  { id: 'siput-besi', name: 'Siput bersisik', depthM: 2400, zone: 'gelap', art: 'snail', x: 0.62, photo: null, fact: 'Kakinya berlapis besi, satu satunya di dunia.' },
  { id: 'ulat-tulang', name: 'Ulat tulang', depthM: 3000, zone: 'gelap', art: 'worm', x: 0.38, photo: null, fact: 'Tanpa mulut, tanpa usus, hidup dari bakteri.' },
  { id: 'anemon', name: 'Anemon laut dalam', depthM: 4200, zone: 'jurang', art: 'anemone', x: 0.7, photo: null, fact: 'Menunggu mangsa dengan lengan yang menyengat.' },
  { id: 'belut-gulper', name: 'Belut gulper', depthM: 5000, zone: 'jurang', art: 'eel', x: 0.32, photo: null, fact: 'Mulutnya bisa terbuka lebih lebar dari tubuhnya.' },
  { id: 'udang-hadal', name: 'Udang hadal', depthM: 7000, zone: 'hadal', art: 'shrimp', x: 0.68, photo: null, fact: 'Hidup di 7.000 meter, tetap berenang bebas.' },
  { id: 'ikan-siput', name: 'Ikan siput', depthM: 7500, zone: 'hadal', art: 'fish', x: 0.34, photo: null, fact: 'Tanpa gelembung renang, tubuhnya seperti agar.' },
  { id: 'tripod', name: 'Ikan tripod', depthM: 8300, zone: 'hadal', art: 'tripod', x: 0.64, photo: null, fact: 'Berdiri di lumpur dengan tiga sirip kurus.' },
  { id: 'siput-palung', name: 'Siput palung', depthM: 10200, zone: 'dasar', art: 'snail', x: 0.4, photo: null, fact: 'Merangkak di lumpur palung, memakan bangkai.' },
];

// Index of a creature in the list; -1 when the id is unknown.
export function creatureIndex(id: string): number {
  return CREATURES.findIndex((creature) => creature.id === id);
}

// Guard for the saved envelope: numbers clamped elsewhere, ids must be short strings.
function isDeepSeaSave(value: unknown): value is DeepSeaSave {
  if (!isRecord(value) || typeof value.depth !== 'number' || !Number.isFinite(value.depth)) return false;
  if (!isStringArray(value.found, 40)) return false;
  return value.found.every((id) => id.length > 0 && id.length <= 40);
}

const SAVE_KEY = 'game.the-deep-sea.v1';
const SAVE_VERSION = 1;

// Corrupt or missing saves simply start at the surface.
export function loadProgress(): DeepSeaSave {
  const data = unpackSave<DeepSeaSave>(readStorageRaw(SAVE_KEY), SAVE_VERSION, isDeepSeaSave);
  if (!data) return { depth: 0, found: [] };
  return { depth: clamp(Math.round(data.depth), 0, MAX_DEPTH), found: data.found.slice(0, 40) };
}

export function saveProgress(state: DeepSeaSave): void {
  writeStorageRaw(SAVE_KEY, packSave(state, SAVE_VERSION));
}
