import { clampFinite, isRecord } from '../../engine/security';
import {
  ACHIEVEMENTS,
  ERAS,
  MACHINES,
  RESEARCH,
  RESOURCES,
  type MachineDef,
  type ResourceId,
} from './data';

export const SAVE_SCHEMA_VERSION = 1;
export const MAX_OFFLINE_SEC = 86_400; // 24 hours cap
const MAX_AMOUNT = 1e33;

export interface FactoryState {
  resources: Record<ResourceId, number>;
  machines: Record<string, number>;
  research: string[];
  achievements: string[];
  era: number;
  darkMatter: number;
  prestigeCount: number;
  totalClicks: number;
  lastTickAt: number;
}

export interface EconomySnapshot {
  rates: Record<ResourceId, number>;
  powerGen: number;
  powerDemand: number;
  efficiency: number;
  darkMatterMult: number;
  totalMachines: number;
  pendingDarkMatter: number;
}

export function createEmptyResources(): Record<ResourceId, number> {
  return {
    regolith: 0, metal: 0, silicon: 0, water: 0,
    energy: 0, alloy: 0, chips: 0, fuel: 0,
    mirrors: 0, swarm: 0, compute: 0, data: 0,
  };
}

export function createInitialFactoryState(now: number = Date.now()): FactoryState {
  const resources = createEmptyResources();
  resources.regolith = 12;
  return {
    resources,
    machines: {},
    research: [],
    achievements: [],
    era: 1,
    darkMatter: 0,
    prestigeCount: 0,
    totalClicks: 0,
    lastTickAt: now,
  };
}

export function computeResearchMults(researchIds: readonly string[]): {
  all: number;
  power: number;
  byRes: Partial<Record<ResourceId, number>>;
} {
  let all = 1;
  let power = 1;
  const byRes: Partial<Record<ResourceId, number>> = {};
  const owned = new Set(researchIds);
  for (const r of RESEARCH) {
    if (!owned.has(r.id)) continue;
    if (r.multTarget === 'all') all *= r.mult;
    else if (r.multTarget === 'power') power *= r.mult;
    else byRes[r.multTarget] = (byRes[r.multTarget] ?? 1) * r.mult;
  }
  return { all, power, byRes };
}

export function computeEconomy(state: FactoryState): EconomySnapshot {
  const mults = computeResearchMults(state.research);
  const darkMatterMult = 1 + state.darkMatter * 0.25;
  let powerGen = 20 * mults.power; // Base lunar RTG keeps early game softlock-free
  let powerDemand = 0;
  let totalMachines = 0;

  for (const m of MACHINES) {
    const count = Math.max(0, Math.floor(state.machines[m.id] ?? 0));
    if (count === 0) continue;
    totalMachines += count;
    if (m.powerDelta > 0) powerGen += m.powerDelta * count * mults.power;
    else if (m.powerDelta < 0) powerDemand += Math.abs(m.powerDelta) * count;
  }

  const efficiency = powerDemand <= 0 ? 1 : Math.min(1, Math.max(0.25, powerGen / powerDemand));
  const rates = createEmptyResources();
  rates.energy = Math.max(0, powerGen - powerDemand);

  for (const m of MACHINES) {
    const count = Math.max(0, Math.floor(state.machines[m.id] ?? 0));
    if (count === 0) continue;
    for (const r of RESOURCES) {
      const base = m.produces[r.id];
      if (!base) continue;
      const resMult = mults.byRes[r.id] ?? 1;
      rates[r.id] += base * count * mults.all * resMult * darkMatterMult * efficiency;
    }
  }

  const pendingDarkMatter = computePendingDarkMatter(state);
  return { rates, powerGen, powerDemand, efficiency, darkMatterMult, totalMachines, pendingDarkMatter };
}

export function computePendingDarkMatter(state: FactoryState): number {
  const score =
    state.resources.alloy * 0.02 +
    state.resources.fuel * 0.05 +
    state.resources.swarm * 0.2 +
    state.resources.compute * 0.5 +
    state.resources.data * 0.1;
  if (!Number.isFinite(score) || score < 25) return 0;
  return Math.max(0, Math.floor(Math.sqrt(score / 10)));
}

export function stepEconomy(state: FactoryState, dtSec: number, now: number = Date.now()): FactoryState {
  const safeDt = Math.min(MAX_OFFLINE_SEC, Math.max(0, Number.isFinite(dtSec) ? dtSec : 0));
  if (safeDt <= 0) return { ...state, lastTickAt: now };

  const econ = computeEconomy(state);
  const nextRes: Record<ResourceId, number> = { ...state.resources };
  for (const r of RESOURCES) {
    if (r.id === 'energy') {
      nextRes.energy = Math.min(MAX_AMOUNT, econ.rates.energy);
      continue;
    }
    const delta = econ.rates[r.id] * safeDt;
    if (delta > 0 && Number.isFinite(delta)) {
      nextRes[r.id] = Math.min(MAX_AMOUNT, nextRes[r.id] + delta);
    }
  }

  let nextEra = state.era;
  for (const eraDef of ERAS) {
    if (eraDef.id > nextEra && nextRes[eraDef.goalRes] >= eraDef.goalAmount) {
      nextEra = eraDef.id;
    }
  }

  const updated: FactoryState = {
    ...state,
    resources: nextRes,
    era: nextEra,
    lastTickAt: now,
  };
  return { ...updated, achievements: evaluateAchievements(updated, econ.totalMachines) };
}

