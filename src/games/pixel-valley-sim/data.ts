export type SeasonId = 'spring' | 'summer' | 'fall' | 'winter';

export interface SeasonDef { id: SeasonId; name: string; sky: string; grass: string; }
export interface SeedDef {
  id: string; name: string; season: SeasonId; days: number;
  seedCost: number; sellPrice: number; color: string;
}
export interface LivestockDef { id: string; name: string; cost: number; product: string; dailyValue: number; }
export interface FishDef { id: string; name: string; season: SeasonId; difficulty: number; sellPrice: number; color: string; }
export interface NpcQuestDef { id: string; npc: string; title: string; targetItem: string; qty: number; reward: number; }

export const SEASONS: readonly SeasonDef[] = [
  { id: 'spring', name: 'Semi', sky: '#BAE6FD', grass: '#4ADE80' },
  { id: 'summer', name: 'Panas', sky: '#FEF08A', grass: '#22C55E' },
  { id: 'fall', name: 'Gugur', sky: '#FED7AA', grass: '#CA8A04' },
  { id: 'winter', name: 'Dingin', sky: '#DBEAFE', grass: '#CBD5E1' },
];

export const TOOL_TIERS: readonly { name: string; energyCost: number; upgradeCost: number }[] = [
  { name: 'Dasar', energyCost: 4, upgradeCost: 0 },
  { name: 'Tembaga', energyCost: 3, upgradeCost: 220 },
  { name: 'Besi', energyCost: 2, upgradeCost: 520 },
  { name: 'Emas', energyCost: 2, upgradeCost: 980 },
  { name: 'Iridium', energyCost: 1, upgradeCost: 1700 },
];

export const SEEDS: readonly SeedDef[] = [
  // Spring (6)
  { id: 's01', name: 'Lobak', season: 'spring', days: 3, seedCost: 15, sellPrice: 36, color: '#F8FAFC' },
  { id: 's02', name: 'Stroberi', season: 'spring', days: 5, seedCost: 30, sellPrice: 78, color: '#EF4444' },
  { id: 's03', name: 'Kentang', season: 'spring', days: 4, seedCost: 22, sellPrice: 54, color: '#D97706' },
  { id: 's04', name: 'Bayam', season: 'spring', days: 3, seedCost: 18, sellPrice: 44, color: '#16A34A' },
  { id: 's05', name: 'Tulip', season: 'spring', days: 4, seedCost: 25, sellPrice: 64, color: '#EC4899' },
  { id: 's06', name: 'Kembang Kol', season: 'spring', days: 6, seedCost: 40, sellPrice: 108, color: '#E2E8F0' },
  // Summer (6)
  { id: 's07', name: 'Tomat', season: 'summer', days: 4, seedCost: 28, sellPrice: 70, color: '#DC2626' },
  { id: 's08', name: 'Jagung', season: 'summer', days: 5, seedCost: 35, sellPrice: 92, color: '#FACC15' },
  { id: 's09', name: 'Melon', season: 'summer', days: 6, seedCost: 48, sellPrice: 132, color: '#4ADE80' },
  { id: 's10', name: 'Cabai', season: 'summer', days: 3, seedCost: 20, sellPrice: 50, color: '#EA580C' },
  { id: 's11', name: 'Bunga Matahari', season: 'summer', days: 5, seedCost: 32, sellPrice: 84, color: '#FBBF24' },
  { id: 's12', name: 'Bluberi', season: 'summer', days: 6, seedCost: 45, sellPrice: 126, color: '#2563EB' },
  // Fall (6)
  { id: 's13', name: 'Labu', season: 'fall', days: 6, seedCost: 50, sellPrice: 145, color: '#F97316' },
  { id: 's14', name: 'Ubi', season: 'fall', days: 4, seedCost: 26, sellPrice: 68, color: '#9333EA' },
  { id: 's15', name: 'Terung', season: 'fall', days: 4, seedCost: 24, sellPrice: 62, color: '#7C3AED' },
  { id: 's16', name: 'Cranberry', season: 'fall', days: 5, seedCost: 38, sellPrice: 102, color: '#BE123C' },
  { id: 's17', name: 'Gandum', season: 'fall', days: 3, seedCost: 16, sellPrice: 40, color: '#EAB308' },
  { id: 's18', name: 'Krisan', season: 'fall', days: 5, seedCost: 34, sellPrice: 90, color: '#F59E0B' },
  // Winter (6)
  { id: 's19', name: 'Crystal Root', season: 'winter', days: 4, seedCost: 32, sellPrice: 86, color: '#38BDF8' },
  { id: 's20', name: 'Kubis Beku', season: 'winter', days: 5, seedCost: 36, sellPrice: 98, color: '#67E8F9' },
  { id: 's21', name: 'Beri Salju', season: 'winter', days: 4, seedCost: 30, sellPrice: 82, color: '#93C5FD' },
  { id: 's22', name: 'Bunga Es', season: 'winter', days: 5, seedCost: 42, sellPrice: 118, color: '#E0F2FE' },
  { id: 's23', name: 'Akar Frost', season: 'winter', days: 6, seedCost: 54, sellPrice: 158, color: '#06B6D4' },
  { id: 's24', name: 'Melon Bintang', season: 'winter', days: 7, seedCost: 70, sellPrice: 215, color: '#818CF8' },
];

