import { clampFinite, isRecord } from '../../engine/security';
import {
  HERO_CLASSES,
  LOOT_ITEMS,
  SKILLS,
  type HeroClassId,
  type LootDef,
  type LootSlot,
  type MetaUpgradeDef,
} from './data';
import type { DungeonFloor, EnemyInstance, Point } from './dungeonGen';

export const SAVE_SCHEMA_VERSION = 1;

export interface MetaLevels {
  hp: number;
  atk: number;
  def: number;
  potions: number;
  gold: number;
}

export interface RogueSaveState {
  soulShards: number;
  bestFloor: number;
  clears: number;
  selectedClass: HeroClassId;
  metaLevels: MetaLevels;
  runActive: boolean;
  floor: number;
  runSeed: number;
  hp: number;
  level: number;
  xp: number;
  gold: number;
  potions: number;
  guardBonus: number;
  equipped: Partial<Record<LootSlot, string>>;
  cooldowns: Record<string, number>;
}

export interface HeroStats {
  maxHp: number;
  atk: number;
  def: number;
  crit: number;
  vision: number;
  goldMult: number;
}

export function createInitialRogueSave(): RogueSaveState {
  return {
    soulShards: 0,
    bestFloor: 0,
    clears: 0,
    selectedClass: 'knight',
    metaLevels: { hp: 0, atk: 0, def: 0, potions: 0, gold: 0 },
    runActive: false,
    floor: 1,
    runSeed: 62_2026,
    hp: 130,
    level: 1,
    xp: 0,
    gold: 0,
    potions: 3,
    guardBonus: 0,
    equipped: {},
    cooldowns: {},
  };
}

export function getHeroClass(id: HeroClassId) {
  return HERO_CLASSES.find((c) => c.id === id) ?? { id: 'knight' as const, name: 'Ksatria', color: '#38BDF8', baseHp: 130, baseAtk: 15, baseDef: 6, baseCrit: 0.1, baseVision: 5, desc: 'HP dan pertahanan tertinggi dengan serangan perisai.' };
}

export function getMetaUpgradeCost(def: MetaUpgradeDef, level: number): number {
  return Math.ceil(def.baseCost * Math.pow(def.growth, Math.max(0, level)));
}

export function computeHeroStats(save: RogueSaveState): HeroStats {
  const cls = getHeroClass(save.selectedClass);
  const lvlBonus = Math.max(0, save.level - 1);
  let maxHp = cls.baseHp + lvlBonus * 14 + save.metaLevels.hp * 15;
  let atk = cls.baseAtk + lvlBonus * 3 + save.metaLevels.atk * 3;
  let def = cls.baseDef + Math.floor(lvlBonus * 1.4) + save.metaLevels.def * 2 + save.guardBonus;
  let crit = cls.baseCrit;

  const slots: LootSlot[] = ['weapon', 'armor', 'relic'];
  for (const slot of slots) {
    const itemId = save.equipped[slot];
    if (!itemId) continue;
    const item = LOOT_ITEMS.find((l) => l.id === itemId);
    if (!item) continue;
    maxHp += item.hpBonus;
    atk += item.atkBonus;
    def += item.defBonus;
    crit += item.critBonus;
  }

  return {
    maxHp: Math.max(20, maxHp),
    atk: Math.max(1, atk),
    def: Math.max(0, def),
    crit: Math.min(0.65, crit),
    vision: cls.baseVision,
    goldMult: 1 + save.metaLevels.gold * 0.2,
  };
}

export function startNewRun(save: RogueSaveState, classId: HeroClassId, seed: number = Date.now() & 0x7fffffff): RogueSaveState {
  const base: RogueSaveState = {
    ...save,
    selectedClass: classId,
    runActive: true,
    floor: 1,
    runSeed: seed >>> 0,
    level: 1,
    xp: 0,
    gold: 25,
    potions: 3 + save.metaLevels.potions,
    guardBonus: 0,
    equipped: {},
    cooldowns: {},
  };
  const stats = computeHeroStats(base);
  return { ...base, hp: stats.maxHp };
}

export function xpForNextLevel(level: number): number {
  return 35 + level * 25;
}

export function resolveHit(
  atk: number,
  def: number,
  critChance: number,
  mult = 1,
): { dmg: number; isCrit: boolean } {
  const isCrit = Math.random() < critChance;
  const raw = atk * mult * (isCrit ? 1.65 : 1) - def * 0.6;
  const dmg = Math.max(2, Math.round(raw * (0.9 + Math.random() * 0.2)));
  return { dmg, isCrit };
}

export function pickFloorLoot(floor: number): LootDef {
  const tier = Math.min(5, Math.max(1, Math.ceil(floor / 10)));
  const pool = LOOT_ITEMS.filter((l) => l.tier === tier);
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  return chosen ?? { id: 'l01', name: 'Belati Karat', slot: 'weapon', tier: 1, hpBonus: 0, atkBonus: 3, defBonus: 0, critBonus: 0.02, cost: 25 };
}

export function isBetterLoot(candidate: LootDef, currentId?: string): boolean {
  if (!currentId) return true;
  const current = LOOT_ITEMS.find((l) => l.id === currentId);
  if (!current) return true;
  const score = (l: LootDef) => l.hpBonus * 0.4 + l.atkBonus * 4 + l.defBonus * 4 + l.critBonus * 120;
  return score(candidate) > score(current);
}

export function getClassSkills(classId: HeroClassId) {
  return SKILLS.filter((s) => s.classId === classId).slice(0, 4);
}

