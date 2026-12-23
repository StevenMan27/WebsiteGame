export type EnemyIntentType = 'attack' | 'defend' | 'buff' | 'debuff';

export interface EnemyIntent {
  type: EnemyIntentType;
  value: number;
  label: string;
}

export interface SpireEnemyDef {
  id: string;
  name: string;
  act: 1 | 2 | 3;
  tier: 'normal' | 'elite' | 'boss';
  hp: number;
  color: string;
  intents: readonly EnemyIntent[];
}

export const SPIRE_ENEMIES: readonly SpireEnemyDef[] = [
  // Act 1 (7 normals/elites + 1 boss)
  { id: 'e01', name: 'Lendir Gua', act: 1, tier: 'normal', hp: 38, color: '#22C55E', intents: [{ type: 'attack', value: 7, label: 'Serang 7' }, { type: 'defend', value: 6, label: 'Block 6' }] },
  { id: 'e02', name: 'Kultis Abu', act: 1, tier: 'normal', hp: 42, color: '#A855F7', intents: [{ type: 'buff', value: 2, label: '+2 Strength' }, { type: 'attack', value: 6, label: 'Serang 6' }] },
  { id: 'e03', name: 'Tikus Besi', act: 1, tier: 'normal', hp: 34, color: '#94A3B8', intents: [{ type: 'attack', value: 8, label: 'Serang 8' }, { type: 'debuff', value: 2, label: 'Weak 2' }] },
  { id: 'e04', name: 'Kumbang Api', act: 1, tier: 'normal', hp: 46, color: '#F97316', intents: [{ type: 'attack', value: 9, label: 'Serang 9' }, { type: 'defend', value: 8, label: 'Block 8' }] },
  { id: 'e05', name: 'Ksatria Tulang', act: 1, tier: 'normal', hp: 50, color: '#CBD5E1', intents: [{ type: 'attack', value: 10, label: 'Serang 10' }, { type: 'defend', value: 10, label: 'Block 10' }] },
  { id: 'e06', name: 'Goblin Pencuri', act: 1, tier: 'normal', hp: 36, color: '#84CC16', intents: [{ type: 'attack', value: 11, label: 'Serang 11' }, { type: 'buff', value: 1, label: '+1 Strength' }] },
  { id: 'e07', name: 'Sentinel Kuno', act: 1, tier: 'elite', hp: 78, color: '#38BDF8', intents: [{ type: 'attack', value: 14, label: 'Serang 14' }, { type: 'defend', value: 14, label: 'Block 14' }, { type: 'debuff', value: 2, label: 'Vuln 2' }] },
  // Act 2 (7)
  { id: 'e08', name: 'Gargoyle Batu', act: 2, tier: 'normal', hp: 66, color: '#64748B', intents: [{ type: 'attack', value: 13, label: 'Serang 13' }, { type: 'defend', value: 12, label: 'Block 12' }] },
  { id: 'e09', name: 'Penyihir Badai', act: 2, tier: 'normal', hp: 62, color: '#60A5FA', intents: [{ type: 'debuff', value: 2, label: 'Vuln 2' }, { type: 'attack', value: 15, label: 'Serang 15' }] },
  { id: 'e10', name: 'Mantis Perak', act: 2, tier: 'normal', hp: 68, color: '#34D399', intents: [{ type: 'attack', value: 14, label: 'Serang 14' }, { type: 'buff', value: 2, label: '+2 Strength' }] },
  { id: 'e11', name: 'Bara Hidup', act: 2, tier: 'normal', hp: 72, color: '#EF4444', intents: [{ type: 'attack', value: 16, label: 'Serang 16' }, { type: 'attack', value: 11, label: 'Serang 11' }] },
  { id: 'e12', name: 'Penjaga Menara', act: 2, tier: 'normal', hp: 78, color: '#6366F1', intents: [{ type: 'defend', value: 16, label: 'Block 16' }, { type: 'attack', value: 14, label: 'Serang 14' }] },
  { id: 'e13', name: 'Wraith Sunyi', act: 2, tier: 'normal', hp: 64, color: '#C084FC', intents: [{ type: 'debuff', value: 2, label: 'Weak 2' }, { type: 'attack', value: 17, label: 'Serang 17' }] },
  { id: 'e14', name: 'Algojo Baja', act: 2, tier: 'elite', hp: 118, color: '#F59E0B', intents: [{ type: 'attack', value: 19, label: 'Serang 19' }, { type: 'buff', value: 3, label: '+3 Strength' }, { type: 'defend', value: 18, label: 'Block 18' }] },
  // Act 3 (6)
  { id: 'e15', name: 'Ksatria Void', act: 3, tier: 'normal', hp: 96, color: '#818CF8', intents: [{ type: 'attack', value: 19, label: 'Serang 19' }, { type: 'defend', value: 18, label: 'Block 18' }] },
  { id: 'e16', name: 'Naga Muda', act: 3, tier: 'normal', hp: 108, color: '#DC2626', intents: [{ type: 'attack', value: 22, label: 'Serang 22' }, { type: 'buff', value: 2, label: '+2 Strength' }] },
  { id: 'e17', name: 'Arbiter Bintang', act: 3, tier: 'normal', hp: 92, color: '#22D3EE', intents: [{ type: 'debuff', value: 2, label: 'Vuln 2' }, { type: 'attack', value: 21, label: 'Serang 21' }] },
  { id: 'e18', name: 'Golem Aegis', act: 3, tier: 'normal', hp: 118, color: '#475569', intents: [{ type: 'defend', value: 24, label: 'Block 24' }, { type: 'attack', value: 20, label: 'Serang 20' }] },
  { id: 'e19', name: 'Pengintai Abyss', act: 3, tier: 'normal', hp: 94, color: '#EC4899', intents: [{ type: 'attack', value: 24, label: 'Serang 24' }, { type: 'debuff', value: 2, label: 'Weak 2' }] },
  { id: 'e20', name: 'Archmage Gelap', act: 3, tier: 'elite', hp: 158, color: '#A855F7', intents: [{ type: 'debuff', value: 3, label: 'Vuln 3' }, { type: 'attack', value: 25, label: 'Serang 25' }, { type: 'buff', value: 3, label: '+3 Strength' }] },
];

