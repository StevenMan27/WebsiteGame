export interface TdEnemyDef {
  id: string;
  name: string;
  hp: number;
  speed: number; // tiles per sec
  armor: number;
  reward: number;
  lifeCost: number;
  radius: number;
  color: string;
  boss?: boolean;
}

export const TD_ENEMIES: readonly [TdEnemyDef, ...TdEnemyDef[]] = [
  { id: 'scout', name: 'Pengintai', hp: 36, speed: 1.9, armor: 0, reward: 6, lifeCost: 1, radius: 0.24, color: '#F87171' },
  { id: 'grunt', name: 'Prajurit', hp: 62, speed: 1.4, armor: 2, reward: 8, lifeCost: 1, radius: 0.28, color: '#EF4444' },
  { id: 'sprinter', name: 'Pelari Kilat', hp: 46, speed: 2.55, armor: 0, reward: 9, lifeCost: 1, radius: 0.23, color: '#FB923C' },
  { id: 'shield', name: 'Perisai Besi', hp: 120, speed: 1.05, armor: 8, reward: 12, lifeCost: 1, radius: 0.32, color: '#94A3B8' },
  { id: 'swarm', name: 'Kawanan', hp: 28, speed: 2.15, armor: 0, reward: 5, lifeCost: 1, radius: 0.2, color: '#FACC15' },
  { id: 'sapper', name: 'Penerobos', hp: 96, speed: 1.65, armor: 4, reward: 13, lifeCost: 2, radius: 0.29, color: '#EC4899' },
  { id: 'brute', name: 'Brute', hp: 210, speed: 0.95, armor: 10, reward: 18, lifeCost: 2, radius: 0.35, color: '#DC2626' },
  { id: 'wraith', name: 'Roh Abu', hp: 145, speed: 2.1, armor: 6, reward: 17, lifeCost: 2, radius: 0.27, color: '#C084FC' },
  { id: 'tank', name: 'Baja Berat', hp: 320, speed: 0.8, armor: 18, reward: 24, lifeCost: 3, radius: 0.37, color: '#475569' },
  { id: 'charger', name: 'Penyerbu', hp: 185, speed: 2.35, armor: 8, reward: 22, lifeCost: 2, radius: 0.28, color: '#F97316' },
  { id: 'knight', name: 'Ksatria Gelap', hp: 290, speed: 1.35, armor: 15, reward: 28, lifeCost: 3, radius: 0.34, color: '#6366F1' },
  { id: 'herald', name: 'Bentara Void', hp: 360, speed: 1.55, armor: 16, reward: 32, lifeCost: 3, radius: 0.33, color: '#22D3EE' },
];

export const TD_BOSSES: readonly [TdEnemyDef, ...TdEnemyDef[]] = [
  { id: 'b10', name: 'Golem Batu', hp: 980, speed: 0.72, armor: 12, reward: 120, lifeCost: 6, radius: 0.44, color: '#F59E0B', boss: true },
  { id: 'b20', name: 'Tank Besi Mk.II', hp: 2100, speed: 0.68, armor: 18, reward: 180, lifeCost: 8, radius: 0.46, color: '#38BDF8', boss: true },
  { id: 'b30', name: 'Raja Bayangan', hp: 3800, speed: 0.78, armor: 22, reward: 260, lifeCost: 10, radius: 0.46, color: '#A855F7', boss: true },
  { id: 'b40', name: 'Naga Baja', hp: 6600, speed: 0.74, armor: 26, reward: 350, lifeCost: 12, radius: 0.48, color: '#EF4444', boss: true },
  { id: 'b50', name: 'Titan Bastion', hp: 11200, speed: 0.65, armor: 30, reward: 500, lifeCost: 16, radius: 0.5, color: '#FDE047', boss: true },
];

export interface WaveSpawnItem {
  def: TdEnemyDef;
  hpMult: number;
  delay: number;
}

export function buildWaveQueue(wave: number, difficulty: 'normal' | 'veteran'): WaveSpawnItem[] {
  const diffMult = difficulty === 'veteran' ? 1.32 : 1;
  const hpMult = (1 + (wave - 1) * 0.14 + Math.pow(Math.max(0, wave - 25), 1.3) * 0.04) * diffMult;
  const count = Math.min(34, 6 + Math.floor(wave * 0.75));
  const queue: WaveSpawnItem[] = [];
  const maxTier = Math.min(TD_ENEMIES.length - 1, Math.floor(wave / 3) + 1);

  for (let i = 0; i < count; i += 1) {
    const idx = Math.floor((i * 7 + wave * 3) % (maxTier + 1));
    const def = TD_ENEMIES[idx] ?? TD_ENEMIES[0];
    queue.push({ def, hpMult, delay: Math.max(0.28, 0.9 - wave * 0.01) });
  }

  if (wave % 10 === 0) {
    const bossIdx = Math.min(TD_BOSSES.length - 1, Math.floor(wave / 10) - 1);
    const bossDef = TD_BOSSES[bossIdx] ?? TD_BOSSES[0];
    const endlessBossScale = wave > 50 ? 1 + (wave - 50) * 0.12 : 1;
    queue.push({ def: bossDef, hpMult: diffMult * endlessBossScale, delay: 1.2 });
  }
  return queue;
}
