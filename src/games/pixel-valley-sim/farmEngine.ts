import { clampFinite, isRecord } from '../../engine/security';
import { FISH_LIST, LIVESTOCK, NPC_QUESTS, SEEDS, SEASONS, type SeasonId, type SeedDef } from './data';

export const FARM_COLS = 12;
export const FARM_ROWS = 10;
export const DAYS_PER_SEASON = 28;
export const SAVE_SCHEMA_VERSION = 1;

export interface FarmPlot {
  tilled: boolean;
  watered: boolean;
  sprinkler: boolean;
  cropId: string | null;
  growthDays: number;
}

export interface FarmSaveState {
  year: number;
  seasonIdx: number; // 0..3
  day: number; // 1..28
  raining: boolean;
  gold: number;
  energy: number;
  maxEnergy: number;
  toolTier: number; // 0..4
  plots: FarmPlot[];
  livestock: Record<string, number>;
  harvestedCounts: Record<string, number>;
  museum: string[];
  completedQuests: string[];
}

export function plotIndex(x: number, y: number): number {
  return y * FARM_COLS + x;
}

export function createInitialFarmSave(): FarmSaveState {
  const plots: FarmPlot[] = Array.from({ length: FARM_COLS * FARM_ROWS }, () => ({
    tilled: false, watered: false, sprinkler: false, cropId: null, growthDays: 0,
  }));
  // Pre-seed 3 tilled starter tiles near top-left for immediate clarity
  for (let i = 0; i < 3; i += 1) {
    const p = plots[plotIndex(2 + i, 2)];
    if (p) p.tilled = true;
  }
  return {
    year: 1,
    seasonIdx: 0,
    day: 1,
    raining: false,
    gold: 160,
    energy: 100,
    maxEnergy: 100,
    toolTier: 0,
    plots,
    livestock: {},
    harvestedCounts: {},
    museum: [],
    completedQuests: [],
  };
}

export function getSeasonId(seasonIdx: number): SeasonId {
  const season = SEASONS[((seasonIdx % 4) + 4) % 4] ?? SEASONS[0];
  return season ? season.id : 'spring';
}

export function getSeedDef(id: string | null): SeedDef | undefined {
  if (!id) return undefined;
  return SEEDS.find((s) => s.id === id);
}

export function isCropMature(plot: FarmPlot): boolean {
  const def = getSeedDef(plot.cropId);
  return def !== undefined && plot.growthDays >= def.days;
}

export function advanceDay(
  state: FarmSaveState,
  exhausted = false,
): { next: FarmSaveState; summary: string } {
  const plots = state.plots.map((p) => ({ ...p }));
  let withered = 0;

  // Step growth on watered crops
  for (const p of plots) {
    if (p.cropId && p.watered) {
      const def = getSeedDef(p.cropId);
      if (def && p.growthDays < def.days) p.growthDays += 1;
    }
    p.watered = false;
  }

  let day = state.day + 1;
  let seasonIdx = state.seasonIdx;
  let year = state.year;
  let seasonChanged = false;
  if (day > DAYS_PER_SEASON) {
    day = 1;
    seasonIdx = (seasonIdx + 1) % 4;
    if (seasonIdx === 0) year += 1;
    seasonChanged = true;
  }

  const nextSeasonId = (SEASONS[seasonIdx] ?? SEASONS[0])?.id ?? 'spring';
  if (seasonChanged) {
    for (const p of plots) {
      if (p.cropId) {
        const def = getSeedDef(p.cropId);
        if (def && def.season !== nextSeasonId) {
          p.cropId = null;
          p.growthDays = 0;
          withered += 1;
        }
      }
    }
  }

  const raining = Math.random() < 0.28;
  // Rain waters everything; sprinklers water 3x3 around them.
  for (let y = 0; y < FARM_ROWS; y += 1) {
    for (let x = 0; x < FARM_COLS; x += 1) {
      const p = plots[plotIndex(x, y)];
      if (!p) continue;
      if (raining && p.tilled) p.watered = true;
      if (p.sprinkler) {
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || nx >= FARM_COLS || ny < 0 || ny >= FARM_ROWS) continue;
            const np = plots[plotIndex(nx, ny)];
            if (np && np.tilled) np.watered = true;
          }
        }
      }
    }
  }

  let animalIncome = 0;
  for (const lv of LIVESTOCK) {
    animalIncome += (state.livestock[lv.id] ?? 0) * lv.dailyValue;
  }

  const restFee = exhausted ? Math.min(25, Math.round(state.gold * 0.08)) : 0;
  const energy = exhausted ? Math.round(state.maxEnergy * 0.78) : state.maxEnergy;
  const next: FarmSaveState = {
    ...state,
    year,
    seasonIdx,
    day,
    raining,
    gold: Math.max(0, state.gold + animalIncome - restFee),
    energy,
    plots,
  };

  const notes: string[] = [`Hari ${day} ${SEASONS[seasonIdx]?.name ?? ''}`];
  if (raining) notes.push('Hujan menyiram kebun');
  if (animalIncome > 0) notes.push(`Ternak +${animalIncome}g`);
  if (exhausted) notes.push(`Tidur lelah (-${restFee}g)`);
  if (withered > 0) notes.push(`${withered} tanaman layu ganti musim`);
  if (day === 25) notes.push('PERINGATAN: Musim berganti 3 hari lagi!');
  return { next, summary: notes.join(' · ') };
}

