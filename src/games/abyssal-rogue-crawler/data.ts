export type HeroClassId = 'knight' | 'hunter' | 'mage';
export type LootSlot = 'weapon' | 'armor' | 'relic';

export interface HeroClassDef {
  id: HeroClassId; name: string; color: string;
  baseHp: number; baseAtk: number; baseDef: number; baseCrit: number; baseVision: number;
  desc: string;
}
export interface EnemyDef {
  id: string; name: string; minFloor: number; maxFloor: number;
  hp: number; atk: number; def: number; xp: number; gold: number; shards: number;
  color: string; glyph: string; boss?: boolean; bossFloor?: number;
}
export interface LootDef {
  id: string; name: string; slot: LootSlot; tier: number;
  hpBonus: number; atkBonus: number; defBonus: number; critBonus: number;
  cost: number;
}
export interface SkillDef {
  id: string; classId: HeroClassId; name: string;
  cooldown: number; mult: number; healPct?: number; shieldDef?: number; range: number;
  desc: string;
}
export interface MetaUpgradeDef {
  id: 'hp' | 'atk' | 'def' | 'potions' | 'gold';
  name: string; baseCost: number; growth: number; maxLevel: number; desc: string;
}

export const HERO_CLASSES: readonly HeroClassDef[] = [
  { id: 'knight', name: 'Ksatria', color: '#38BDF8', baseHp: 130, baseAtk: 15, baseDef: 6, baseCrit: 0.1, baseVision: 5, desc: 'HP dan pertahanan tertinggi dengan serangan perisai.' },
  { id: 'hunter', name: 'Pemburu', color: '#4ADE80', baseHp: 98, baseAtk: 19, baseDef: 3, baseCrit: 0.24, baseVision: 6, desc: 'Jarak pandang luas dan peluang crit mematikan.' },
  { id: 'mage', name: 'Penyihir', color: '#C084FC', baseHp: 88, baseAtk: 22, baseDef: 2, baseCrit: 0.16, baseVision: 5, desc: 'Daya ledak sihir jarak jauh dan pemulihan aktif.' },
];

type RawEnemy = readonly [id: string, name: string, minF: number, maxF: number, hp: number, atk: number, def: number, xp: number, gold: number, shards: number, color: string, glyph: string];

const RAW_ENEMIES: readonly RawEnemy[] = [
  ['e01', 'Tikus Abyss', 1, 8, 22, 6, 1, 10, 6, 1, '#94A3B8', 'r'],
  ['e02', 'Lendir Asam', 1, 10, 28, 7, 2, 12, 8, 1, '#22C55E', 's'],
  ['e03', 'Kelelawar Gua', 2, 12, 24, 9, 1, 14, 9, 1, '#A78BFA', 'b'],
  ['e04', 'Kerangka Tua', 3, 14, 34, 10, 3, 18, 11, 2, '#E2E8F0', 'k'],
  ['e05', 'Goblin Pengintai', 4, 15, 36, 11, 2, 20, 14, 2, '#84CC16', 'g'],
  ['e06', 'Jamur Beracun', 8, 20, 48, 12, 4, 26, 16, 2, '#F472B6', 'j'],
  ['e07', 'Serigala Bayangan', 10, 22, 54, 15, 3, 32, 20, 3, '#64748B', 'w'],
  ['e08', 'Penjaga Batu', 11, 24, 72, 14, 7, 36, 22, 3, '#9CA3AF', 'G'],
  ['e09', 'Penyihir Kultus', 12, 25, 46, 18, 3, 38, 25, 3, '#C084FC', 'c'],
  ['e10', 'Laba-laba Besi', 14, 28, 60, 17, 5, 42, 26, 3, '#F97316', 'l'],
  ['e11', 'Hantu Lorong', 18, 32, 68, 21, 5, 52, 32, 4, '#67E8F9', 'h'],
  ['e12', 'Ksatria Runtuh', 20, 35, 92, 22, 9, 60, 38, 4, '#60A5FA', 'K'],
  ['e13', 'Imp Bara', 21, 36, 74, 25, 4, 62, 36, 4, '#FB923C', 'i'],
  ['e14', 'Mimik Emas', 22, 38, 98, 24, 7, 74, 65, 6, '#FACC15', 'm'],
  ['e15', 'Gargoyle Abu', 24, 40, 110, 26, 10, 78, 44, 5, '#78716C', 'A'],
  ['e16', 'Pendeta Gelap', 28, 44, 96, 31, 6, 92, 52, 5, '#A855F7', 'P'],
  ['e17', 'Raksasa Es', 30, 46, 145, 32, 11, 108, 62, 6, '#38BDF8', 'E'],
  ['e18', 'Kalajengking Void', 31, 47, 128, 35, 9, 114, 66, 6, '#F43F5E', 'v'],
  ['e19', 'Golem Obsidian', 33, 50, 168, 34, 14, 128, 74, 7, '#475569', 'O'],
  ['e20', 'Ksatria Darah', 35, 50, 154, 39, 12, 138, 82, 7, '#DC2626', 'D'],
  ['e21', 'Hound Neraka', 38, 60, 165, 42, 10, 152, 90, 8, '#EA580C', 'H'],
  ['e22', 'Roh Bintang Mati', 40, 65, 178, 45, 13, 168, 98, 9, '#22D3EE', 'R'],
  ['e23', 'Wyrm Muda', 42, 70, 210, 46, 15, 190, 112, 10, '#EF4444', 'W'],
  ['e24', 'Arbiter Abyss', 44, 80, 224, 50, 16, 210, 126, 11, '#818CF8', 'X'],
  ['e25', 'Vanguard Kekosongan', 46, 99, 250, 54, 18, 240, 145, 13, '#FDE047', 'V'],
];