export function tickCooldowns(cooldowns: Record<string, number>): Record<string, number> {
  const next: Record<string, number> = {};
  for (const [k, v] of Object.entries(cooldowns)) {
    if (v > 1) next[k] = v - 1;
  }
  return next;
}

export function stepEnemyAi(
  floor: DungeonFloor,
  playerPos: Point,
  heroDef: number,
): { nextEnemies: EnemyInstance[]; totalDmg: number; logs: string[]; bossHit: boolean } {
  let totalDmg = 0;
  let bossHit = false;
  const logs: string[] = [];
  const occupied = new Set<string>(floor.enemies.map((e) => `${e.x},${e.y}`));

  const nextEnemies = floor.enemies.map((enemy) => {
    const dist = Math.abs(enemy.x - playerPos.x) + Math.abs(enemy.y - playerPos.y);
    if (dist === 1) {
      const hit = resolveHit(enemy.atk, heroDef, enemy.boss ? 0.14 : 0.05);
      totalDmg += hit.dmg;
      if (enemy.boss) bossHit = true;
      logs.push(`${enemy.name} menyerang -${hit.dmg} HP${hit.isCrit ? ' (CRIT!)' : ''}`);
      return enemy;
    }
    if (dist <= 6) {
      const dx = Math.sign(playerPos.x - enemy.x);
      const dy = Math.sign(playerPos.y - enemy.y);
      const candidates: Point[] = Math.abs(enemy.x - playerPos.x) >= Math.abs(enemy.y - playerPos.y)
        ? [{ x: enemy.x + dx, y: enemy.y }, { x: enemy.x, y: enemy.y + dy }]
        : [{ x: enemy.x, y: enemy.y + dy }, { x: enemy.x + dx, y: enemy.y }];
      for (const c of candidates) {
        if (c.x === playerPos.x && c.y === playerPos.y) continue;
        const key = `${c.x},${c.y}`;
        const t = floor.tiles[c.y * 24 + c.x];
        if (t && t !== 'wall' && !occupied.has(key)) {
          occupied.delete(`${enemy.x},${enemy.y}`);
          occupied.add(key);
          return { ...enemy, x: c.x, y: c.y };
        }
      }
    }
    return enemy;
  });

  return { nextEnemies, totalDmg, logs, bossHit };
}

export function applyXpGain(save: RogueSaveState, gainedXp: number): { next: RogueSaveState; leveledUp: boolean } {
  let xp = save.xp + gainedXp;
  let level = save.level;
  let hp = save.hp;
  let leveledUp = false;
  while (xp >= xpForNextLevel(level) && level < 99) {
    xp -= xpForNextLevel(level);
    level += 1;
    leveledUp = true;
  }
  const updated: RogueSaveState = { ...save, xp, level, hp };
  if (leveledUp) {
    const stats = computeHeroStats(updated);
    updated.hp = Math.min(stats.maxHp, hp + 28);
  }
  return { next: updated, leveledUp };
}

export function validateRogueSave(raw: unknown): RogueSaveState | null {
  if (!isRecord(raw)) return null;
  const cls = raw['selectedClass'];
  const selectedClass: HeroClassId = cls === 'hunter' || cls === 'mage' ? cls : 'knight';
  const rawMeta = isRecord(raw['metaLevels']) ? raw['metaLevels'] : {};
  const metaLevels: MetaLevels = {
    hp: Math.floor(clampFinite(rawMeta['hp'], 0, 12, 0)),
    atk: Math.floor(clampFinite(rawMeta['atk'], 0, 12, 0)),
    def: Math.floor(clampFinite(rawMeta['def'], 0, 10, 0)),
    potions: Math.floor(clampFinite(rawMeta['potions'], 0, 5, 0)),
    gold: Math.floor(clampFinite(rawMeta['gold'], 0, 8, 0)),
  };

  const validLoot = new Set(LOOT_ITEMS.map((l) => l.id));
  const equipped: Partial<Record<LootSlot, string>> = {};
  if (isRecord(raw['equipped'])) {
    for (const slot of ['weapon', 'armor', 'relic'] as const) {
      const id = raw['equipped'][slot];
      if (typeof id === 'string' && validLoot.has(id)) equipped[slot] = id;
    }
  }

  const cooldowns: Record<string, number> = {};
  if (isRecord(raw['cooldowns'])) {
    for (const k of Object.keys(raw['cooldowns'])) {
      const v = Math.floor(clampFinite(raw['cooldowns'][k], 0, 20, 0));
      if (v > 0 && k.length <= 16) cooldowns[k] = v;
    }
  }

  return {
    soulShards: Math.floor(clampFinite(raw['soulShards'], 0, 1_000_000, 0)),
    bestFloor: Math.floor(clampFinite(raw['bestFloor'], 0, 999, 0)),
    clears: Math.floor(clampFinite(raw['clears'], 0, 999, 0)),
    selectedClass,
    metaLevels,
    runActive: Boolean(raw['runActive']),
    floor: Math.floor(clampFinite(raw['floor'], 1, 999, 1)),
    runSeed: Math.floor(clampFinite(raw['runSeed'], 0, 0x7fffffff, 62_2026)),
    hp: Math.floor(clampFinite(raw['hp'], 1, 99_999, 100)),
    level: Math.floor(clampFinite(raw['level'], 1, 99, 1)),
    xp: Math.floor(clampFinite(raw['xp'], 0, 1_000_000, 0)),
    gold: Math.floor(clampFinite(raw['gold'], 0, 10_000_000, 0)),
    potions: Math.floor(clampFinite(raw['potions'], 0, 99, 3)),
    guardBonus: Math.floor(clampFinite(raw['guardBonus'], 0, 200, 0)),
    equipped,
    cooldowns,
  };
}
