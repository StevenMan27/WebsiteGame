// Economy and rules for Lembah: tools, day advance, shop, quests and save data.
import { clampInt, isRecord, packSave, unpackSave } from '../../engine/save';
import { readStorageRaw, writeStorageRaw } from '../../engine/storage';
import { formatNumber } from '../../engine/format';
import { CROP_IDS, advanceNight, cropDef, growsIn, harvestYield, seasonOf, stageFor } from './crops';
import {
  ANIMAL_LIMIT,
  EMPTY_PLOT,
  FARM_SEED,
  PLOT_COUNT,
  PRICES,
  PRODUCT_NAME,
  PRODUCT_ORDER,
  PRODUCT_PRICE,
  QUESTS,
  START_MONEY,
  START_SEEDS,
} from './crops';
import type { Crop, GameEvent, Plot, Product, Quest, Tone, ValleyState } from './crops';

export function emptyRecord<T extends string>(): Record<T, number> {
  return Object.fromEntries(CROP_IDS.map((id) => [id, 0])) as Record<T, number>;
}

export function freshValley(): ValleyState {
  return {
    seed: FARM_SEED,
    day: 1,
    money: START_MONEY,
    plots: Array.from({ length: PLOT_COUNT }, () => ({ ...EMPTY_PLOT })),
    inventory: emptyRecord<Crop>(),
    seeds: { ...START_SEEDS },
    products: { egg: 0, milk: 0 },
    animals: { chicken: 2, cow: 1 },
    harvested: emptyRecord<Crop>(),
    totalHarvest: 0,
    questIndex: 0,
  };
}

const CROP_SET = new Set<string>(CROP_IDS);

function isCrop(value: unknown): value is Crop {
  return typeof value === 'string' && CROP_SET.has(value);
}

function readCounts<K extends string>(value: unknown, keys: readonly K[], max: number): Record<K, number> {
  const source = isRecord(value) ? value : {};
  const out = {} as Record<K, number>;
  for (const key of keys) out[key] = clampInt(source[key], 0, max, 0);
  return out;
}

function readPlot(value: unknown): Plot {
  if (!isRecord(value) || !isCrop(value.crop)) return { ...EMPTY_PLOT };
  const progress = clampInt(value.progress, 0, cropDef(value.crop).days, 0);
  const dead = value.dead === true;
  return {
    crop: value.crop,
    stage: dead ? 3 : stageFor(value.crop, progress),
    progress,
    watered: value.watered === true,
    dayPlanted: clampInt(value.dayPlanted, 0, 100000, 0),
    dead,
  };
}

function isValleySave(value: unknown): value is ValleyState {
  if (!isRecord(value)) return false;
  if (!Array.isArray(value.plots) || value.plots.length !== PLOT_COUNT) return false;
  if (!isRecord(value.inventory) || !isRecord(value.seeds) || !isRecord(value.products)) return false;
  if (!isRecord(value.animals) || !isRecord(value.harvested)) return false;
  return typeof value.day === 'number' && typeof value.money === 'number';
}

export function normalizeValley(value: ValleyState): ValleyState {
  const animals: Record<string, unknown> = isRecord(value.animals) ? value.animals : {};
  return {
    seed: clampInt(value.seed, 1, 2_000_000_000, FARM_SEED),
    day: clampInt(value.day, 1, 100000, 1),
    money: clampInt(value.money, -99999, 9_999_999, 0),
    plots: value.plots.slice(0, PLOT_COUNT).map(readPlot),
    inventory: readCounts<Crop>(value.inventory, CROP_IDS, 9999),
    seeds: readCounts<Crop>(value.seeds, CROP_IDS, 999),
    products: readCounts<Product>(value.products, PRODUCT_ORDER, 9999),
    animals: {
      chicken: clampInt(animals.chicken, 0, ANIMAL_LIMIT.chicken, 0),
      cow: clampInt(animals.cow, 0, ANIMAL_LIMIT.cow, 0),
    },
    harvested: readCounts<Crop>(value.harvested, CROP_IDS, 99999),
    totalHarvest: clampInt(value.totalHarvest, 0, 999999, 0),
    questIndex: clampInt(value.questIndex, 0, QUESTS.length, 0),
  };
}

const SAVE_KEY = 'game.pixel-valley-sim.v1';
const SAVE_VERSION = 1;

export function loadValley(): ValleyState {
  const raw = unpackSave<ValleyState>(readStorageRaw(SAVE_KEY), SAVE_VERSION, isValleySave);
  return raw ? normalizeValley(raw) : freshValley();
}

export function saveValley(state: ValleyState): void {
  writeStorageRaw(SAVE_KEY, packSave(state, SAVE_VERSION));
}

export interface UseResult {
  state: ValleyState;
  events: GameEvent[];
}

function replacePlot(state: ValleyState, index: number, plot: Plot): Plot[] {
  return state.plots.map((item, i) => (i === index ? plot : item));
}