export const ENEMIES: readonly EnemyDef[] = RAW_ENEMIES.map(
  ([id, name, minFloor, maxFloor, hp, atk, def, xp, gold, shards, color, glyph]) => ({
    id, name, minFloor, maxFloor, hp, atk, def, xp, gold, shards, color, glyph,
  }),
);

export const BOSSES: readonly EnemyDef[] = [
  { id: 'b10', name: 'Raja Tikus Besi', minFloor: 10, maxFloor: 10, hp: 220, atk: 19, def: 6, xp: 140, gold: 140, shards: 18, color: '#F59E0B', glyph: 'B', boss: true, bossFloor: 10 },
  { id: 'b20', name: 'Sentinel Golem', minFloor: 20, maxFloor: 20, hp: 460, atk: 29, def: 11, xp: 290, gold: 260, shards: 32, color: '#38BDF8', glyph: 'B', boss: true, bossFloor: 20 },
  { id: 'b30', name: 'Lich Perpustakaan', minFloor: 30, maxFloor: 30, hp: 760, atk: 40, def: 13, xp: 480, gold: 420, shards: 50, color: '#C084FC', glyph: 'B', boss: true, bossFloor: 30 },
  { id: 'b40', name: 'Naga Bara Purba', minFloor: 40, maxFloor: 40, hp: 1180, atk: 54, def: 17, xp: 760, gold: 650, shards: 75, color: '#EF4444', glyph: 'B', boss: true, bossFloor: 40 },
  { id: 'b50', name: 'Penguasa Abyssal', minFloor: 50, maxFloor: 50, hp: 1750, atk: 68, def: 21, xp: 1200, gold: 1000, shards: 120, color: '#FDE047', glyph: 'B', boss: true, bossFloor: 50 },
];

type RawLoot = readonly [id: string, name: string, slot: LootSlot, tier: number, hp: number, atk: number, def: number, crit: number, cost: number];

