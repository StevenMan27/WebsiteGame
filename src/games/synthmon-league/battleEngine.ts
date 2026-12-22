import { clampFinite, isRecord } from '../../engine/security';
import { getSpecies, SPECIES_LIST, type ElementId, type MoveDef } from './monsters';
import { CORE_TIERS } from './worldData';

export const SAVE_SCHEMA_VERSION = 1;
export const MAX_TEAM_SIZE = 4;

export interface SynthUnit {
  uid: string;
  dexId: number;
  level: number;
  xp: number;
  hp: number;
  maxHp: number;
}

export interface SynthSaveState {
  started: boolean;
  credits: number;
  cores: Record<1 | 2 | 3, number>;
  team: SynthUnit[];
  box: SynthUnit[];
  dexCaught: number[];
  badges: number[];
  championDefeated: boolean;
}

// 6-element effectiveness matrix (1.5x strong, 0.7x weak, 1.0x neutral)
const STRONG_AGAINST: Record<ElementId, readonly ElementId[]> = {
  api: ['daun', 'void'],
  air: ['api', 'bumi'],
  daun: ['air', 'bumi'],
  listrik: ['air', 'void'],
  bumi: ['listrik', 'api'],
  void: ['daun', 'listrik'],
};

export function getElementMultiplier(attackEl: ElementId, defendEl: ElementId): number {
  if (STRONG_AGAINST[attackEl].includes(defendEl)) return 1.5;
  if (STRONG_AGAINST[defendEl].includes(attackEl)) return 0.7;
  return 1.0;
}

export function calcMaxHp(dexId: number, level: number): number {
  const sp = getSpecies(dexId);
  return Math.round(sp.baseHp + level * 9 + sp.stage * 8);
}

export function createSynthUnit(dexId: number, level: number): SynthUnit {
  const maxHp = calcMaxHp(dexId, level);
  return {
    uid: `sm_${dexId}_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
    dexId,
    level,
    xp: 0,
    hp: maxHp,
    maxHp,
  };
}

export function createEmptySave(): SynthSaveState {
  return {
    started: false,
    credits: 180,
    cores: { 1: 6, 2: 1, 3: 0 },
    team: [],
    box: [],
    dexCaught: [],
    badges: [],
    championDefeated: false,
  };
}

export function calcDamage(attacker: SynthUnit, defender: SynthUnit, move: MoveDef): { dmg: number; mult: number } {
  const aSp = getSpecies(attacker.dexId);
  const dSp = getSpecies(defender.dexId);
  const mult = getElementMultiplier(move.element, dSp.element);
  const atk = aSp.baseAtk + attacker.level * 2.6;
  const def = dSp.baseDef + defender.level * 1.4;
  const raw = ((atk / Math.max(12, def * 0.65)) * (move.power * 0.42)) * mult;
  const jitter = 0.9 + Math.random() * 0.2;
  return { dmg: Math.max(4, Math.round(raw * jitter)), mult };
}

export function calcCaptureChance(target: SynthUnit, coreTier: 1 | 2 | 3): number {
  const core = CORE_TIERS.find((c) => c.tier === coreTier) ?? CORE_TIERS[0];
  const bonus = core?.bonus ?? 1.0;
  const hpFactor = 1 - (target.hp / Math.max(1, target.maxHp)) * 0.72;
  const sp = getSpecies(target.dexId);
  const rarity = sp.stage === 3 ? 0.55 : sp.stage === 2 ? 0.78 : 1.0;
  return Math.max(0.08, Math.min(0.96, hpFactor * bonus * rarity * 0.85));
}

export function grantXp(unit: SynthUnit, amount: number): { unit: SynthUnit; evolvedTo: string | null } {
  let nextLevel = unit.level;
  let nextXp = unit.xp + amount;
  let nextDex = unit.dexId;
  let evolvedTo: string | null = null;

  while (nextLevel < 50 && nextXp >= nextLevel * 32) {
    nextXp -= nextLevel * 32;
    nextLevel += 1;
    const sp = getSpecies(nextDex);
    if (sp.evolveAt !== null && nextLevel >= sp.evolveAt && nextDex < SPECIES_LIST.length) {
      nextDex += 1;
      evolvedTo = getSpecies(nextDex).name;
    }
  }
  const maxHp = calcMaxHp(nextDex, nextLevel);
  const hpGain = Math.max(0, maxHp - unit.maxHp);
  return {
    unit: {
      ...unit,
      dexId: nextDex,
      level: nextLevel,
      xp: nextXp,
      maxHp,
      hp: Math.min(maxHp, unit.hp + hpGain),
    },
    evolvedTo,
  };
}

export function healTeam(team: SynthUnit[]): SynthUnit[] {
  return team.map((u) => ({ ...u, hp: u.maxHp }));
}

function validateUnit(raw: unknown): SynthUnit | null {
  if (!isRecord(raw)) return null;
  const dexId = Math.floor(clampFinite(raw['dexId'], 1, SPECIES_LIST.length, 1));
  const level = Math.floor(clampFinite(raw['level'], 1, 50, 1));
  const maxHp = calcMaxHp(dexId, level);
  const uid = typeof raw['uid'] === 'string' && raw['uid'].length > 0 ? raw['uid'].slice(0, 40) : `sm_${dexId}_${level}`;
  return {
    uid,
    dexId,
    level,
    xp: Math.floor(clampFinite(raw['xp'], 0, 5000, 0)),
    hp: Math.floor(clampFinite(raw['hp'], 0, maxHp, maxHp)),
    maxHp,
  };
}

export function validateSynthSave(raw: unknown): SynthSaveState | null {
  if (!isRecord(raw)) return null;
  const coresRaw = isRecord(raw['cores']) ? raw['cores'] : {};
  const team = Array.isArray(raw['team'])
    ? raw['team'].map(validateUnit).filter((u): u is SynthUnit => u !== null).slice(0, MAX_TEAM_SIZE)
    : [];
  const box = Array.isArray(raw['box'])
    ? raw['box'].map(validateUnit).filter((u): u is SynthUnit => u !== null).slice(0, 120)
    : [];
  return {
    started: Boolean(raw['started']) && team.length > 0,
    credits: Math.floor(clampFinite(raw['credits'], 0, 100_000_000, 180)),
    cores: {
      1: Math.floor(clampFinite(coresRaw['1'], 0, 999, 6)),
      2: Math.floor(clampFinite(coresRaw['2'], 0, 999, 1)),
      3: Math.floor(clampFinite(coresRaw['3'], 0, 999, 0)),
    },
    team,
    box,
    dexCaught: Array.isArray(raw['dexCaught'])
      ? Array.from(new Set(raw['dexCaught'].filter((n): n is number => typeof n === 'number' && n >= 1 && n <= SPECIES_LIST.length)))
      : [],
    badges: Array.isArray(raw['badges'])
      ? Array.from(new Set(raw['badges'].filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 8)))
      : [],
    championDefeated: Boolean(raw['championDefeated']),
  };
}
