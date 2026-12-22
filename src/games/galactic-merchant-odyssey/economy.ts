import { clampFinite, isRecord } from '../../engine/security';
import { seededRandom } from '../../engine/mathUtils';
import { STAR_SYSTEMS, getStarSystem, type EconomyKind, type FactionId } from './galaxy';
import { SHIP_CLASSES, SHIP_MODULES, getShipClass } from './ships';

export const SAVE_SCHEMA_VERSION = 1;

export interface CommodityDef {
  id: string;
  name: string;
  basePrice: number;
  cheapAt: EconomyKind;
  highAt: EconomyKind;
}

export const COMMODITIES: readonly CommodityDef[] = [
  { id: 'grain', name: 'Gandum Surya', basePrice: 24, cheapAt: 'agri', highAt: 'mining' },
  { id: 'water', name: 'Air Murni', basePrice: 20, cheapAt: 'agri', highAt: 'industrial' },
  { id: 'ore', name: 'Bijih Besi', basePrice: 32, cheapAt: 'mining', highAt: 'industrial' },
  { id: 'crystal', name: 'Kristal Energi', basePrice: 75, cheapAt: 'mining', highAt: 'tech' },
  { id: 'alloy', name: 'Alloy Kapal', basePrice: 64, cheapAt: 'industrial', highAt: 'hub' },
  { id: 'tools', name: 'Alat Presisi', basePrice: 52, cheapAt: 'industrial', highAt: 'mining' },
  { id: 'meds', name: 'Medis Bio', basePrice: 88, cheapAt: 'tech', highAt: 'agri' },
  { id: 'chips', name: 'Mikrochip', basePrice: 112, cheapAt: 'tech', highAt: 'industrial' },
  { id: 'spices', name: 'Rempah Nebula', basePrice: 95, cheapAt: 'agri', highAt: 'hub' },
  { id: 'fuelcell', name: 'Sel Plasma', basePrice: 130, cheapAt: 'industrial', highAt: 'hub' },
  { id: 'optics', name: 'Optik Kuantum', basePrice: 165, cheapAt: 'tech', highAt: 'mining' },
  { id: 'lux', name: 'Sutera Bintang', basePrice: 145, cheapAt: 'hub', highAt: 'tech' },
  { id: 'titanium', name: 'Titanium', basePrice: 118, cheapAt: 'mining', highAt: 'hub' },
  { id: 'ai', name: 'Core AI', basePrice: 220, cheapAt: 'tech', highAt: 'hub' },
  { id: 'relics', name: 'Artefak Kuno', basePrice: 280, cheapAt: 'hub', highAt: 'tech' },
];

export interface MarketQuote {
  id: string;
  price: number;
  trend: 'up' | 'down' | 'flat';
}

export interface ContractDef {
  id: string;
  targetSystemId: string;
  commodityId: string;
  qty: number;
  reward: number;
}

export interface MerchantSaveState {
  day: number;
  credits: number;
  systemId: string;
  fuel: number;
  hull: number;
  shipId: string;
  modules: string[];
  cargo: Record<string, number>;
  rep: Record<FactionId, number>;
  stationStage: number; // 0..5
  wins: number;
  contract: ContractDef | null;
}

export interface ShipStats {
  cargoCap: number;
  cargoUsed: number;
  maxFuel: number;
  maxHull: number;
  atk: number;
  fuelDiscount: number;
}

export function createInitialMerchantSave(): MerchantSaveState {
  return {
    day: 1,
    credits: 320,
    systemId: 'sol',
    fuel: 60,
    hull: 60,
    shipId: 'shuttle',
    modules: [],
    cargo: {},
    rep: { federation: 10, guild: 10, syndicate: 0, frontier: 0 },
    stationStage: 0,
    wins: 0,
    contract: null,
  };
}

export function computeShipStats(save: MerchantSaveState): ShipStats {
  const cls = getShipClass(save.shipId);
  let cargoCap = cls.cargo;
  let maxFuel = cls.maxFuel;
  let maxHull = cls.maxHull;
  let atk = cls.atk;
  let fuelDiscount = 0;

  for (const modId of save.modules) {
    const mod = SHIP_MODULES.find((m) => m.id === modId);
    if (!mod) continue;
    cargoCap += mod.cargoBonus ?? 0;
    maxFuel += mod.fuelBonus ?? 0;
    maxHull += mod.hullBonus ?? 0;
    atk += mod.atkBonus ?? 0;
    fuelDiscount = Math.max(fuelDiscount, mod.fuelDiscount ?? 0);
  }
  const cargoUsed = Object.values(save.cargo).reduce((sum, n) => sum + Math.max(0, n), 0);
  return { cargoCap, cargoUsed, maxFuel, maxHull, atk, fuelDiscount };
}

