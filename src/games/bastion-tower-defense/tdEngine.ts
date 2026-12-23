import { clampFinite, isRecord } from '../../engine/security';
import { TD_COLS, TD_MAPS, TD_ROWS, getTdMap, type TdMapDef } from './maps';
import { getTowerDef, type TargetPriority, type TowerTypeId } from './towers';
import type { WaveSpawnItem } from './enemies';

export const SAVE_SCHEMA_VERSION = 1;
export const MAX_PARTICLES = 150;

export interface PlacedTower { id: number; type: TowerTypeId; x: number; y: number; tier: 0 | 1 | 2; priority: TargetPriority; cooldown: number; }

export interface ActiveEnemy {
  id: number; name: string; x: number; y: number; wpIdx: number; progress: number;
  hp: number; maxHp: number; speed: number; armor: number; reward: number; lifeCost: number;
  radius: number; color: string; boss: boolean; slowUntil: number; slowFactor: number; flashUntil: number;
}

export interface BeamFx { x1: number; y1: number; x2: number; y2: number; color: string; ttl: number; zigzag?: boolean; }
export interface ParticleFx { x: number; y: number; vx: number; vy: number; color: string; ttl: number; maxTtl: number; }

export interface TdSaveState {
  mapId: string; difficulty: 'normal' | 'veteran'; wave: number; gold: number; lives: number; kills: number;
  towers: { type: TowerTypeId; x: number; y: number; tier: 0 | 1 | 2; priority: TargetPriority }[];
}

export interface TdSimState {
  save: TdSaveState; enemies: ActiveEnemy[]; spawnQueue: WaveSpawnItem[]; spawnTimer: number;
  towers: PlacedTower[]; beams: BeamFx[]; particles: ParticleFx[]; waveActive: boolean;
  overclockUntil: number; meteorCd: number; overclockCd: number; simTime: number;
  nextEntityId: number; gameOver: boolean; victoryNotified: boolean;
}

export function createInitialTdSave(mapId = 'serpent', difficulty: 'normal' | 'veteran' = 'normal'): TdSaveState {
  return { mapId, difficulty, wave: 1, gold: difficulty === 'veteran' ? 160 : 200, lives: difficulty === 'veteran' ? 18 : 25, kills: 0, towers: [] };
}

export function createSimFromSave(save: TdSaveState): TdSimState {
  const towers: PlacedTower[] = save.towers.map((t, idx) => ({ id: idx + 1, type: t.type, x: t.x, y: t.y, tier: t.tier, priority: t.priority, cooldown: 0 }));
  return {
    save, enemies: [], spawnQueue: [], spawnTimer: 0, towers, beams: [], particles: [],
    waveActive: false, overclockUntil: 0, meteorCd: 0, overclockCd: 0, simTime: 0,
    nextEntityId: towers.length + 100, gameOver: save.lives <= 0, victoryNotified: save.wave > 50,
  };
}

export function toSaveSnapshot(sim: TdSimState): TdSaveState {
  return {
    ...sim.save,
    towers: sim.towers.map((t) => ({ type: t.type, x: t.x, y: t.y, tier: t.tier, priority: t.priority })),
  };
}

function addBurst(particles: ParticleFx[], x: number, y: number, color: string, count: number): void {
  for (let i = 0; i < count; i += 1) {
    if (particles.length >= MAX_PARTICLES) particles.shift();
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const spd = 0.8 + Math.random() * 1.8;
    particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, color, ttl: 0.32, maxTtl: 0.32 });
  }
}

function pickTarget(tower: PlacedTower, range: number, enemies: readonly ActiveEnemy[]): ActiveEnemy | null {
  const r2 = range * range;
  let best: ActiveEnemy | null = null;
  let bestDist2 = Infinity;
  for (const e of enemies) {
    if (e.hp <= 0) continue;
    const dx = e.x - tower.x;
    const dy = e.y - tower.y;
    const d2 = dx * dx + dy * dy;
    if (d2 > r2) continue;
    if (!best) { best = e; bestDist2 = d2; continue; }
    if (tower.priority === 'first' && e.progress > best.progress) { best = e; bestDist2 = d2; }
    else if (tower.priority === 'strong' && e.hp > best.hp) { best = e; bestDist2 = d2; }
    else if (tower.priority === 'weak' && e.hp < best.hp) { best = e; bestDist2 = d2; }
    else if (tower.priority === 'nearest' && d2 < bestDist2) { best = e; bestDist2 = d2; }
  }
  return best;
}