export function useTool(state: ValleyState, index: number, tool: 'hoe' | 'seed' | 'water' | 'harvest', seed: Crop): UseResult {
  const plot = state.plots[index];
  if (!plot) return { state, events: [] };
  const season = seasonOf(state.day);
  const warn = (text: string): UseResult => ({ state, events: [{ kind: 'message', text, tone: 'warn' }] });
  const act = (next: ValleyState, sound: 'hoe' | 'plant' | 'water' | 'harvest', text: string): UseResult => ({
    state: next,
    events: [{ kind: 'sound', event: sound }, { kind: 'message', text, tone: 'ok' }],
  });
  if (tool === 'hoe') {
    if (!plot.dead) return warn('Cangkul hanya membersihkan tanaman yang layu.');
    return act({ ...state, plots: replacePlot(state, index, { ...EMPTY_PLOT }) }, 'hoe', 'Sisa tanaman layu dibersihkan.');
  }
  if (tool === 'seed') {
    if (plot.dead) return warn('Bersihkan tanaman layu dengan cangkul dulu.');
    if (plot.crop) return warn('Petak ini sudah ditanami.');
    if (season.id === 'dingin') return warn('Dingin membekukan tanah. Tunggu musim semi.');
    if (!growsIn(seed, season.id)) return warn(`${cropDef(seed).name} tidak tumbuh di musim ${season.name.toLowerCase()}.`);
    if (state.seeds[seed] <= 0) return warn(`Benih ${cropDef(seed).name.toLowerCase()} habis. Beli di toko.`);
    const fresh: Plot = { crop: seed, stage: 0, progress: 0, watered: false, dayPlanted: state.day, dead: false };
    const next = { ...state, seeds: { ...state.seeds, [seed]: state.seeds[seed] - 1 }, plots: replacePlot(state, index, fresh) };
    return act(next, 'plant', `${cropDef(seed).name} ditanam. Siram agar tumbuh.`);
  }
  if (tool === 'water') {
    if (!plot.crop) return warn('Belum ada tanaman untuk disiram.');
    if (plot.dead) return warn('Tanaman ini sudah layu.');
    if (plot.stage >= 3) return warn('Sudah matang. Pilih panen.');
    if (plot.watered) return warn('Petak ini sudah disiram hari ini.');
    return act({ ...state, plots: replacePlot(state, index, { ...plot, watered: true }) }, 'water', 'Disiram. Ia akan tumbuh malam ini.');
  }
  if (plot.dead) return warn('Tanaman layu. Bersihkan dengan cangkul.');
  if (!plot.crop || plot.stage < 3) return warn(plot.crop ? 'Belum matang. Sabar, rawat tiap hari.' : 'Tidak ada yang bisa dipanen.');
  const crop = plot.crop;
  const amount = harvestYield(((state.seed + state.day * 31 + index * 17) % 97) / 97);
  const next = {
    ...state,
    plots: replacePlot(state, index, { ...EMPTY_PLOT }),
    inventory: { ...state.inventory, [crop]: state.inventory[crop] + amount },
    harvested: { ...state.harvested, [crop]: state.harvested[crop] + amount },
    totalHarvest: state.totalHarvest + amount,
  };
  return act(next, 'harvest', `Panen ${amount} ${cropDef(crop).name.toLowerCase()}. Uang ${formatNumber(state.money)}.`);
}

// One night passes. Watered crops grow, animals leave produce, and a change of
// season withers anything that cannot survive the new weather.
export function advanceDay(state: ValleyState): UseResult {
  const seasonBefore = seasonOf(state.day);
  const day = state.day + 1;
  const seasonAfter = seasonOf(day);
  const changed = seasonAfter.id !== seasonBefore.id;
  const plots = state.plots.map((plot) => {
    const out = advanceNight(plot);
    if (changed && out.crop && !growsIn(out.crop, seasonAfter.id)) return { ...out, dead: true };
    return out;
  });
  const roll = (salt: number) => ((state.seed + day * 131 + salt * 29) % 100) / 100;
  const eggs = state.animals.chicken > 0 ? Math.min(state.animals.chicken, Math.floor(roll(1) * state.animals.chicken) + 1) : 0;
  const milk = state.animals.cow > 0 ? Math.min(state.animals.cow, Math.floor(roll(2) * state.animals.cow + 0.75)) : 0;
  const events: GameEvent[] = [
    { kind: 'sound', event: 'day' },
    { kind: 'message', text: `Hari ${day} dimulai. ${seasonAfter.name}: ${seasonAfter.note}`, tone: 'ok' },
  ];
  // Frost is coming: whatever is still in the barn sells at the morning market.
  let money = state.money;
  let inventory = state.inventory;
  if (changed && seasonAfter.id === 'dingin') {
    let earned = 0;
    for (const crop of CROP_IDS) earned += state.inventory[crop] * cropDef(crop).value;
    if (earned > 0) {
      money += earned;
      inventory = emptyRecord<Crop>();
      events.push({ kind: 'message', text: `Sebelum embun beku, sisa panen terjual ${formatNumber(earned)} koin.`, tone: 'ok' });
    }
  }
  if (eggs + milk > 0) events.push({ kind: 'message', text: `Ternak memberi ${formatNumber(eggs)} telur dan ${formatNumber(milk)} susu.`, tone: 'ok' });
  if (changed) events.push({ kind: 'season', previous: seasonBefore.id, next: seasonAfter.id });
  const products: Record<Product, number> = { egg: state.products.egg + eggs, milk: state.products.milk + milk };
  return { state: { ...state, day, money, products, inventory, plots }, events };
}

