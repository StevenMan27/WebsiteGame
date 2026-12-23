export type TowerTypeId = 'arrow' | 'cannon' | 'frost' | 'tesla' | 'sniper' | 'laser';
export type TargetPriority = 'first' | 'strong' | 'nearest' | 'weak';

export interface TowerTierStat {
  dmg: number;
  range: number;
  fireRate: number; // shots per sec
  cost: number;
  splashRadius?: number;
  slowPct?: number;
  chainCount?: number;
}

export interface TowerDef {
  id: TowerTypeId;
  name: string;
  glyph: string;
  color: string;
  desc: string;
  tiers: readonly [TowerTierStat, TowerTierStat, TowerTierStat];
}

export const TOWERS: readonly [TowerDef, ...TowerDef[]] = [
  {
    id: 'arrow',
    name: 'Panah',
    glyph: 'P',
    color: '#22C55E',
    desc: 'Tembakan cepat murah',
    tiers: [
      { dmg: 16, range: 3.0, fireRate: 1.8, cost: 40 },
      { dmg: 28, range: 3.4, fireRate: 2.2, cost: 65 },
      { dmg: 48, range: 3.8, fireRate: 2.6, cost: 110 },
    ],
  },
  {
    id: 'cannon',
    name: 'Meriam AoE',
    glyph: 'M',
    color: '#F97316',
    desc: 'Ledakan area kelompok',
    tiers: [
      { dmg: 34, range: 2.8, fireRate: 0.78, cost: 75, splashRadius: 1.1 },
      { dmg: 60, range: 3.1, fireRate: 0.9, cost: 115, splashRadius: 1.3 },
      { dmg: 108, range: 3.5, fireRate: 1.05, cost: 185, splashRadius: 1.55 },
    ],
  },
  {
    id: 'frost',
    name: 'Es Slow',
    glyph: 'E',
    color: '#67E8F9',
    desc: 'Memperlambat laju musuh',
    tiers: [
      { dmg: 12, range: 2.9, fireRate: 1.1, cost: 65, slowPct: 0.35 },
      { dmg: 22, range: 3.3, fireRate: 1.25, cost: 100, slowPct: 0.48 },
      { dmg: 38, range: 3.7, fireRate: 1.4, cost: 155, slowPct: 0.6 },
    ],
  },
  {
    id: 'tesla',
    name: 'Tesla',
    glyph: 'T',
    color: '#38BDF8',
    desc: 'Rantai petir lompat',
    tiers: [
      { dmg: 24, range: 2.8, fireRate: 1.1, cost: 95, chainCount: 2 },
      { dmg: 44, range: 3.2, fireRate: 1.28, cost: 145, chainCount: 3 },
      { dmg: 78, range: 3.6, fireRate: 1.48, cost: 220, chainCount: 5 },
    ],
  },
  {
    id: 'sniper',
    name: 'Sniper',
    glyph: 'S',
    color: '#EAB308',
    desc: 'Jarak jauh damage besar',
    tiers: [
      { dmg: 85, range: 5.5, fireRate: 0.45, cost: 110 },
      { dmg: 165, range: 6.4, fireRate: 0.55, cost: 175 },
      { dmg: 310, range: 7.4, fireRate: 0.68, cost: 270 },
    ],
  },
  {
    id: 'laser',
    name: 'Laser',
    glyph: 'L',
    color: '#C084FC',
    desc: 'Sinar kontinu menembus',
    tiers: [
      { dmg: 20, range: 3.4, fireRate: 3.5, cost: 135 },
      { dmg: 38, range: 3.9, fireRate: 3.9, cost: 205 },
      { dmg: 68, range: 4.5, fireRate: 4.4, cost: 310 },
    ],
  },
];

export const TARGET_PRIORITIES: readonly { id: TargetPriority; label: string }[] = [
  { id: 'first', label: 'Terdepan' },
  { id: 'strong', label: 'Terkuat' },
  { id: 'nearest', label: 'Terdekat' },
  { id: 'weak', label: 'Terlemah' },
];

export function getTowerDef(id: TowerTypeId): TowerDef {
  return TOWERS.find((t) => t.id === id) ?? TOWERS[0];
}