const RAW_LOOT: readonly RawLoot[] = [
  ['l01', 'Belati Karat', 'weapon', 1, 0, 3, 0, 0.02, 25], ['l02', 'Pedang Besi', 'weapon', 1, 0, 5, 0, 0.02, 42],
  ['l03', 'Busur Kayu', 'weapon', 1, 0, 4, 0, 0.05, 45], ['l04', 'Tongkat Oak', 'weapon', 1, 5, 5, 0, 0.03, 48],
  ['l05', 'Jaket Kulit', 'armor', 1, 16, 0, 2, 0, 30], ['l06', 'Zirah Rantai', 'armor', 1, 24, 0, 3, 0, 52],
  ['l07', 'Jubah Abu', 'armor', 1, 18, 2, 2, 0.02, 48], ['l08', 'Cincin Tembaga', 'relic', 1, 10, 2, 1, 0.01, 36],
  ['l09', 'Batu Darah', 'relic', 1, 20, 0, 2, 0, 40], ['l10', 'Pedang Perak', 'weapon', 2, 0, 9, 0, 0.04, 85],
  ['l11', 'Kapak Perang', 'weapon', 2, 6, 11, 0, 0.02, 95], ['l12', 'Busur Komposit', 'weapon', 2, 0, 9, 0, 0.08, 98],
  ['l13', 'Tongkat Safir', 'weapon', 2, 10, 10, 1, 0.04, 102], ['l14', 'Zirah Baja', 'armor', 2, 42, 0, 6, 0, 92],
  ['l15', 'Mantel Pemburu', 'armor', 2, 32, 3, 4, 0.04, 96], ['l16', 'Jubah Rune', 'armor', 2, 30, 5, 4, 0.03, 100],
  ['l17', 'Kalung Fajar', 'relic', 2, 22, 4, 2, 0.02, 88], ['l18', 'Taring Serigala', 'relic', 2, 8, 6, 1, 0.05, 92],
  ['l19', 'Katana Obsidian', 'weapon', 3, 0, 16, 0, 0.07, 170], ['l20', 'Gada Titan', 'weapon', 3, 14, 18, 2, 0.02, 185],
  ['l21', 'Busur Badai', 'weapon', 3, 6, 15, 0, 0.1, 180], ['l22', 'Tongkat Ametis', 'weapon', 3, 18, 17, 1, 0.06, 188],
  ['l23', 'Zirah Mithril', 'armor', 3, 76, 0, 10, 0, 178], ['l24', 'Kulit Naga Muda', 'armor', 3, 62, 5, 8, 0.04, 182],
  ['l25', 'Jubah Astral', 'armor', 3, 56, 8, 7, 0.05, 190], ['l26', 'Cincin Kristal', 'relic', 3, 35, 7, 3, 0.04, 165],
  ['l27', 'Sigil Penjaga', 'relic', 3, 45, 3, 6, 0.01, 172], ['l28', 'Pedang Surya', 'weapon', 4, 12, 25, 2, 0.08, 300],
  ['l29', 'Sabit Void', 'weapon', 4, 0, 29, 0, 0.1, 320], ['l30', 'Tombak Petir', 'weapon', 4, 18, 26, 3, 0.06, 315],
  ['l31', 'Tongkat Bintang', 'weapon', 4, 24, 28, 2, 0.07, 330], ['l32', 'Zirah Naga Bara', 'armor', 4, 124, 4, 15, 0.02, 310],
  ['l33', 'Mantel Bayangan', 'armor', 4, 96, 9, 11, 0.08, 315], ['l34', 'Jubah Kosmos', 'armor', 4, 92, 13, 10, 0.07, 325],
  ['l35', 'Mahkota Abu', 'relic', 4, 58, 11, 6, 0.05, 290], ['l36', 'Jantung Golem', 'relic', 4, 88, 6, 10, 0.01, 295],
  ['l37', 'Blade Abyssal', 'weapon', 5, 20, 38, 3, 0.12, 480], ['l38', 'Tongkat Singularity', 'weapon', 5, 34, 40, 4, 0.1, 510],
  ['l39', 'Zirah Aegis', 'armor', 5, 190, 8, 22, 0.04, 490], ['l40', 'Jubah Abadi', 'armor', 5, 155, 18, 16, 0.09, 510],
  ['l41', 'Relik Phoenix', 'relic', 5, 120, 14, 10, 0.06, 460], ['l42', 'Inti Abyss', 'relic', 5, 95, 20, 9, 0.1, 495],
];

export const LOOT_ITEMS: readonly LootDef[] = RAW_LOOT.map(
  ([id, name, slot, tier, hpBonus, atkBonus, defBonus, critBonus, cost]) => ({
    id, name, slot, tier, hpBonus, atkBonus, defBonus, critBonus, cost,
  }),
);

