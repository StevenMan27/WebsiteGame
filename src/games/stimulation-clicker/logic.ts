import { UPGRADES } from './data';

export interface ClickerSave {
  score: number;
  owned: string[];
}

export const EMPTY_SAVE: ClickerSave = { score: 0, owned: [] };

const VALID_IDS = new Set(UPGRADES.map((u) => u.id));

export function validateSave(raw: unknown): ClickerSave | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const o = raw as Record<string, unknown>;
  const score = o.score;
  const owned = o.owned;
  if (typeof score !== 'number' || !Number.isFinite(score) || score < 0) return null;
  if (!Array.isArray(owned)) return null;
  const cleanOwned = Array.from(
    new Set(owned.filter((id): id is string => typeof id === 'string' && VALID_IDS.has(id))),
  );
  return { score: Math.floor(score), owned: cleanOwned };
}

export function calcPower(owned: readonly string[]): { cpc: number; cps: number } {
  const set = new Set(owned);
  if (set.has('grass')) return { cpc: 0, cps: 0 };
  let cpc = 1;
  let cps = 0;
  for (const u of UPGRADES) {
    if (!set.has(u.id)) continue;
    cpc += u.cpc;
    cps += u.cps;
  }
  return { cpc, cps };
}

export function formatScore(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(Math.floor(n));
}
