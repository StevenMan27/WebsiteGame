import { clampFinite, isRecord, sanitizeUserText } from '../../engine/security';
import { readStorageJson, writeStorageJson } from '../../engine/useStorage';
import { ALL_EVENTS, DEFAULT_EVENT, type DynastyEvent, type EventChoice, type PillarKey } from './events';
import { createInitialProvinces, type ProvinceState } from './mapProvinces';

export const SAVE_SCHEMA_VERSION = 1;
export const MAX_SEASONS = 400; // 100 years x 4 seasons
export const ENDINGS_KEY = 'endings_kingdom-chronicles-rpg';

export const SEASONS_KC: readonly { name: string; bg: string; accent: string }[] = [
  { name: 'Semi', bg: '#ECFDF5', accent: '#16A34A' },
  { name: 'Panas', bg: '#FFFBEB', accent: '#D97706' },
  { name: 'Gugur', bg: '#FFF7ED', accent: '#EA580C' },
  { name: 'Dingin', bg: '#EFF6FF', accent: '#2563EB' },
];

export const PILLAR_KEYS: readonly PillarKey[] = ['kas', 'pangan', 'rakyat', 'militer', 'sains'];
export const PILLAR_LABELS: Record<PillarKey, string> = {
  kas: 'Kas', pangan: 'Pangan', rakyat: 'Rakyat', militer: 'Militer', sains: 'Sains',
};

export interface EndingDef { id: string; title: string; desc: string; }
export const SECRET_ENDINGS: readonly EndingDef[] = [
  { id: 'golden_century', title: 'Abad Keemasan', desc: 'Tahan 400 musim dengan semua pilar seimbang di atas 45.' },
  { id: 'star_citadel', title: 'Kota Bintang', desc: 'Bangun Observatorium Agung dan capai Sains >= 90.' },
  { id: 'grand_alliance', title: 'Arsitek Perdamaian', desc: 'Bentuk Aliansi Agung dengan Rakyat >= 80.' },
  { id: 'iron_bastion', title: 'Benteng Abadi', desc: 'Militer mencapai 95 dengan Benteng Kembar.' },
  { id: 'merchant_empire', title: 'Imperium Emas', desc: 'Kas mencapai 95 melalui perdagangan dan pajak.' },
  { id: 'breadbasket', title: 'Lumbung Dunia', desc: 'Pangan mencapai 95 tanpa kelaparan.' },
  { id: 'fall_bankrupt', title: 'Tahta Bangkrut', desc: 'Kas kerajaan jatuh ke 0.' },
  { id: 'fall_famine', title: 'Musim Paceklik', desc: 'Pangan kerajaan jatuh ke 0.' },
  { id: 'fall_revolt', title: 'Revolusi Rakyat', desc: 'Kepercayaan Rakyat jatuh ke 0.' },
  { id: 'fall_siege', title: 'Runtuhnya Tembok', desc: 'Militer atau Sains jatuh ke 0.' },
];

const RULER_NAMES: readonly string[] = ['Arjuna I', 'Sari II', 'Bima III', 'Laras IV', 'Darma V', 'Nadia VI'];
const RULER_TRAITS: readonly { name: string; bonus: PillarKey }[] = [
  { name: 'Bijak (+Sains)', bonus: 'sains' },
  { name: 'Dermawan (+Rakyat)', bonus: 'rakyat' },
  { name: 'Bendahara (+Kas)', bonus: 'kas' },
  { name: 'Agraris (+Pangan)', bonus: 'pangan' },
  { name: 'Panglima (+Militer)', bonus: 'militer' },
];

export interface ChronicleEntry { season: number; year: number; text: string; }
export interface DynastySave {
  season: number; // 1..400
  generation: number;
  rulerName: string;
  rulerTrait: string;
  traitBonus: PillarKey;
  pillars: Record<PillarKey, number>;
  provinces: ProvinceState[];
  flags: string[];
  pendingChainId: string | null;
  chronicle: ChronicleEntry[];
  activeEventId: string;
  endedId: string | null;
}

export function clampPillar(v: number): number { return Math.max(0, Math.min(100, Math.round(v))); }

export function pickNextEvent(save: Pick<DynastySave, 'season' | 'flags' | 'pendingChainId'>): DynastyEvent {
  if (save.pendingChainId) {
    const chained = ALL_EVENTS.find((e) => e.id === save.pendingChainId);
    if (chained) return chained;
  }
  const pool = ALL_EVENTS.filter((e) => {
    if (e.minSeason && save.season < e.minSeason) return false;
    if (e.requiresFlag && !save.flags.includes(e.requiresFlag)) return false;
    return true;
  });
  const list = pool.length > 0 ? pool : ALL_EVENTS;
  return list[Math.floor(Math.random() * list.length)] ?? DEFAULT_EVENT;
}

