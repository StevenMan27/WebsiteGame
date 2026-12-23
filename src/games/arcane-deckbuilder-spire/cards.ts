export type CardKind = 'attack' | 'skill' | 'power';
export type CardRarity = 'starter' | 'common' | 'uncommon' | 'rare';

export interface CardDef {
  id: string;
  name: string;
  kind: CardKind;
  rarity: CardRarity;
  cost: number;
  dmg?: number;
  hits?: number;
  block?: number;
  draw?: number;
  energy?: number;
  vuln?: number;
  weak?: number;
  poison?: number;
  strength?: number;
  heal?: number;
  exhaust?: boolean;
  ethereal?: boolean;
}

type RawCard = readonly [id: string, name: string, kind: CardKind, rarity: CardRarity, cost: number, fx: Omit<CardDef, 'id' | 'name' | 'kind' | 'rarity' | 'cost'>];

const RAW_CARDS: readonly RawCard[] = [
  ['c01', 'Tebas', 'attack', 'starter', 1, { dmg: 6 }],
  ['c02', 'Tangkis', 'skill', 'starter', 1, { block: 5 }],
  ['c03', 'Pukulan Berat', 'attack', 'starter', 2, { dmg: 10, vuln: 2 }],
  ['c04', 'Bola Api', 'attack', 'common', 1, { dmg: 8 }],
  ['c05', 'Perisai Rune', 'skill', 'common', 1, { block: 8 }],
  ['c06', 'Tusuk Ganda', 'attack', 'common', 1, { dmg: 4, hits: 2 }],
  ['c07', 'Panah Lemah', 'attack', 'common', 1, { dmg: 5, weak: 2 }],
  ['c08', 'Mantra Racun', 'skill', 'common', 1, { poison: 5 }],
  ['c09', 'Fokus Mana', 'skill', 'common', 0, { energy: 1, exhaust: true }],
  ['c10', 'Langkah Cepat', 'skill', 'common', 1, { block: 4, draw: 2 }],
  ['c11', 'Kilat Sihir', 'attack', 'common', 1, { dmg: 7, draw: 1 }],
  ['c12', 'Hantam Besi', 'attack', 'common', 2, { dmg: 14 }],
  ['c13', 'Dinding Es', 'skill', 'common', 2, { block: 14 }],
  ['c14', 'Jarum Bayang', 'attack', 'common', 0, { dmg: 4, exhaust: true }],
  ['c15', 'Doa Tenang', 'skill', 'common', 0, { block: 4, exhaust: true }],
  ['c16', 'Ledakan Debu', 'attack', 'common', 1, { dmg: 6, weak: 1 }],
  ['c17', 'Celah Armor', 'attack', 'common', 1, { dmg: 6, vuln: 1 }],
  ['c18', 'Rantai Racun', 'attack', 'common', 1, { dmg: 4, poison: 3 }],
  ['c19', 'Lompat Waktu', 'skill', 'common', 1, { draw: 2, ethereal: true }],
  ['c20', 'Aura Baja', 'skill', 'common', 1, { block: 7, strength: 1 }],
  ['c21', 'Bara Ganda', 'attack', 'common', 1, { dmg: 5, hits: 2 }],
  ['c22', 'Perisai Angin', 'skill', 'common', 1, { block: 6, draw: 1 }],
  ['c23', 'Sengatan', 'attack', 'common', 1, { dmg: 7, poison: 2 }],
  ['c24', 'Benteng Mini', 'skill', 'common', 1, { block: 9 }],
  ['c25', 'Pedang Cahaya', 'attack', 'uncommon', 1, { dmg: 11 }],
  ['c26', 'Badai Pisau', 'attack', 'uncommon', 2, { dmg: 5, hits: 3 }],
  ['c27', 'Kubah Aegis', 'skill', 'uncommon', 2, { block: 18, weak: 1 }],
  ['c28', 'Kabut Racun', 'skill', 'uncommon', 1, { poison: 7, weak: 1 }],
  ['c29', 'Darah Naga', 'power', 'uncommon', 1, { strength: 2 }],
  ['c30', 'Ritual Mana', 'skill', 'uncommon', 0, { energy: 2, exhaust: true }],
  ['c31', 'Tebas Retak', 'attack', 'uncommon', 2, { dmg: 15, vuln: 2 }],
  ['c32', 'Cermin Sihir', 'skill', 'uncommon', 1, { block: 11, draw: 1 }],
  ['c33', 'Bola Petir', 'attack', 'uncommon', 2, { dmg: 18, ethereal: true }],
  ['c34', 'Taring Kobra', 'attack', 'uncommon', 1, { dmg: 8, poison: 4 }],
  ['c35', 'Cahaya Embun', 'skill', 'uncommon', 1, { heal: 6, exhaust: true }],
  ['c36', 'Semangat Tempur', 'power', 'uncommon', 2, { strength: 3 }],
  ['c37', 'Gerhana', 'attack', 'uncommon', 1, { dmg: 9, block: 5 }],
  ['c38', 'Roda Takdir', 'skill', 'uncommon', 1, { draw: 3, energy: 1, exhaust: true }],
  ['c39', 'Sumpah Besi', 'skill', 'uncommon', 2, { block: 20 }],
  ['c40', 'Tombak Astral', 'attack', 'uncommon', 2, { dmg: 12, hits: 2 }],
  ['c41', 'Racun Pekat', 'skill', 'uncommon', 2, { poison: 11 }],
  ['c42', 'Aksi Refleks', 'attack', 'uncommon', 0, { dmg: 6, draw: 1, exhaust: true }],
  ['c43', 'Pukulan Sunyi', 'attack', 'uncommon', 1, { dmg: 9, weak: 2 }],
  ['c44', 'Tangan Bintang', 'skill', 'uncommon', 1, { block: 8, energy: 1 }],
  ['c45', 'Teras Baja', 'power', 'uncommon', 1, { block: 6, strength: 1 }],
  ['c46', 'Meteor Kecil', 'attack', 'uncommon', 2, { dmg: 20 }],
  ['c47', 'Elixir Ringan', 'skill', 'uncommon', 0, { heal: 5, draw: 1, exhaust: true }],
  ['c48', 'Jaring Sihir', 'skill', 'uncommon', 1, { block: 6, vuln: 2, weak: 2 }],
  ['c49', 'Supernova', 'attack', 'rare', 3, { dmg: 32, vuln: 2, exhaust: true }],
  ['c50', 'Bentuk Void', 'power', 'rare', 2, { strength: 4, block: 6 }],
  ['c51', 'Hujan Bintang', 'attack', 'rare', 2, { dmg: 7, hits: 4 }],
  ['c52', 'Tameng Abadi', 'skill', 'rare', 2, { block: 28, exhaust: true }],
  ['c53', 'Wabah Abyss', 'skill', 'rare', 2, { poison: 16, exhaust: true }],
  ['c54', 'Matahari Kembar', 'attack', 'rare', 2, { dmg: 16, hits: 2, ethereal: true }],
  ['c55', 'Denyut Waktu', 'skill', 'rare', 1, { energy: 2, draw: 2, exhaust: true }],
  ['c56', 'Anugerah Surya', 'skill', 'rare', 1, { heal: 12, block: 8, exhaust: true }],
  ['c57', 'Sinar Kosmik', 'attack', 'rare', 3, { dmg: 36 }],
  ['c58', 'Jubah Phoenix', 'power', 'rare', 1, { heal: 8, strength: 2 }],
  ['c59', 'Retakan Realitas', 'attack', 'rare', 2, { dmg: 22, weak: 3, vuln: 3 }],
  ['c60', 'Kristal Murni', 'skill', 'rare', 0, { energy: 3, exhaust: true }],
  ['c61', 'Belati Akhir', 'attack', 'rare', 1, { dmg: 14, poison: 6 }],
  ['c62', 'Zirah Titan', 'skill', 'rare', 2, { block: 24, strength: 2 }],
  ['c63', 'Gema Menara', 'attack', 'rare', 1, { dmg: 8, hits: 2, draw: 1 }],
  ['c64', 'Berkah Bintang', 'skill', 'rare', 1, { block: 12, heal: 6, exhaust: true }],
  ['c65', 'Hukum Gravitasi', 'attack', 'rare', 2, { dmg: 26, weak: 2 }],
  ['c66', 'Kelahiran Nova', 'power', 'rare', 2, { strength: 5, exhaust: true }],
];

