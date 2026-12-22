import { clampFinite, isRecord, sanitizeUserText } from '../../engine/security';
import {
  ELEMENTS,
  ELEMENT_MAP,
  RECIPES,
  STARTER_IDS,
  type AlchemyElement,
  type ElementCategory,
  type RecipeEntry,
} from './data';

export interface SmartHint {
  a: string;
  b: string;
  targetId: string;
}

export interface DiscoveryRecord {
  a: string;
  b: string;
  outputs: readonly string[];
  at: number;
}

export interface SavedAlchemyState {
  discovered: string[];
  attempts: number;
  hintsUsed: number;
  recent: DiscoveryRecord[];
}

export interface ReachabilityReport {
  total: number;
  reachable: ReadonlySet<string>;
  unreachable: readonly string[];
  unknownIds: readonly string[];
  valid: boolean;
}

const MAX_RECENT = 20;
const MAX_ATTEMPTS = 1_000_000;

export function makeRecipeKey(a: string, b: string): string {
  return a <= b ? `${a}+${b}` : `${b}+${a}`;
}

export function buildRecipeIndex(
  recipes: readonly RecipeEntry[] = RECIPES,
): ReadonlyMap<string, readonly string[]> {
  const index = new Map<string, string[]>();
  for (const recipe of recipes) {
    const key = makeRecipeKey(recipe.a, recipe.b);
    const current = index.get(key);
    if (current) {
      for (const out of recipe.outputs) {
        if (!current.includes(out)) current.push(out);
      }
    } else {
      index.set(key, [...recipe.outputs]);
    }
  }
  return index;
}

export const RECIPE_INDEX: ReadonlyMap<string, readonly string[]> = buildRecipeIndex(RECIPES);

export function combineElements(
  a: string,
  b: string,
  index: ReadonlyMap<string, readonly string[]> = RECIPE_INDEX,
): readonly string[] {
  if (!ELEMENT_MAP.has(a) || !ELEMENT_MAP.has(b)) return [];
  return index.get(makeRecipeKey(a, b)) ?? [];
}

export function createInitialState(): SavedAlchemyState {
  return {
    discovered: [...STARTER_IDS],
    attempts: 0,
    hintsUsed: 0,
    recent: [],
  };
}

export function findSmartHint(
  discovered: ReadonlySet<string>,
  recipes: readonly RecipeEntry[] = RECIPES,
  skipKey?: string,
): SmartHint | null {
  let fallback: SmartHint | null = null;
  for (const recipe of recipes) {
    if (!discovered.has(recipe.a) || !discovered.has(recipe.b)) continue;
    const missingOut = recipe.outputs.find((id) => !discovered.has(id));
    if (!missingOut) continue;
    const candidate: SmartHint = { a: recipe.a, b: recipe.b, targetId: missingOut };
    if (makeRecipeKey(recipe.a, recipe.b) === skipKey) {
      fallback = candidate;
      continue;
    }
    return candidate;
  }
  return fallback;
}

export function countCraftableNew(
  discovered: ReadonlySet<string>,
  recipes: readonly RecipeEntry[] = RECIPES,
): number {
  const targets = new Set<string>();
  for (const recipe of recipes) {
    if (!discovered.has(recipe.a) || !discovered.has(recipe.b)) continue;
    for (const out of recipe.outputs) {
      if (!discovered.has(out)) targets.add(out);
    }
  }
  return targets.size;
}

export function validateReachability(
  starters: readonly string[] = STARTER_IDS,
  recipes: readonly RecipeEntry[] = RECIPES,
  elements: readonly AlchemyElement[] = ELEMENTS,
): ReachabilityReport {
  const validIds = new Set(elements.map((el) => el.id));
  const unknown = new Set<string>();
  for (const recipe of recipes) {
    if (!validIds.has(recipe.a)) unknown.add(recipe.a);
    if (!validIds.has(recipe.b)) unknown.add(recipe.b);
    for (const out of recipe.outputs) {
      if (!validIds.has(out)) unknown.add(out);
    }
  }

  const reachable = new Set<string>(starters.filter((id) => validIds.has(id)));
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const recipe of recipes) {
      if (!reachable.has(recipe.a) || !reachable.has(recipe.b)) continue;
      for (const out of recipe.outputs) {
        if (validIds.has(out) && !reachable.has(out)) {
          reachable.add(out);
          expanded = true;
        }
      }
    }
  }

  const unreachable = elements.map((el) => el.id).filter((id) => !reachable.has(id));
  return {
    total: elements.length,
    reachable,
    unreachable,
    unknownIds: Array.from(unknown),
    valid: unreachable.length === 0 && unknown.size === 0,
  };
}

export function validateSavedState(raw: unknown): SavedAlchemyState | null {
  if (!isRecord(raw)) return null;
  const rawDisc = raw['discovered'];
  if (!Array.isArray(rawDisc)) return null;

  const discoveredSet = new Set<string>(STARTER_IDS);
  for (const item of rawDisc) {
    if (typeof item === 'string' && ELEMENT_MAP.has(item)) {
      discoveredSet.add(item);
    }
  }

  const attempts = Math.floor(clampFinite(raw['attempts'], 0, MAX_ATTEMPTS, 0));
  const hintsUsed = Math.floor(clampFinite(raw['hintsUsed'], 0, MAX_ATTEMPTS, 0));

  const recent: DiscoveryRecord[] = [];
  const rawRecent = raw['recent'];
  if (Array.isArray(rawRecent)) {
    for (const entry of rawRecent) {
      if (recent.length >= MAX_RECENT) break;
      if (!isRecord(entry)) continue;
      const a = entry['a'];
      const b = entry['b'];
      const outs = entry['outputs'];
      const at = clampFinite(entry['at'], 0, Number.MAX_SAFE_INTEGER, 0);
      if (typeof a !== 'string' || typeof b !== 'string' || !Array.isArray(outs)) continue;
      if (!ELEMENT_MAP.has(a) || !ELEMENT_MAP.has(b)) continue;
      const cleanOuts = outs.filter(
        (id): id is string => typeof id === 'string' && ELEMENT_MAP.has(id),
      );
      if (cleanOuts.length === 0) continue;
      recent.push({ a, b, outputs: cleanOuts, at });
    }
  }

  return {
    discovered: Array.from(discoveredSet),
    attempts,
    hintsUsed,
    recent,
  };
}

export function filterDiscoveredElements(
  discoveredIds: readonly string[],
  query: string,
  category: ElementCategory | 'all',
): readonly AlchemyElement[] {
  const cleanQuery = sanitizeUserText(query, 40).toLowerCase();
  const list: AlchemyElement[] = [];
  for (const id of discoveredIds) {
    const el = ELEMENT_MAP.get(id);
    if (!el) continue;
    if (category !== 'all' && el.category !== category) continue;
    if (cleanQuery && !el.name.toLowerCase().includes(cleanQuery) && !el.id.includes(cleanQuery)) {
      continue;
    }
    list.push(el);
  }
  return list.sort((x, y) => x.name.localeCompare(y.name, 'id'));
}
