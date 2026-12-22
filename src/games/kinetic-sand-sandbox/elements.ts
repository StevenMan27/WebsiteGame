export const EL_EMPTY = 0;
export const EL_SAND = 1;
export const EL_WATER = 2;
export const EL_STONE = 3;
export const EL_WOOD = 4;
export const EL_FIRE = 5;
export const EL_OIL = 6;
export const EL_ACID = 7;
export const EL_GUNPOWDER = 8;
export const EL_PLANT = 9;
export const EL_STEAM = 10;
export const EL_SMOKE = 11;

export type ElementId = number;

export interface ElementToolDef {
  id: ElementId;
  label: string;
  swatch: string;
}

export const ELEMENT_TOOLS: readonly ElementToolDef[] = [
  { id: EL_SAND, label: 'Pasir', swatch: '#FACC15' },
  { id: EL_WATER, label: 'Air', swatch: '#38BDF8' },
  { id: EL_STONE, label: 'Batu', swatch: '#64748B' },
  { id: EL_WOOD, label: 'Kayu', swatch: '#92400E' },
  { id: EL_FIRE, label: 'Api', swatch: '#EF4444' },
  { id: EL_OIL, label: 'Minyak', swatch: '#475569' },
  { id: EL_ACID, label: 'Asam', swatch: '#84CC16' },
  { id: EL_GUNPOWDER, label: 'Mesiu', swatch: '#334155' },
  { id: EL_PLANT, label: 'Tanaman', swatch: '#16A34A' },
  { id: EL_EMPTY, label: 'Hapus', swatch: '#FFFFFF' },
];

export const REACTION_GUIDE: readonly string[] = [
  'Api + Mesiu → Ledakan radial cepat + asap',
  'Api + Minyak / Kayu / Tanaman → Membakar berantai',
  'Air + Api → Memadamkan api menjadi Uap yang naik',
  'Air + Tanaman → Menumbuhkan sel tanaman baru',
  'Asam + Batu / Kayu / Pasir → Melarutkan material sambil habis',
];

function hexToAbgr(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (0xff << 24) | (b << 16) | (g << 8) | r;
}

const PALETTES: Record<number, readonly number[]> = {
  [EL_EMPTY]: [hexToAbgr('#0B1120')],
  [EL_SAND]: [hexToAbgr('#FACC15'), hexToAbgr('#EAB308'), hexToAbgr('#FDE047')],
  [EL_WATER]: [hexToAbgr('#38BDF8'), hexToAbgr('#0EA5E9'), hexToAbgr('#0284C7')],
  [EL_STONE]: [hexToAbgr('#64748B'), hexToAbgr('#475569'), hexToAbgr('#94A3B8')],
  [EL_WOOD]: [hexToAbgr('#92400E'), hexToAbgr('#78350F'), hexToAbgr('#B45309')],
  [EL_FIRE]: [hexToAbgr('#EF4444'), hexToAbgr('#F97316'), hexToAbgr('#FEF08A')],
  [EL_OIL]: [hexToAbgr('#1E293B'), hexToAbgr('#334155')],
  [EL_ACID]: [hexToAbgr('#84CC16'), hexToAbgr('#A3E635'), hexToAbgr('#65A30D')],
  [EL_GUNPOWDER]: [hexToAbgr('#334155'), hexToAbgr('#1E293B'), hexToAbgr('#475569')],
  [EL_PLANT]: [hexToAbgr('#16A34A'), hexToAbgr('#22C55E'), hexToAbgr('#15803D')],
  [EL_STEAM]: [hexToAbgr('#E2E8F0'), hexToAbgr('#CBD5E1')],
  [EL_SMOKE]: [hexToAbgr('#475569'), hexToAbgr('#334155')],
};

export function pickColorAbgr(el: ElementId, variant: number): number {
  const list = PALETTES[el] ?? PALETTES[EL_EMPTY]!;
  return list[variant % list.length] ?? 0xff20110b;
}