export const SKILLS: readonly SkillDef[] = [
  // Ksatria (6)
  { id: 'sk_k1', classId: 'knight', name: 'Tebas Baja', cooldown: 3, mult: 1.75, range: 1, desc: 'Hantaman 1.75× ATK.' },
  { id: 'sk_k2', classId: 'knight', name: 'Perisai Suci', cooldown: 5, mult: 0, shieldDef: 12, healPct: 0.18, range: 0, desc: 'Pulih 18% HP & +12 Guard.' },
  { id: 'sk_k3', classId: 'knight', name: 'Hantam Tanah', cooldown: 6, mult: 1.45, range: 2, desc: 'Serang musuh radius 2.' },
  { id: 'sk_k4', classId: 'knight', name: 'Sumpah Besi', cooldown: 7, mult: 0, shieldDef: 24, range: 0, desc: 'Tahan serangan berikutnya.' },
  { id: 'sk_k5', classId: 'knight', name: 'Serbuan Valiant', cooldown: 5, mult: 2.1, range: 1, desc: 'Serangan berat 2.1× ATK.' },
  { id: 'sk_k6', classId: 'knight', name: 'Benteng Abadi', cooldown: 8, mult: 0, healPct: 0.35, range: 0, desc: 'Pulih 35% HP.' },
  // Pemburu (6)
  { id: 'sk_h1', classId: 'hunter', name: 'Panah Tajam', cooldown: 3, mult: 1.65, range: 4, desc: 'Tembak jarak 4 (1.65× ATK).' },
  { id: 'sk_h2', classId: 'hunter', name: 'Tusukan Kilat', cooldown: 4, mult: 2.0, range: 1, desc: 'Crit tinggi 2× ATK.' },
  { id: 'sk_h3', classId: 'hunter', name: 'Langkah Kabut', cooldown: 5, mult: 0, healPct: 0.2, shieldDef: 8, range: 0, desc: 'Pulih 20% HP & menghindar.' },
  { id: 'sk_h4', classId: 'hunter', name: 'Hujan Anak Panah', cooldown: 6, mult: 1.5, range: 3, desc: 'Serang semua musuh radius 3.' },
  { id: 'sk_h5', classId: 'hunter', name: 'Bidik Jantung', cooldown: 6, mult: 2.5, range: 4, desc: 'Tembakan presisi 2.5× ATK.' },
  { id: 'sk_h6', classId: 'hunter', name: 'Naluri Rimba', cooldown: 7, mult: 0, healPct: 0.32, range: 0, desc: 'Pulih 32% HP.' },
  // Penyihir (6)
  { id: 'sk_m1', classId: 'mage', name: 'Bola Api', cooldown: 3, mult: 1.85, range: 4, desc: 'Ledakan api jarak 4.' },
  { id: 'sk_m2', classId: 'mage', name: 'Cahaya Pemulih', cooldown: 5, mult: 0, healPct: 0.28, range: 0, desc: 'Pulih 28% HP.' },
  { id: 'sk_m3', classId: 'mage', name: 'Badai Petir', cooldown: 6, mult: 1.65, range: 4, desc: 'Sambar semua musuh terlihat.' },
  { id: 'sk_m4', classId: 'mage', name: 'Aegis Mana', cooldown: 6, mult: 0, shieldDef: 18, range: 0, desc: 'Perisai sihir +18 Guard.' },
  { id: 'sk_m5', classId: 'mage', name: 'Sinar Void', cooldown: 7, mult: 2.6, range: 5, desc: 'Sinar destruktif 2.6× ATK.' },
  { id: 'sk_m6', classId: 'mage', name: 'Matahari Mini', cooldown: 8, mult: 2.2, range: 3, desc: 'AoE masif radius 3.' },
];

export const META_UPGRADES: readonly MetaUpgradeDef[] = [
  { id: 'hp', name: 'Vitalitas Jiwa', baseCost: 12, growth: 1.5, maxLevel: 12, desc: '+15 Max HP per level' },
  { id: 'atk', name: 'Tempaan Abyss', baseCost: 15, growth: 1.55, maxLevel: 12, desc: '+3 ATK per level' },
  { id: 'def', name: 'Perisai Kuno', baseCost: 15, growth: 1.55, maxLevel: 10, desc: '+2 DEF per level' },
  { id: 'potions', name: 'Sabuk Ramuan', baseCost: 20, growth: 1.7, maxLevel: 5, desc: '+1 Potion awal per level' },
  { id: 'gold', name: 'Berkah Emas', baseCost: 14, growth: 1.5, maxLevel: 8, desc: '+20% Emas dari musuh' },
];