const TOWER_TYPE_IDS: readonly TowerTypeId[] = ['arrow', 'cannon', 'frost', 'tesla', 'sniper', 'laser'];
const PRIORITY_IDS: readonly TargetPriority[] = ['first', 'strong', 'nearest', 'weak'];

function isTowerTypeId(value: unknown): value is TowerTypeId {
  return typeof value === 'string' && TOWER_TYPE_IDS.some((id) => id === value);
}

function isTargetPriority(value: unknown): value is TargetPriority {
  return typeof value === 'string' && PRIORITY_IDS.some((id) => id === value);
}

export function stepTdSim(
  sim: TdSimState,
  rawDt: number,
  spawnParticles = true,
): { waveCleared: boolean; goldDelta: number; lostLife: boolean } {
  if (sim.gameOver) return { waveCleared: false, goldDelta: 0, lostLife: false };
  const dt = Math.min(0.05, Math.max(0, rawDt));
  sim.simTime += dt;
  sim.meteorCd = Math.max(0, sim.meteorCd - dt);
  sim.overclockCd = Math.max(0, sim.overclockCd - dt);

  const map: TdMapDef = getTdMap(sim.save.mapId);
  let goldDelta = 0;
  let lostLife = false;

  // Spawn enemies
  if (sim.waveActive && sim.spawnQueue.length > 0) {
    sim.spawnTimer -= dt;
    if (sim.spawnTimer <= 0) {
      const item = sim.spawnQueue.shift();
      if (item) {
        const start = map.waypoints[0] ?? { x: 0, y: 0 };
        const maxHp = Math.max(10, Math.round(item.def.hp * item.hpMult));
        sim.enemies.push({
          id: sim.nextEntityId++, name: item.def.name, x: start.x, y: start.y, wpIdx: 1, progress: 0,
          hp: maxHp, maxHp, speed: item.def.speed, armor: item.def.armor, reward: item.def.reward,
          lifeCost: item.def.lifeCost, radius: item.def.radius, color: item.def.color,
          boss: Boolean(item.def.boss), slowUntil: 0, slowFactor: 1, flashUntil: 0,
        });
        sim.spawnTimer = item.delay;
      }
    }
  }

  // Move enemies
  const alive: ActiveEnemy[] = [];
  for (const e of sim.enemies) {
    if (e.hp <= 0) continue;
    const speedMult = sim.simTime < e.slowUntil ? e.slowFactor : 1;
    let rem = e.speed * speedMult * dt;
    while (rem > 0 && e.wpIdx < map.waypoints.length) {
      const wp = map.waypoints[e.wpIdx];
      if (!wp) break;
      const dx = wp.x - e.x;
      const dy = wp.y - e.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= rem) {
        e.x = wp.x; e.y = wp.y; e.progress += dist; rem -= dist; e.wpIdx += 1;
      } else {
        e.x += (dx / dist) * rem; e.y += (dy / dist) * rem; e.progress += rem; rem = 0;
      }
    }
    if (e.wpIdx >= map.waypoints.length) {
      sim.save.lives = Math.max(0, sim.save.lives - e.lifeCost);
      lostLife = true;
      if (sim.save.lives <= 0) sim.gameOver = true;
      continue;
    }
    alive.push(e);
  }
  sim.enemies = alive;

  // Towers attack
  const rateMult = sim.simTime < sim.overclockUntil ? 1.6 : 1;
  for (const t of sim.towers) {
    t.cooldown -= dt * rateMult;
    if (t.cooldown > 0) continue;
    const def = getTowerDef(t.type);
    const stat = def.tiers[t.tier];
    const target = pickTarget(t, stat.range, sim.enemies);
    if (!target) continue;
    t.cooldown = 1 / stat.fireRate;

    const dealDmg = (en: ActiveEnemy, mult = 1): void => {
      const dmg = Math.max(3, Math.round(stat.dmg * mult - en.armor * 0.45));
      en.hp -= dmg;
      en.flashUntil = sim.simTime + 0.08;
      if (stat.slowPct) { en.slowFactor = 1 - stat.slowPct; en.slowUntil = sim.simTime + 2.2; }
    };

    if (stat.splashRadius) {
      sim.beams.push({ x1: t.x, y1: t.y, x2: target.x, y2: target.y, color: def.color, ttl: 0.14 });
      if (spawnParticles) addBurst(sim.particles, target.x, target.y, '#F97316', 7);
      const r2 = stat.splashRadius * stat.splashRadius;
      for (const e of sim.enemies) {
        if ((e.x - target.x) ** 2 + (e.y - target.y) ** 2 <= r2) dealDmg(e);
      }
    } else if (stat.chainCount) {
      const hitIds = new Set<number>([target.id]);
      let curr: ActiveEnemy = target;
      sim.beams.push({ x1: t.x, y1: t.y, x2: curr.x, y2: curr.y, color: '#38BDF8', ttl: 0.16, zigzag: true });
      dealDmg(curr);
      for (let c = 1; c < stat.chainCount; c += 1) {
        const next = sim.enemies.find((e) => e.hp > 0 && !hitIds.has(e.id) && (e.x - curr.x) ** 2 + (e.y - curr.y) ** 2 <= 6.25);
        if (!next) break;
        hitIds.add(next.id);
        sim.beams.push({ x1: curr.x, y1: curr.y, x2: next.x, y2: next.y, color: '#7DD3FC', ttl: 0.16, zigzag: true });
        dealDmg(next, 0.78);
        curr = next;
      }
    } else {
      sim.beams.push({ x1: t.x, y1: t.y, x2: target.x, y2: target.y, color: def.color, ttl: t.type === 'laser' ? 0.12 : 0.1 });
      dealDmg(target);
      if (spawnParticles) addBurst(sim.particles, target.x, target.y, def.color, 3);
    }
  }

  // Reap dead enemies
  const remaining: ActiveEnemy[] = [];
  for (const e of sim.enemies) {
    if (e.hp <= 0) {
      goldDelta += e.reward;
      sim.save.gold += e.reward;
      sim.save.kills += 1;
      if (spawnParticles) addBurst(sim.particles, e.x, e.y, e.color, e.boss ? 14 : 6);
    } else remaining.push(e);
  }
  sim.enemies = remaining;

  sim.beams = sim.beams.filter((b) => { b.ttl -= dt; return b.ttl > 0; });
  sim.particles = sim.particles.filter((p) => {
    p.ttl -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
    return p.ttl > 0;
  });

  let waveCleared = false;
  if (sim.waveActive && sim.spawnQueue.length === 0 && sim.enemies.length === 0 && !sim.gameOver) {
    sim.waveActive = false;
    const waveBonus = 25 + sim.save.wave * 6;
    sim.save.gold += waveBonus;
    goldDelta += waveBonus;
    sim.save.wave += 1;
    waveCleared = true;
  }
  return { waveCleared, goldDelta, lostLife };
}

