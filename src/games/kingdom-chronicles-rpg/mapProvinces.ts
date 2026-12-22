import type { PillarKey } from './events';

export type BuildingKind = 'none' | 'farm' | 'market' | 'fort' | 'academy';
export type TaxLevel = 'low' | 'normal' | 'high';

export interface ProvinceDef {
  id: number;
  name: string;
  specialty: PillarKey;
  color: string;
  polygon: string;
  cx: number;
  cy: number;
}

export interface ProvinceState {
  id: number;
  tax: TaxLevel;
  building: BuildingKind;
  level: number; // 0..3
}

export const BUILDING_INFO: Record<Exclude<BuildingKind, 'none'>, { label: string; pillar: PillarKey; cost: number }> = {
  farm: { label: 'Lumbung', pillar: 'pangan', cost: 10 },
  market: { label: 'Pasar', pillar: 'kas', cost: 10 },
  fort: { label: 'Benteng', pillar: 'militer', cost: 12 },
  academy: { label: 'Akademi', pillar: 'sains', cost: 12 },
};

export const PROVINCES: readonly ProvinceDef[] = [
  { id: 1, name: 'Lembah Awan', specialty: 'pangan', color: '#86EFAC', polygon: '18,52 114,22 142,84 44,104', cx: 80, cy: 66 },
  { id: 2, name: 'Bukit Zamrud', specialty: 'rakyat', color: '#6EE7B7', polygon: '114,22 222,12 234,76 142,84', cx: 178, cy: 48 },
  { id: 3, name: 'Teluk Biru', specialty: 'kas', color: '#93C5FD', polygon: '222,12 344,24 334,88 234,76', cx: 284, cy: 50 },
  { id: 4, name: 'Tebing Besi', specialty: 'militer', color: '#FCA5A5', polygon: '344,24 466,44 444,106 334,88', cx: 398, cy: 66 },
  { id: 5, name: 'Dataran Emas', specialty: 'pangan', color: '#FDE047', polygon: '44,104 142,84 154,152 52,166', cx: 98, cy: 126 },
  { id: 6, name: 'Ibu Kota Surya', specialty: 'kas', color: '#FDBA74', polygon: '142,84 234,76 248,148 154,152', cx: 194, cy: 116 },
  { id: 7, name: 'Puncak Bintang', specialty: 'sains', color: '#C4B5FD', polygon: '234,76 334,88 350,158 248,148', cx: 292, cy: 118 },
  { id: 8, name: 'Pelabuhan Timur', specialty: 'kas', color: '#67E8F9', polygon: '334,88 444,106 428,172 350,158', cx: 388, cy: 132 },
  { id: 9, name: 'Hutan Hijau', specialty: 'pangan', color: '#BEF264', polygon: '52,166 154,152 168,220 62,210', cx: 110, cy: 186 },
  { id: 10, name: 'Ngarai Tembaga', specialty: 'militer', color: '#FED7AA', polygon: '154,152 248,148 258,224 168,220', cx: 206, cy: 186 },
  { id: 11, name: 'Menara Arsip', specialty: 'sains', color: '#A5B4FC', polygon: '248,148 350,158 342,226 258,224', cx: 300, cy: 190 },
  { id: 12, name: 'Rawa Selatan', specialty: 'rakyat', color: '#99F6E4', polygon: '350,158 428,172 414,228 342,226', cx: 384, cy: 196 },
];

export function createInitialProvinces(): ProvinceState[] {
  return PROVINCES.map((p) => ({ id: p.id, tax: 'normal', building: 'none', level: 0 }));
}
