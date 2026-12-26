import { isRecord, isStringArray, packSave, unpackSave } from '../../engine/save';
import { readStorageRaw, writeStorageRaw } from '../../engine/storage';
import { PACKED_RECIPES } from './recipes';

export interface Item {
  id: string;
  name: string;
  tier: number;
}

export interface Recipe {
  a: string;
  b: string;
  out: string;
}

export interface Catalog {
  items: readonly Item[];
  byId: ReadonlyMap<string, Item>;
  // key is "lowId+highId" so combining is symmetric
  pair: ReadonlyMap<string, string>;
  base: readonly string[];
}

export interface CombineResult {
  status: 'new' | 'known' | 'none' | 'same';
  outId: string | null;
}

export interface CampurSave {
  discovered: string[];
  attempts: number;
}

export interface ItemTone {
  bg: string;
  ink: string;
  line: string;
}

export const MAX_BOARD_ITEMS = 40;
export const FAILS_BEFORE_HINT = 8;
export const BASE_IDS: readonly string[] = ['api', 'air', 'tanah', 'udara'];
const BASE_NAMES: Readonly<Record<string, string>> = { api: 'Api', air: 'Air', tanah: 'Tanah', udara: 'Udara' };

export function pairKey(a: string, b: string): string {
  return a < b ? `${a}+${b}` : `${b}+${a}`;
}

// Each packed token reads "a+b=out:Name"; anything malformed is skipped.
function parseAll(tokens: readonly string[]): { recipes: Recipe[]; names: Map<string, string> } {
  const recipes: Recipe[] = [];
  const names = new Map<string, string>();
  for (const token of tokens) {
    const eq = token.indexOf('=');
    const plus = token.indexOf('+');
    const colon = token.indexOf(':');
    if (plus < 0 || eq < 0 || colon < eq || plus > eq) continue;
    const a = token.slice(0, plus);
    const b = token.slice(plus + 1, eq);
    const out = token.slice(eq + 1, colon);
    const name = token.slice(colon + 1);
    if (!a || !b || !out || !name) continue;
    names.set(out, name);
    recipes.push({ a, b, out });
  }
  return { recipes, names };
}

const PARSED = parseAll(PACKED_RECIPES);
export const RECIPES: readonly Recipe[] = PARSED.recipes;

// Tier counts how many combine steps deep an item sits: base elements are 0.
function computeTiers(recipes: readonly Recipe[]): Map<string, number> {
  const tier = new Map<string, number>();
  for (const id of BASE_IDS) tier.set(id, 0);
  for (const recipe of recipes) {
    const ta = tier.get(recipe.a);
    const tb = tier.get(recipe.b);
    if (ta === undefined || tb === undefined) continue;
    const next = Math.max(ta, tb) + 1;
    const current = tier.get(recipe.out);
    if (current === undefined || next < current) tier.set(recipe.out, next);
  }
  return tier;
}

function buildCatalog(): Catalog {
  const tiers = computeTiers(RECIPES);
  const items: Item[] = BASE_IDS.map((id) => ({ id, name: BASE_NAMES[id] ?? id, tier: 0 }));
  const byId = new Map<string, Item>();
  for (const item of items) byId.set(item.id, item);
  const pair = new Map<string, string>();
  for (const recipe of RECIPES) {
    if (!byId.has(recipe.out)) {
      const item: Item = { id: recipe.out, name: PARSED.names.get(recipe.out) ?? recipe.out, tier: tiers.get(recipe.out) ?? 99 };
      items.push(item);
      byId.set(recipe.out, item);
    }
    pair.set(pairKey(recipe.a, recipe.b), recipe.out);
  }
  return { items, byId, pair, base: BASE_IDS };
}

export const CATALOG: Catalog = buildCatalog();
export const TOTAL_ITEMS = CATALOG.items.length;

// Same input never cooks, and an unknown pair returns null.
export function recipeFor(a: string, b: string): string | null {
  if (a === b) return null;
  return CATALOG.pair.get(pairKey(a, b)) ?? null;
}