export const CARDS: readonly CardDef[] = RAW_CARDS.map(([id, name, kind, rarity, cost, fx]) => ({
  id, name, kind, rarity, cost, ...fx,
}));

const FALLBACK_CARD: CardDef = { id: 'c01', name: 'Tebas', kind: 'attack', rarity: 'starter', cost: 1, dmg: 6 };

export function getCardDef(id: string): CardDef {
  return CARDS.find((c) => c.id === id) ?? FALLBACK_CARD;
}

export function resolveCardStats(def: CardDef, upgraded: boolean): CardDef {
  if (!upgraded) return def;
  return {
    ...def,
    name: `${def.name}+`,
    dmg: def.dmg ? Math.round(def.dmg * 1.35) + 1 : undefined,
    block: def.block ? Math.round(def.block * 1.35) + 1 : undefined,
    poison: def.poison ? def.poison + 2 : undefined,
    strength: def.strength ? def.strength + 1 : undefined,
    vuln: def.vuln ? def.vuln + 1 : undefined,
    weak: def.weak ? def.weak + 1 : undefined,
    heal: def.heal ? def.heal + 3 : undefined,
    draw: def.draw ? def.draw + 1 : undefined,
  };
}

export function createStarterDeck(): { id: string; upgraded: boolean }[] {
  return [
    { id: 'c01', upgraded: false }, { id: 'c01', upgraded: false }, { id: 'c01', upgraded: false },
    { id: 'c01', upgraded: false }, { id: 'c02', upgraded: false }, { id: 'c02', upgraded: false },
    { id: 'c02', upgraded: false }, { id: 'c02', upgraded: false }, { id: 'c03', upgraded: false },
    { id: 'c08', upgraded: false },
  ];
}
