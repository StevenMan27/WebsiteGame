import { clampFinite, isRecord } from '../../engine/security';
import { seededRandom } from '../../engine/mathUtils';
import {
  ALL_BUILDINGS,
  CIV_EVENTS,
  CIV_RESOURCES,
  TECHS,
  type BiomeId,
  type BuildingDef,
  type CivEventDef,
  type CivResId,
} from './data';

export const GRID_SIZE = 14;
export const SAVE_SCHEMA_VERSION = 1;

export interface CivSaveState {
  seed: number;
  year: number;
  era: number;
  pop: number;
  won: boolean;
  resources: Record<CivResId, number>;
  biomes: BiomeId[];
  buildings: (string | null)[];
  techs: string[];
}

export interface CivRates {
  rates: Record<CivResId, number>;
  popCap: number;
  warning: string | null;
}

export function tileIndex(x: number, y: number): number {
  return y * GRID_SIZE + x;
}

export function createEmptyCivRes(): Record<CivResId, number> {
  return { food: 40, wood: 55, ore: 20, gold: 40, science: 0, power: 10, culture: 0, alloy: 0 };
}

export function generateBiomes(seed: number): BiomeId[] {
  const rand = seededRandom(seed);
  const biomes: BiomeId[] = Array<BiomeId>(GRID_SIZE * GRID_SIZE).fill('plains');
  let riverX = 5 + Math.floor(rand() * 4);
  for (let y = 0; y < GRID_SIZE; y += 1) {
    biomes[tileIndex(riverX, y)] = 'river';
    if (y % 2 === 1) {
      const step = rand() < 0.35 ? -1 : rand() > 0.65 ? 1 : 0;
      riverX = Math.max(2, Math.min(GRID_SIZE - 4, riverX + step));
    }
    biomes[tileIndex(GRID_SIZE - 1, y)] = 'coast';
    if (y > 2 && y < GRID_SIZE - 2 && rand() < 0.55) biomes[tileIndex(GRID_SIZE - 2, y)] = 'coast';
  }
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE - 2; x += 1) {
      const idx = tileIndex(x, y);
      if (biomes[idx] !== 'plains') continue;
      if (x <= 2 && rand() < 0.48) biomes[idx] = 'mountain';
      else if (rand() < 0.24) biomes[idx] = 'forest';
      else if (rand() < 0.06) biomes[idx] = 'mountain';
    }
  }
  return biomes;
}

export function createInitialCivState(seed: number = 63_2026): CivSaveState {
  const biomes = generateBiomes(seed);
  const buildings = Array<string | null>(GRID_SIZE * GRID_SIZE).fill(null);
  // Seed one starting Hut on plains so the map feels immediately alive
  const startIdx = biomes.findIndex((b) => b === 'plains');
  if (startIdx >= 0) buildings[startIdx] = 'hut';
  return {
    seed,
    year: 1,
    era: 1,
    pop: 6,
    won: false,
    resources: createEmptyCivRes(),
    biomes,
    buildings,
    techs: [],
  };
}

export function getBuildingDef(id: string | null): BuildingDef | undefined {
  if (!id) return undefined;
  return ALL_BUILDINGS.find((b) => b.id === id);
}

export function getAdjacencyMultiplier(
  state: CivSaveState,
  x: number,
  y: number,
  def: BuildingDef,
): { mult: number; activeBonus: boolean } {
  if (!def.adj) return { mult: 1, activeBonus: false };
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
  for (const [dx, dy] of dirs) {
    const nx = x + dx;
    const ny = y + dy;
    if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE) continue;
    const nIdx = tileIndex(nx, ny);
    if (state.biomes[nIdx] === def.adj.target || state.buildings[nIdx] === def.adj.target) {
      return { mult: 1 + def.adj.bonusPct / 100, activeBonus: true };
    }
  }
  return { mult: 1, activeBonus: false };
}

export function computeCivRates(state: CivSaveState): CivRates {
  const rates: Record<CivResId, number> = { food: 0, wood: 0, ore: 0, gold: 0, science: 0, power: 0, culture: 0, alloy: 0 };
  const techMult = 1 + state.techs.length * 0.04;
  let popCap = 6;
  let powerDemand = 0;

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const idx = tileIndex(x, y);
      const def = getBuildingDef(state.buildings[idx] ?? null);
      if (!def) continue;
      popCap += def.popBonus;
      if (def.era >= 5 && !def.prod.power) powerDemand += 2;
      const adj = getAdjacencyMultiplier(state, x, y, def);
      for (const r of CIV_RESOURCES) {
        const base = def.prod[r.id];
        if (!base) continue;
        const m = def.adj && def.adj.res === r.id ? adj.mult : 1;
        rates[r.id] += base * m * techMult;
      }
    }
  }

  const foodNeed = state.pop * 0.45;
  rates.food -= foodNeed;
  rates.power -= powerDemand;

  let warning: string | null = null;
  if (state.resources.food < 1 && rates.food < 0) warning = 'Pangan menipis! Bangun Ladang/Lumbung (tanpa game over).';
  else if (rates.power < 0) warning = 'Daya defisit! Bangun Pembangkit/Surya untuk menjaga efisiensi.';

  return { rates, popCap, warning };
}