export function combine(a: string | null, b: string | null, discovered: ReadonlySet<string>): CombineResult {
  if (!a || !b) return { status: 'none', outId: null };
  if (a === b) return { status: 'same', outId: null };
  const out = CATALOG.pair.get(pairKey(a, b));
  if (!out) return { status: 'none', outId: null };
  return { status: discovered.has(out) ? 'known' : 'new', outId: out };
}

export function itemName(id: string): string {
  return CATALOG.byId.get(id)?.name ?? id;
}

const TIER_LABEL: readonly string[] = ['Benda dasar', 'Bahan', 'Rakitan', 'Temuan', 'Keajaiban'];

// Friendly depth label for the collection and the bench.
export function tierLabel(tier: number): string {
  return TIER_LABEL[Math.min(tier, TIER_LABEL.length - 1)] ?? 'Luar biasa';
}

// True when both inputs can cook: defined, different, and actually a recipe.
export function isMixable(a: string | null, b: string | null): boolean {
  if (!a || !b || a === b) return false;
  return CATALOG.pair.has(pairKey(a, b));
}

const FIXED_HUE: Readonly<Record<string, number>> = { api: 14, air: 205, tanah: 32, udara: 190 };

// Deterministic hue per item id. Ink is dark and background pale, so names keep
// above 7:1 contrast whatever the hue and whatever the page theme.
export function itemTone(id: string): ItemTone {
  const fixed = FIXED_HUE[id];
  let hue = fixed ?? 0;
  if (fixed === undefined) {
    let h = 7;
    for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) % 360;
    hue = h;
  }
  return {
    bg: `hsl(${hue} 58% 86%)`,
    ink: `hsl(${hue} 62% 14%)`,
    line: `hsl(${hue} 36% 50%)`,
  };
}

// First recipe for each item, used to build hints.
const PARENTS = new Map<string, readonly [string, string]>();
for (const recipe of RECIPES) {
  if (!PARENTS.has(recipe.out)) PARENTS.set(recipe.out, [recipe.a, recipe.b]);
}

// Next reachable item: the lowest tier undiscovered output whose parents are known.
export function hintFor(discovered: ReadonlySet<string>): string | null {
  let best: Item | null = null;
  for (const item of CATALOG.items) {
    if (discovered.has(item.id)) continue;
    const parents = PARENTS.get(item.id);
    if (!parents || !discovered.has(parents[0]) || !discovered.has(parents[1])) continue;
    if (!best || item.tier < best.tier) best = item;
  }
  if (!best) return null;
  const parents = PARENTS.get(best.id);
  if (!parents) return null;
  return `Coba gabungkan ${itemName(parents[0])} dengan ${itemName(parents[1])}.`;
}

/* ---------- Save: discovered ids and attempt count survive a refresh ---------- */

const SAVE_KEY = 'game.campur.v1';
const SAVE_VERSION = 1;
const MAX_ATTEMPTS = 1_000_000;
const MAX_DISCOVERED = 400;

function isCampurSave(value: unknown): value is CampurSave {
  if (!isRecord(value)) return false;
  if (!isStringArray(value.discovered, MAX_DISCOVERED)) return false;
  if (typeof value.attempts !== 'number' || !Number.isFinite(value.attempts)) return false;
  return value.attempts >= 0 && value.attempts <= MAX_ATTEMPTS;
}

export function freshSave(): CampurSave {
  return { discovered: [...BASE_IDS], attempts: 0 };
}

// Keep only known ids, drop duplicates, and always include the base four.
function sanitize(data: CampurSave): CampurSave {
  const seen = new Set<string>(BASE_IDS);
  const discovered: string[] = [...BASE_IDS];
  for (const id of data.discovered) {
    if (!CATALOG.byId.has(id) || seen.has(id)) continue;
    seen.add(id);
    discovered.push(id);
  }
  return { discovered, attempts: Math.max(0, Math.round(data.attempts)) };
}

// Corrupt or missing saves silently start over from the four basics.
export function loadProgress(): CampurSave {
  const data = unpackSave<CampurSave>(readStorageRaw(SAVE_KEY), SAVE_VERSION, isCampurSave);
  return data ? sanitize(data) : freshSave();
}

export function saveProgress(state: CampurSave): void {
  writeStorageRaw(SAVE_KEY, packSave(sanitize(state), SAVE_VERSION));
}