export function validateFarmSave(raw: unknown): FarmSaveState | null {
  if (!isRecord(raw)) return null;
  const validSeeds = new Set(SEEDS.map((s) => s.id));
  const validMuseum = new Set([...SEEDS.map((s) => s.id), ...FISH_LIST.map((f) => f.id)]);
  const validQuests = new Set(NPC_QUESTS.map((q) => q.id));
  const validLv = new Set(LIVESTOCK.map((l) => l.id));

  const plots: FarmPlot[] = [];
  if (Array.isArray(raw['plots']) && raw['plots'].length === FARM_COLS * FARM_ROWS) {
    for (const item of raw['plots']) {
      if (!isRecord(item)) {
        plots.push({ tilled: false, watered: false, sprinkler: false, cropId: null, growthDays: 0 });
        continue;
      }
      const cropId = typeof item['cropId'] === 'string' && validSeeds.has(item['cropId']) ? item['cropId'] : null;
      plots.push({
        tilled: Boolean(item['tilled']),
        watered: Boolean(item['watered']),
        sprinkler: Boolean(item['sprinkler']),
        cropId,
        growthDays: Math.floor(clampFinite(item['growthDays'], 0, 20, 0)),
      });
    }
  } else {
    return createInitialFarmSave();
  }

  const livestock: Record<string, number> = {};
  if (isRecord(raw['livestock'])) {
    for (const k of Object.keys(raw['livestock'])) {
      if (!validLv.has(k)) continue;
      livestock[k] = Math.floor(clampFinite(raw['livestock'][k], 0, 20, 0));
    }
  }

  const harvestedCounts: Record<string, number> = {};
  if (isRecord(raw['harvestedCounts'])) {
    for (const k of Object.keys(raw['harvestedCounts'])) {
      if (!validSeeds.has(k)) continue;
      harvestedCounts[k] = Math.floor(clampFinite(raw['harvestedCounts'][k], 0, 9999, 0));
    }
  }

  return {
    year: Math.floor(clampFinite(raw['year'], 1, 999, 1)),
    seasonIdx: Math.floor(clampFinite(raw['seasonIdx'], 0, 3, 0)),
    day: Math.floor(clampFinite(raw['day'], 1, DAYS_PER_SEASON, 1)),
    raining: Boolean(raw['raining']),
    gold: Math.floor(clampFinite(raw['gold'], 0, 100_000_000, 160)),
    energy: Math.floor(clampFinite(raw['energy'], 1, 200, 100)),
    maxEnergy: Math.floor(clampFinite(raw['maxEnergy'], 60, 200, 100)),
    toolTier: Math.floor(clampFinite(raw['toolTier'], 0, 4, 0)),
    plots,
    livestock,
    harvestedCounts,
    museum: Array.isArray(raw['museum']) ? Array.from(new Set(raw['museum'].filter((id): id is string => typeof id === 'string' && validMuseum.has(id)))) : [],
    completedQuests: Array.isArray(raw['completedQuests']) ? Array.from(new Set(raw['completedQuests'].filter((id): id is string => typeof id === 'string' && validQuests.has(id)))) : [],
  };
}