export function canAffordCiv(resources: Record<CivResId, number>, cost: Partial<Record<CivResId, number>>): boolean {
  for (const r of CIV_RESOURCES) {
    const need = cost[r.id];
    if (need !== undefined && resources[r.id] < need) return false;
  }
  return true;
}

export function deductCivCost(resources: Record<CivResId, number>, cost: Partial<Record<CivResId, number>>): Record<CivResId, number> {
  const next = { ...resources };
  for (const r of CIV_RESOURCES) {
    const need = cost[r.id];
    if (need !== undefined) next[r.id] = Math.max(0, next[r.id] - need);
  }
  return next;
}

export function stepCivTick(state: CivSaveState, dtSec: number): { next: CivSaveState; event: CivEventDef | null } {
  const { rates, popCap } = computeCivRates(state);
  const nextRes = { ...state.resources };
  const powerPenalty = rates.power < 0 ? 0.72 : 1;
  for (const r of CIV_RESOURCES) {
    const d = rates[r.id] * dtSec * (r.id === 'power' ? 1 : powerPenalty);
    nextRes[r.id] = Math.min(1_000_000, Math.max(0, nextRes[r.id] + d));
  }

  let nextPop = state.pop;
  if (nextRes.food > 8 && nextPop < popCap) nextPop = Math.min(popCap, nextPop + dtSec * 0.25);
  else if (nextRes.food <= 0 && nextPop > 2) nextPop = Math.max(2, nextPop - dtSec * 0.15);

  const nextYear = state.year + dtSec * 0.6;
  let event: CivEventDef | null = null;
  if (Math.floor(nextYear / 12) > Math.floor(state.year / 12)) {
    const pool = CIV_EVENTS.filter((e) => e.eraMin <= state.era);
    event = pool[Math.floor(Math.random() * pool.length)] ?? null;
    if (event) {
      for (const r of CIV_RESOURCES) {
        const delta = event.delta[r.id];
        if (delta !== undefined) nextRes[r.id] = Math.max(0, nextRes[r.id] + delta);
      }
    }
  }

  return { next: { ...state, year: nextYear, pop: nextPop, resources: nextRes }, event };
}

export function unlockTech(state: CivSaveState, techId: string): CivSaveState {
  const tech = TECHS.find((t) => t.id === techId);
  if (!tech || state.techs.includes(techId) || state.resources.science < tech.costSci) return state;
  const nextEra = Math.max(state.era, tech.bonus.startsWith('Buka') ? Math.min(8, tech.era + 1) : tech.era);
  return {
    ...state,
    era: nextEra,
    resources: { ...state.resources, science: state.resources.science - tech.costSci },
    techs: [...state.techs, techId],
  };
}

export function validateCivSave(raw: unknown): CivSaveState | null {
  if (!isRecord(raw)) return null;
  const rawRes = isRecord(raw['resources']) ? raw['resources'] : null;
  if (!rawRes) return null;
  const resources = createEmptyCivRes();
  for (const r of CIV_RESOURCES) {
    resources[r.id] = clampFinite(rawRes[r.id], 0, 1_000_000, 0);
  }
  const validBiomes = new Set<string>(['plains', 'river', 'forest', 'mountain', 'coast']);
  const rawBiomes = Array.isArray(raw['biomes']) && raw['biomes'].length === GRID_SIZE * GRID_SIZE
    ? raw['biomes'].map((b): BiomeId => (typeof b === 'string' && validBiomes.has(b) ? (b as BiomeId) : 'plains'))
    : generateBiomes(63_2026);

  const validBld = new Set(ALL_BUILDINGS.map((b) => b.id));
  const rawBld = Array.isArray(raw['buildings']) && raw['buildings'].length === GRID_SIZE * GRID_SIZE
    ? raw['buildings'].map((id) => (typeof id === 'string' && validBld.has(id) ? id : null))
    : Array<string | null>(GRID_SIZE * GRID_SIZE).fill(null);

  const validTech = new Set(TECHS.map((t) => t.id));
  const techs = Array.isArray(raw['techs'])
    ? Array.from(new Set(raw['techs'].filter((id): id is string => typeof id === 'string' && validTech.has(id))))
    : [];

  return {
    seed: Math.floor(clampFinite(raw['seed'], 0, 0x7fffffff, 63_2026)),
    year: clampFinite(raw['year'], 1, 100_000, 1),
    era: Math.floor(clampFinite(raw['era'], 1, 8, 1)),
    pop: clampFinite(raw['pop'], 1, 10_000, 6),
    won: Boolean(raw['won']),
    resources,
    biomes: rawBiomes,
    buildings: rawBld,
    techs,
  };
}