export function validateTdSave(raw: unknown): TdSaveState | null {
  if (!isRecord(raw)) return null;
  const mapIds = new Set(TD_MAPS.map((m) => m.id));
  const mapId = typeof raw['mapId'] === 'string' && mapIds.has(raw['mapId']) ? raw['mapId'] : 'serpent';
  const difficulty = raw['difficulty'] === 'veteran' ? 'veteran' : 'normal';
  const towers: TdSaveState['towers'] = [];
  if (Array.isArray(raw['towers'])) {
    for (const item of raw['towers']) {
      if (!isRecord(item) || towers.length >= 160) continue;
      if (!isTowerTypeId(item['type'])) continue;
      const tierRaw = Math.floor(clampFinite(item['tier'], 0, 2, 0));
      const prioRaw = isTargetPriority(item['priority']) ? item['priority'] : 'first';
      towers.push({
        type: item['type'],
        x: Math.floor(clampFinite(item['x'], 0, TD_COLS - 1, 0)),
        y: Math.floor(clampFinite(item['y'], 0, TD_ROWS - 1, 0)),
        tier: tierRaw === 2 ? 2 : tierRaw === 1 ? 1 : 0,
        priority: prioRaw,
      });
    }
  }
  return {
    mapId,
    difficulty,
    wave: Math.floor(clampFinite(raw['wave'], 1, 9999, 1)),
    gold: Math.floor(clampFinite(raw['gold'], 0, 10_000_000, 200)),
    lives: Math.floor(clampFinite(raw['lives'], 0, 200, 25)),
    kills: Math.floor(clampFinite(raw['kills'], 0, 10_000_000, 0)),
    towers,
  };
}