export function sellProduce(state: ValleyState): UseResult {
  const events: GameEvent[] = [];
  let money = state.money;
  let crops = 0;
  let goods = 0;
  for (const crop of CROP_IDS) {
    const count = state.inventory[crop];
    if (count <= 0) continue;
    const total = count * cropDef(crop).value;
    crops += count;
    money += total;
    events.push({ kind: 'message', text: `Jual ${formatNumber(count)} ${cropDef(crop).name.toLowerCase()}: ${formatNumber(total)} koin.`, tone: 'ok' });
  }
  const products = { ...state.products };
  for (const product of PRODUCT_ORDER) {
    const count = products[product];
    if (count <= 0) continue;
    const total = count * PRODUCT_PRICE[product];
    goods += count;
    money += total;
    events.push({ kind: 'message', text: `Jual ${formatNumber(count)} ${PRODUCT_NAME[product].toLowerCase()}: ${formatNumber(total)} koin.`, tone: 'ok' });
    products[product] = 0;
  }
  if (crops + goods === 0) return { state, events: [{ kind: 'message', text: 'Gudang kosong. Panen dulu sebelum menjual.', tone: 'warn' }] };
  events.unshift({ kind: 'message', text: `Semua hasil terjual: ${formatNumber(money - state.money)} koin.`, tone: 'ok' });
  events.unshift({ kind: 'sound', event: 'sell' });
  return { state: { ...state, money, inventory: emptyRecord<Crop>(), products }, events };
}

function only(state: ValleyState, text: string, tone: Tone, blocked = false): UseResult {
  return { state, events: blocked ? [{ kind: 'message', text, tone }, { kind: 'sound', event: 'blocked' }] : [{ kind: 'message', text, tone }] };
}

export function buySeed(state: ValleyState, crop: Crop, quantity: number): UseResult {
  const def = cropDef(crop);
  const cost = def.seed * quantity;
  if (seasonOf(state.day).id === 'dingin') return only(state, 'Toko benih tutup selama musim dingin.', 'warn');
  if (state.money < cost) return only(state, `Uang kurang ${cost - state.money} koin.`, 'warn', true);
  if (state.seeds[crop] + quantity > 99) return only(state, 'Benih sudah terlalu banyak.', 'warn');
  return {
    state: { ...state, money: state.money - cost, seeds: { ...state.seeds, [crop]: state.seeds[crop] + quantity } },
    events: [{ kind: 'sound', event: 'buy' }, { kind: 'message', text: `Beli ${quantity} benih ${def.name.toLowerCase()}: ${cost} koin.`, tone: 'ok' }],
  };
}

export function buyAnimal(state: ValleyState, kind: 'chicken' | 'cow'): UseResult {
  const limit = ANIMAL_LIMIT[kind];
  const name = kind === 'chicken' ? 'ayam' : 'sapi';
  const price = PRICES[kind];
  if (state.animals[kind] >= limit) return only(state, `Kandang ${name} sudah penuh (${limit}).`, 'warn', true);
  if (state.money < price) return only(state, `Uang kurang ${price - state.money} koin.`, 'warn', true);
  return {
    state: { ...state, money: state.money - price, animals: { ...state.animals, [kind]: state.animals[kind] + 1 } },
    events: [{ kind: 'sound', event: 'buy' }, { kind: 'message', text: `Beli seekor ${name}. Mulai besok ia memberi hasil.`, tone: 'ok' }],
  };
}

export function currentQuest(state: ValleyState): Quest | null {
  return QUESTS[state.questIndex] ?? null;
}

export function completeQuest(state: ValleyState): UseResult {
  const quest = currentQuest(state);
  if (!quest) return only(state, 'Semua permintaan tetangga sudah dipenuhi. Lembah bangga padamu.', 'ok');
  const have = state.inventory[quest.crop];
  if (have < quest.need) return only(state, `Butuh ${quest.need - have} ${cropDef(quest.crop).name.toLowerCase()} lagi untuk ${quest.npc}.`, 'warn');
  return {
    state: { ...state, money: state.money + quest.reward, inventory: { ...state.inventory, [quest.crop]: have - quest.need }, questIndex: state.questIndex + 1 },
    events: [
      { kind: 'sound', event: 'sell' },
      { kind: 'message', text: `Permintaan ${quest.npc} selesai. Upah ${quest.reward} koin.`, tone: 'ok' },
    ],
  };
}