export const ACT_BOSSES: readonly SpireEnemyDef[] = [
  { id: 'boss1', name: 'Penjaga Gerbang Besi', act: 1, tier: 'boss', hp: 135, color: '#F59E0B', intents: [{ type: 'attack', value: 14, label: 'Serang 14' }, { type: 'defend', value: 18, label: 'Block 18' }, { type: 'buff', value: 2, label: '+2 Strength' }] },
  { id: 'boss2', name: 'Raja Otomata', act: 2, tier: 'boss', hp: 215, color: '#38BDF8', intents: [{ type: 'attack', value: 20, label: 'Serang 20' }, { type: 'debuff', value: 2, label: 'Vuln 2' }, { type: 'defend', value: 24, label: 'Block 24' }] },
  { id: 'boss3', name: 'Jantung Menara', act: 3, tier: 'boss', hp: 310, color: '#FDE047', intents: [{ type: 'attack', value: 26, label: 'Serang 26' }, { type: 'buff', value: 3, label: '+3 Strength' }, { type: 'attack', value: 30, label: 'Serang 30' }] },
];

const FALLBACK_BOSS: SpireEnemyDef = {
  id: 'boss1', name: 'Penjaga Gerbang Besi', act: 1, tier: 'boss', hp: 135, color: '#F59E0B',
  intents: [{ type: 'attack', value: 14, label: 'Serang 14' }, { type: 'defend', value: 18, label: 'Block 18' }, { type: 'buff', value: 2, label: '+2 Strength' }],
};

const FALLBACK_ENEMY: SpireEnemyDef = {
  id: 'e01', name: 'Lendir Gua', act: 1, tier: 'normal', hp: 38, color: '#22C55E',
  intents: [{ type: 'attack', value: 7, label: 'Serang 7' }, { type: 'defend', value: 6, label: 'Block 6' }],
};

export function pickSpireEnemy(act: 1 | 2 | 3, tier: 'normal' | 'elite' | 'boss'): SpireEnemyDef {
  if (tier === 'boss') {
    return ACT_BOSSES.find((b) => b.act === act) ?? FALLBACK_BOSS;
  }
  const pool = SPIRE_ENEMIES.filter((e) => e.act === act && e.tier === tier);
  const picked = pool[Math.floor(Math.random() * pool.length)];
  return picked ?? FALLBACK_ENEMY;
}