export function computeOfflineGain(
  state: FactoryState,
  now: number = Date.now(),
): { elapsedSec: number; gained: Partial<Record<ResourceId, number>> } {
  const elapsedRaw = (now - state.lastTickAt) / 1000;
  const elapsedSec = Math.min(MAX_OFFLINE_SEC, Math.max(0, Number.isFinite(elapsedRaw) ? elapsedRaw : 0));
  const gained: Partial<Record<ResourceId, number>> = {};
  if (elapsedSec < 15) return { elapsedSec: 0, gained };

  const econ = computeEconomy(state);
  for (const r of RESOURCES) {
    if (r.id === 'energy') continue;
    const amt = econ.rates[r.id] * elapsedSec;
    if (amt >= 1) gained[r.id] = amt;
  }
  return { elapsedSec, gained };
}

export function getMachineCost(def: MachineDef, owned: number, qty: number): Partial<Record<ResourceId, number>> {
  const safeOwned = Math.max(0, Math.floor(owned));
  const safeQty = Math.max(1, Math.min(100, Math.floor(qty)));
  const cost: Partial<Record<ResourceId, number>> = {};
  const g = def.costGrowth;
  const series = (Math.pow(g, safeQty) - 1) / (g - 1);
  for (const r of RESOURCES) {
    const base = def.baseCost[r.id];
    if (!base) continue;
    cost[r.id] = Math.ceil(base * Math.pow(g, safeOwned) * series);
  }
  return cost;
}

export function canAfford(resources: Record<ResourceId, number>, cost: Partial<Record<ResourceId, number>>): boolean {
  for (const r of RESOURCES) {
    const needed = cost[r.id];
    if (needed !== undefined && resources[r.id] < needed) return false;
  }
  return true;
}

export function getMaxAffordable(resources: Record<ResourceId, number>, def: MachineDef, owned: number): number {
  let lo = 0;
  let hi = 50;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (canAfford(resources, getMachineCost(def, owned, mid))) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

export function deductCost(resources: Record<ResourceId, number>, cost: Partial<Record<ResourceId, number>>): Record<ResourceId, number> {
  const next = { ...resources };
  for (const r of RESOURCES) {
    const needed = cost[r.id];
    if (needed !== undefined) next[r.id] = Math.max(0, next[r.id] - needed);
  }
  return next;
}

export function evaluateAchievements(state: FactoryState, totalMachines: number): string[] {
  const unlocked = new Set(state.achievements);
  for (const ach of ACHIEVEMENTS) {
    if (unlocked.has(ach.id)) continue;
    if (ach.kind === 'era' && state.era >= ach.target) unlocked.add(ach.id);
    else if (ach.kind === 'totalMachines' && totalMachines >= ach.target) unlocked.add(ach.id);
    else if (ach.kind === 'clicks' && state.totalClicks >= ach.target) unlocked.add(ach.id);
    else if (ach.kind === 'prestige' && state.prestigeCount >= ach.target) unlocked.add(ach.id);
    else if (ach.kind === 'research' && state.research.length >= ach.target) unlocked.add(ach.id);
    else if (ach.kind === 'res' && ach.resId && state.resources[ach.resId] >= ach.target) unlocked.add(ach.id);
  }
  return Array.from(unlocked);
}

export function performPrestige(state: FactoryState, now: number = Date.now()): FactoryState {
  const pending = computePendingDarkMatter(state);
  if (pending <= 0) return state;
  const fresh = createInitialFactoryState(now);
  const next: FactoryState = {
    ...fresh,
    darkMatter: Math.min(MAX_AMOUNT, state.darkMatter + pending),
    prestigeCount: state.prestigeCount + 1,
    totalClicks: state.totalClicks,
    achievements: [...state.achievements],
  };
  return { ...next, achievements: evaluateAchievements(next, 0) };
}

export function validateFactorySave(raw: unknown): FactoryState | null {
  if (!isRecord(raw)) return null;
  const rawRes = raw['resources'];
  if (!isRecord(rawRes)) return null;
  const resources = createEmptyResources();
  for (const r of RESOURCES) {
    resources[r.id] = clampFinite(rawRes[r.id], 0, MAX_AMOUNT, r.id === 'regolith' ? 12 : 0);
  }

  const validMachineIds = new Set(MACHINES.map((m) => m.id));
  const machines: Record<string, number> = {};
  if (isRecord(raw['machines'])) {
    for (const key of Object.keys(raw['machines'])) {
      if (!validMachineIds.has(key)) continue;
      const val = Math.floor(clampFinite(raw['machines'][key], 0, 10_000, 0));
      if (val > 0) machines[key] = val;
    }
  }

  const validTechIds = new Set(RESEARCH.map((r) => r.id));
  const research = Array.isArray(raw['research'])
    ? Array.from(new Set(raw['research'].filter((id): id is string => typeof id === 'string' && validTechIds.has(id))))
    : [];
  const validAchIds = new Set(ACHIEVEMENTS.map((a) => a.id));
  const achievements = Array.isArray(raw['achievements'])
    ? Array.from(new Set(raw['achievements'].filter((id): id is string => typeof id === 'string' && validAchIds.has(id))))
    : [];

  return {
    resources,
    machines,
    research,
    achievements,
    era: Math.floor(clampFinite(raw['era'], 1, ERAS.length, 1)),
    darkMatter: Math.floor(clampFinite(raw['darkMatter'], 0, MAX_AMOUNT, 0)),
    prestigeCount: Math.floor(clampFinite(raw['prestigeCount'], 0, 100_000, 0)),
    totalClicks: Math.floor(clampFinite(raw['totalClicks'], 0, 1e9, 0)),
    lastTickAt: clampFinite(raw['lastTickAt'], 0, Number.MAX_SAFE_INTEGER, Date.now()),
  };
}
