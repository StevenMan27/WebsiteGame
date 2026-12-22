import type { ElementId } from './monsters';

export interface BiomeDef {
  id: string;
  name: string;
  elementFocus: ElementId;
  minLevel: number;
  maxLevel: number;
  bgColor: string;
  wildDexIds: readonly number[];
}

export interface GymLeaderDef {
  id: number;
  name: string;
  title: string;
  badge: string;
  element: ElementId;
  level: number;
  reward: number;
  teamDexIds: readonly number[];
}

export interface CoreTierDef {
  tier: 1 | 2 | 3;
  name: string;
  bonus: number;
  cost: number;
}

export const STARTER_DEX_IDS: readonly number[] = [1, 4, 7];

export const CORE_TIERS: readonly CoreTierDef[] = [
  { tier: 1, name: 'Core Standar', bonus: 1.0, cost: 40 },
  { tier: 2, name: 'Core Turbo', bonus: 1.45, cost: 110 },
  { tier: 3, name: 'Core Quantum', bonus: 2.0, cost: 240 },
];

export const BIOMES: readonly BiomeDef[] = [
  { id: 'meadow', name: 'Padang Hijau', elementFocus: 'daun', minLevel: 2, maxLevel: 5, bgColor: '#DCFCE7', wildDexIds: [7, 13, 25, 31, 43] },
  { id: 'ember', name: 'Kawah Bara', elementFocus: 'api', minLevel: 4, maxLevel: 8, bgColor: '#FFEDD5', wildDexIds: [1, 19, 37, 2, 20] },
  { id: 'reef', name: 'Teluk Karang', elementFocus: 'air', minLevel: 5, maxLevel: 9, bgColor: '#E0F2FE', wildDexIds: [4, 22, 40, 5, 23] },
  { id: 'circuit', name: 'Menara Sirkuit', elementFocus: 'listrik', minLevel: 8, maxLevel: 12, bgColor: '#FEF9C3', wildDexIds: [10, 28, 46, 11, 29] },
  { id: 'canyon', name: 'Ngarai Granit', elementFocus: 'bumi', minLevel: 10, maxLevel: 14, bgColor: '#FEF3C7', wildDexIds: [13, 31, 14, 32, 38] },
  { id: 'rift', name: 'Celahan Void', elementFocus: 'void', minLevel: 13, maxLevel: 18, bgColor: '#EDE9FE', wildDexIds: [16, 34, 17, 35, 18, 36] },
];

export const GYM_LEADERS: readonly GymLeaderDef[] = [
  { id: 1, name: 'Raka', title: 'Penjaga Rimba', badge: 'Lencana Daun', element: 'daun', level: 5, reward: 150, teamDexIds: [7, 25] },
  { id: 2, name: 'Sinta', title: 'Ratu Bara', badge: 'Lencana Api', element: 'api', level: 7, reward: 220, teamDexIds: [1, 19] },
  { id: 3, name: 'Bayu', title: 'Nahkoda Arus', badge: 'Lencana Air', element: 'air', level: 9, reward: 290, teamDexIds: [4, 22, 40] },
  { id: 4, name: 'Dina', title: 'Insinyur Volt', badge: 'Lencana Petir', element: 'listrik', level: 11, reward: 360, teamDexIds: [11, 29, 46] },
  { id: 5, name: 'Tama', title: 'Benteng Batu', badge: 'Lencana Bumi', element: 'bumi', level: 13, reward: 440, teamDexIds: [14, 32, 38] },
  { id: 6, name: 'Nora', title: 'Penyair Bayang', badge: 'Lencana Void', element: 'void', level: 15, reward: 530, teamDexIds: [17, 35] },
  { id: 7, name: 'Gema', title: 'Komandan Badai', badge: 'Lencana Topan', element: 'air', level: 17, reward: 640, teamDexIds: [6, 24, 42] },
  { id: 8, name: 'Kael', title: 'Jenderal Nova', badge: 'Lencana Surya', element: 'api', level: 19, reward: 780, teamDexIds: [3, 21, 39] },
];

export const CHAMPION_LEAGUE: GymLeaderDef = {
  id: 9,
  name: 'Aria',
  title: 'Juara Liga SynthMon',
  badge: 'Mahkota Liga',
  element: 'void',
  level: 22,
  reward: 1500,
  teamDexIds: [3, 6, 9, 18],
};