export const LIVESTOCK: readonly LivestockDef[] = [
  { id: 'chicken', name: 'Ayam Kampung', cost: 160, product: 'Telur', dailyValue: 26 },
  { id: 'duck', name: 'Bebek Sungai', cost: 280, product: 'Telur Bebek', dailyValue: 44 },
  { id: 'cow', name: 'Sapi Perah', cost: 520, product: 'Susu Segar', dailyValue: 82 },
  { id: 'goat', name: 'Kambing Salju', cost: 780, product: 'Keju Desa', dailyValue: 125 },
];

export const FISH_LIST: readonly FishDef[] = [
  { id: 'f01', name: 'Mujair', season: 'spring', difficulty: 1, sellPrice: 32, color: '#64748B' },
  { id: 'f02', name: 'Gurame', season: 'spring', difficulty: 2, sellPrice: 48, color: '#22C55E' },
  { id: 'f03', name: 'Koi Mas', season: 'spring', difficulty: 3, sellPrice: 82, color: '#F97316' },
  { id: 'f04', name: 'Lele Sungai', season: 'spring', difficulty: 2, sellPrice: 54, color: '#475569' },
  { id: 'f05', name: 'Nila Emas', season: 'summer', difficulty: 1, sellPrice: 36, color: '#FACC15' },
  { id: 'f06', name: 'Tuna Mini', season: 'summer', difficulty: 3, sellPrice: 90, color: '#2563EB' },
  { id: 'f07', name: 'Pari Senja', season: 'summer', difficulty: 4, sellPrice: 125, color: '#6366F1' },
  { id: 'f08', name: 'Trout Panas', season: 'summer', difficulty: 2, sellPrice: 58, color: '#FB923C' },
  { id: 'f09', name: 'Salmon Gugur', season: 'fall', difficulty: 2, sellPrice: 64, color: '#F43F5E' },
  { id: 'f10', name: 'Carp Merah', season: 'fall', difficulty: 2, sellPrice: 52, color: '#DC2626' },
  { id: 'f11', name: 'Pike Besi', season: 'fall', difficulty: 4, sellPrice: 132, color: '#0EA5E9' },
  { id: 'f12', name: 'Belut Emas', season: 'fall', difficulty: 3, sellPrice: 94, color: '#EAB308' },
  { id: 'f13', name: 'Perch Es', season: 'winter', difficulty: 2, sellPrice: 60, color: '#38BDF8' },
  { id: 'f14', name: 'Cod Salju', season: 'winter', difficulty: 3, sellPrice: 96, color: '#93C5FD' },
  { id: 'f15', name: 'Hiu Kristal', season: 'winter', difficulty: 5, sellPrice: 185, color: '#22D3EE' },
  { id: 'f16', name: 'Sturgeon Biru', season: 'winter', difficulty: 4, sellPrice: 150, color: '#818CF8' },
];

// 40 museum items = 24 harvested crops + 16 caught fish
export const MUSEUM_TOTAL = SEEDS.length + FISH_LIST.length;

const NPCS: readonly string[] = ['Pak Budi', 'Bu Sari', 'Raka', 'Maya', 'Darma', 'Laras'];
export const NPC_QUESTS: readonly NpcQuestDef[] = NPCS.flatMap((npc, ni) =>
  [0, 1, 2].map((qi) => {
    const seed = SEEDS[(ni * 3 + qi) % SEEDS.length] ?? SEEDS[0];
    if (!seed) return { id: `q_${ni}_${qi}`, npc, title: 'Panen', targetItem: '', qty: 2, reward: 60 };
    return {
      id: `q_${ni}_${qi}`,
      npc,
      title: `Panen ${seed.name}`,
      targetItem: seed.id,
      qty: 2 + qi * 2,
      reward: seed.sellPrice * (2 + qi) + 60,
    };
  }),
);