export function createInitialDynasty(): DynastySave {
  const base: DynastySave = {
    season: 1, generation: 1, rulerName: 'Arjuna I', rulerTrait: 'Bijak (+Sains)', traitBonus: 'sains',
    pillars: { kas: 58, pangan: 60, rakyat: 62, militer: 54, sains: 52 },
    provinces: createInitialProvinces(),
    flags: [], pendingChainId: null,
    chronicle: [{ season: 1, year: 1, text: 'Arjuna I naik tahta memulai dinasti 100 tahun.' }],
    activeEventId: ALL_EVENTS[0]?.id ?? DEFAULT_EVENT.id,
    endedId: null,
  };
  return base;
}

export function evaluateEnding(save: DynastySave): string | null {
  if (save.pillars.kas <= 0) return 'fall_bankrupt';
  if (save.pillars.pangan <= 0) return 'fall_famine';
  if (save.pillars.rakyat <= 0) return 'fall_revolt';
  if (save.pillars.militer <= 0 || save.pillars.sains <= 0) return 'fall_siege';
  if (save.flags.includes('star_tower') && save.pillars.sains >= 90) return 'star_citadel';
  if (save.flags.includes('grand_alliance') && save.pillars.rakyat >= 80) return 'grand_alliance';
  if (save.flags.includes('twin_fort') && save.pillars.militer >= 95) return 'iron_bastion';
  if (save.pillars.kas >= 95) return 'merchant_empire';
  if (save.pillars.pangan >= 95) return 'breadbasket';
  if (save.season >= MAX_SEASONS) return 'golden_century';
  return null;
}

export function applyDecision(save: DynastySave, choice: EventChoice): { next: DynastySave; heirChanged: boolean } {
  const pillars: Record<PillarKey, number> = { ...save.pillars };
  for (const k of PILLAR_KEYS) {
    pillars[k] = clampPillar(pillars[k] + (choice.delta[k] ?? 0));
  }
  // Province passive tick + tax effect
  let taxKas = 0; let taxRakyat = 0;
  for (const p of save.provinces) {
    if (p.tax === 'high') { taxKas += 1; taxRakyat -= 1; }
    else if (p.tax === 'low') { taxRakyat += 1; taxKas -= 1; }
    if (p.building === 'farm') pillars.pangan = clampPillar(pillars.pangan + (p.level > 0 ? 1 : 0));
    if (p.building === 'market') pillars.kas = clampPillar(pillars.kas + (p.level > 0 ? 1 : 0));
    if (p.building === 'fort') pillars.militer = clampPillar(pillars.militer + (p.level > 0 ? 1 : 0));
    if (p.building === 'academy') pillars.sains = clampPillar(pillars.sains + (p.level > 0 ? 1 : 0));
  }
  pillars.kas = clampPillar(pillars.kas + Math.round(taxKas / 3));
  pillars.rakyat = clampPillar(pillars.rakyat + Math.round(taxRakyat / 3));
  // Subtle ruler trait bonus every 4 seasons
  if (save.season % 4 === 0) pillars[save.traitBonus] = clampPillar(pillars[save.traitBonus] + 2);

  const flags = choice.setFlag && !save.flags.includes(choice.setFlag) ? [...save.flags, choice.setFlag] : save.flags;
  const nextSeason = save.season + 1;
  const year = Math.floor((nextSeason - 1) / 4) + 1;
  let generation = save.generation; let rulerName = save.rulerName; let rulerTrait = save.rulerTrait; let traitBonus = save.traitBonus;
  let heirChanged = false;
  const chronicle = [...save.chronicle.slice(-59), { season: save.season, year, text: sanitizeUserText(choice.logText, 120) }];

  if (nextSeason <= MAX_SEASONS && nextSeason % 80 === 1) {
    generation += 1;
    heirChanged = true;
    rulerName = RULER_NAMES[(generation - 1) % RULER_NAMES.length] ?? `Penguasa ${generation}`;
    const tr = RULER_TRAITS[generation % RULER_TRAITS.length] ?? RULER_TRAITS[0];
    rulerTrait = tr?.name ?? 'Bijak (+Sains)';
    traitBonus = tr?.bonus ?? 'sains';
    chronicle.push({ season: nextSeason, year, text: `Suksesi tahta: ${rulerName} (${rulerTrait}) memimpin kerajaan.` });
  }

  const draft: DynastySave = {
    ...save, season: Math.min(MAX_SEASONS, nextSeason), generation, rulerName, rulerTrait, traitBonus,
    pillars, flags, pendingChainId: choice.chainId ?? null, chronicle,
  };
  const endedId = evaluateEnding(draft);
  const nextEv = pickNextEvent(draft);
  return { next: { ...draft, endedId, activeEventId: nextEv.id }, heirChanged };
}