export function computeMarketQuotes(systemId: string, day: number): MarketQuote[] {
  const sys = getStarSystem(systemId);
  let hash = 0;
  for (let i = 0; i < systemId.length; i += 1) hash = (hash * 31 + systemId.charCodeAt(i)) | 0;
  const rand = seededRandom((hash ^ Math.imul(day, 7919)) >>> 0);

  return COMMODITIES.map((c) => {
    let mult = 0.85 + rand() * 0.34;
    if (sys.economy === c.cheapAt) mult *= 0.66;
    if (sys.economy === c.highAt) mult *= 1.38;
    const price = Math.max(8, Math.round(c.basePrice * mult));
    const trend: MarketQuote['trend'] = price < c.basePrice * 0.88 ? 'down' : price > c.basePrice * 1.15 ? 'up' : 'flat';
    return { id: c.id, price, trend };
  });
}

export function generateContract(currentSystemId: string, day: number): ContractDef {
  const rand = seededRandom((day * 4999) >>> 0);
  const targets = STAR_SYSTEMS.filter((s) => s.id !== currentSystemId);
  const target = targets[Math.floor(rand() * targets.length)] ?? { id: 'alpha', name: 'Alpha Centauri', x: 40, y: 38, faction: 'federation' as const, economy: 'agri' as const, danger: 1, color: '#4ADE80' };
  const com = COMMODITIES[Math.floor(rand() * Math.min(8, COMMODITIES.length))] ?? { id: 'grain', name: 'Gandum Surya', basePrice: 24, cheapAt: 'agri' as const, highAt: 'mining' as const };
  const qty = 3 + Math.floor(rand() * 5);
  return {
    id: `ct_${day}_${target.id}`,
    targetSystemId: target.id,
    commodityId: com.id,
    qty,
    reward: Math.round(com.basePrice * qty * 1.85 + 90),
  };
}

export function validateMerchantSave(raw: unknown): MerchantSaveState | null {
  if (!isRecord(raw)) return null;
  const sysIds = new Set(STAR_SYSTEMS.map((s) => s.id));
  const shipIds = new Set(SHIP_CLASSES.map((s) => s.id));
  const modIds = new Set(SHIP_MODULES.map((m) => m.id));
  const comIds = new Set(COMMODITIES.map((c) => c.id));

  const cargo: Record<string, number> = {};
  if (isRecord(raw['cargo'])) {
    for (const k of Object.keys(raw['cargo'])) {
      if (!comIds.has(k)) continue;
      const qty = Math.floor(clampFinite(raw['cargo'][k], 0, 5000, 0));
      if (qty > 0) cargo[k] = qty;
    }
  }
  const repRaw = isRecord(raw['rep']) ? raw['rep'] : {};
  const shipId = typeof raw['shipId'] === 'string' && shipIds.has(raw['shipId']) ? raw['shipId'] : 'shuttle';
  const cls = getShipClass(shipId);
  return {
    day: Math.floor(clampFinite(raw['day'], 1, 999_999, 1)),
    credits: Math.floor(clampFinite(raw['credits'], 0, 100_000_000, 320)),
    systemId: typeof raw['systemId'] === 'string' && sysIds.has(raw['systemId']) ? raw['systemId'] : 'sol',
    fuel: Math.floor(clampFinite(raw['fuel'], 0, 999, cls.maxFuel)),
    hull: Math.floor(clampFinite(raw['hull'], 1, 9999, cls.maxHull)),
    shipId,
    modules: Array.isArray(raw['modules']) ? Array.from(new Set(raw['modules'].filter((id): id is string => typeof id === 'string' && modIds.has(id)))) : [],
    cargo,
    rep: {
      federation: Math.floor(clampFinite(repRaw['federation'], -100, 100, 0)),
      guild: Math.floor(clampFinite(repRaw['guild'], -100, 100, 0)),
      syndicate: Math.floor(clampFinite(repRaw['syndicate'], -100, 100, 0)),
      frontier: Math.floor(clampFinite(repRaw['frontier'], -100, 100, 0)),
    },
    stationStage: Math.floor(clampFinite(raw['stationStage'], 0, 5, 0)),
    wins: Math.floor(clampFinite(raw['wins'], 0, 999, 0)),
    contract: null,
  };
}