export function validateUnlockedEndings(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set(SECRET_ENDINGS.map((e) => e.id));
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const clean = sanitizeUserText(item, 48);
    if (valid.has(clean) && !out.includes(clean)) out.push(clean);
  }
  return out;
}

export function loadUnlockedEndings(): string[] {
  const stored = readStorageJson<unknown>(ENDINGS_KEY, [], validateUnlockedEndings);
  return validateUnlockedEndings(stored);
}

export function saveUnlockedEnding(id: string): string[] {
  const list = loadUnlockedEndings();
  const cleanId = sanitizeUserText(id, 48);
  const valid = SECRET_ENDINGS.some((e) => e.id === cleanId);
  if (valid && !list.includes(cleanId)) list.push(cleanId);
  writeStorageJson(ENDINGS_KEY, list);
  return list;
}

export function exportChronicleText(save: DynastySave): void {
  const lines = [
    `KINGDOM CHRONICLES - ${save.rulerName} (Gen ${save.generation})`,
    `Tahun ${Math.floor((save.season - 1) / 4) + 1} · Musim ${save.season}/${MAX_SEASONS}`,
    `Pilar: Kas=${save.pillars.kas} Pangan=${save.pillars.pangan} Rakyat=${save.pillars.rakyat} Militer=${save.pillars.militer} Sains=${save.pillars.sains}`,
    '',
    ...save.chronicle.map((c) => `[Thn ${c.year} · M${c.season}] ${sanitizeUserText(c.text, 140)}`),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kingdom-chronicles-y${Math.floor((save.season - 1) / 4) + 1}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export function validateDynastySave(raw: unknown): DynastySave | null {
  if (!isRecord(raw)) return null;
  const pRaw = isRecord(raw['pillars']) ? raw['pillars'] : {};
  const bonus = raw['traitBonus'];
  const traitBonus: PillarKey = PILLAR_KEYS.find((k) => k === bonus) ?? 'sains';
  const provinces = Array.isArray(raw['provinces']) && raw['provinces'].length === 12
    ? raw['provinces'].map((item, idx): ProvinceState => {
        if (!isRecord(item)) return { id: idx + 1, tax: 'normal', building: 'none', level: 0 };
        const t = item['tax']; const b = item['building'];
        return {
          id: idx + 1,
          tax: t === 'low' || t === 'high' ? t : 'normal',
          building: b === 'farm' || b === 'market' || b === 'fort' || b === 'academy' ? b : 'none',
          level: Math.floor(clampFinite(item['level'], 0, 3, 0)),
        };
      })
    : createInitialProvinces();
  return {
    season: Math.floor(clampFinite(raw['season'], 1, MAX_SEASONS, 1)),
    generation: Math.floor(clampFinite(raw['generation'], 1, 20, 1)),
    rulerName: sanitizeUserText(typeof raw['rulerName'] === 'string' ? raw['rulerName'] : 'Arjuna I', 32) || 'Arjuna I',
    rulerTrait: sanitizeUserText(typeof raw['rulerTrait'] === 'string' ? raw['rulerTrait'] : 'Bijak (+Sains)', 32) || 'Bijak (+Sains)',
    traitBonus,
    pillars: {
      kas: Math.floor(clampFinite(pRaw['kas'], 0, 100, 58)),
      pangan: Math.floor(clampFinite(pRaw['pangan'], 0, 100, 60)),
      rakyat: Math.floor(clampFinite(pRaw['rakyat'], 0, 100, 62)),
      militer: Math.floor(clampFinite(pRaw['militer'], 0, 100, 54)),
      sains: Math.floor(clampFinite(pRaw['sains'], 0, 100, 52)),
    },
    provinces,
    flags: Array.isArray(raw['flags']) ? raw['flags'].filter((f): f is string => typeof f === 'string').slice(0, 40) : [],
    pendingChainId: typeof raw['pendingChainId'] === 'string' ? raw['pendingChainId'] : null,
    chronicle: Array.isArray(raw['chronicle'])
      ? raw['chronicle'].filter(isRecord).slice(-60).map((c) => ({
          season: Math.floor(clampFinite(c['season'], 1, MAX_SEASONS, 1)),
          year: Math.floor(clampFinite(c['year'], 1, 100, 1)),
          text: sanitizeUserText(typeof c['text'] === 'string' ? c['text'] : '', 140),
        }))
      : [],
    activeEventId: typeof raw['activeEventId'] === 'string' ? raw['activeEventId'] : DEFAULT_EVENT.id,
    endedId: typeof raw['endedId'] === 'string' ? raw['endedId'] : null,
  };
}
