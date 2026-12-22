export type CivResId = 'food' | 'wood' | 'ore' | 'gold' | 'science' | 'power' | 'culture' | 'alloy';
export type BiomeId = 'plains' | 'river' | 'forest' | 'mountain' | 'coast';

export interface CivResDef { id: CivResId; name: string; color: string; }
export interface EraInfo { id: number; name: string; color: string; }
export interface BuildingDef {
  id: string; name: string; era: number; glyph: string; color: string;
  cost: Partial<Record<CivResId, number>>;
  prod: Partial<Record<CivResId, number>>;
  popBonus: number;
  adj?: { target: BiomeId | string; res: CivResId; bonusPct: number; label: string };
  wonder?: boolean;
}
export interface TechDef { id: string; name: string; era: number; costSci: number; bonus: string; }
export interface CivEventDef {
  id: string; title: string; desc: string; eraMin: number;
  delta: Partial<Record<CivResId, number>>;
}

export const CIV_RESOURCES: readonly CivResDef[] = [
  { id: 'food', name: 'Pangan', color: '#4ADE80' },
  { id: 'wood', name: 'Kayu', color: '#B45309' },
  { id: 'ore', name: 'Bijih', color: '#94A3B8' },
  { id: 'gold', name: 'Emas', color: '#FACC15' },
  { id: 'science', name: 'Riset', color: '#38BDF8' },
  { id: 'power', name: 'Daya', color: '#F97316' },
  { id: 'culture', name: 'Budaya', color: '#C084FC' },
  { id: 'alloy', name: 'Alloy', color: '#22D3EE' },
];

export const CIV_ERAS: readonly EraInfo[] = [
  { id: 1, name: 'Batu', color: '#A8A29E' },
  { id: 2, name: 'Perunggu', color: '#D97706' },
  { id: 3, name: 'Besi', color: '#64748B' },
  { id: 4, name: 'Pertengahan', color: '#2563EB' },
  { id: 5, name: 'Industri', color: '#EA580C' },
  { id: 6, name: 'Modern', color: '#0EA5E9' },
  { id: 7, name: 'Informasi', color: '#8B5CF6' },
  { id: 8, name: 'Antariksa', color: '#22D3EE' },
];

export const BIOME_COLORS: Record<BiomeId, { label: string; fill: string }> = {
  plains: { label: 'Dataran', fill: '#4D7C0F' },
  river: { label: 'Sungai', fill: '#0284C7' },
  forest: { label: 'Hutan', fill: '#166534' },
  mountain: { label: 'Gunung', fill: '#64748B' },
  coast: { label: 'Pantai', fill: '#0EA5E9' },
};

export const BUILDINGS: readonly BuildingDef[] = [
  { id: 'hut', name: 'Pondok', era: 1, glyph: 'H', color: '#D97706', cost: { wood: 15 }, prod: { gold: 1 }, popBonus: 4 },
  { id: 'farm', name: 'Ladang', era: 1, glyph: 'F', color: '#65A30D', cost: { wood: 12 }, prod: { food: 4 }, popBonus: 0, adj: { target: 'river', res: 'food', bonusPct: 50, label: '+50% di tepi Sungai' } },
  { id: 'lumber', name: 'Kayu', era: 1, glyph: 'L', color: '#92400E', cost: { food: 10 }, prod: { wood: 4 }, popBonus: 0, adj: { target: 'forest', res: 'wood', bonusPct: 45, label: '+45% dekat Hutan' } },
  { id: 'quarry', name: 'Tambang Batu', era: 1, glyph: 'Q', color: '#94A3B8', cost: { wood: 20 }, prod: { ore: 3 }, popBonus: 0, adj: { target: 'mountain', res: 'ore', bonusPct: 40, label: '+40% dekat Gunung' } },
  { id: 'granary', name: 'Lumbung', era: 2, glyph: 'G', color: '#84CC16', cost: { wood: 28, ore: 10 }, prod: { food: 6, gold: 1 }, popBonus: 2 },
  { id: 'market', name: 'Pasar', era: 2, glyph: 'M', color: '#EAB308', cost: { wood: 30, ore: 12 }, prod: { gold: 5, culture: 1 }, popBonus: 0 },
  { id: 'harbor', name: 'Pelabuhan', era: 2, glyph: 'P', color: '#0284C7', cost: { wood: 38, ore: 16 }, prod: { food: 4, gold: 5 }, popBonus: 1, adj: { target: 'coast', res: 'gold', bonusPct: 50, label: '+50% dekat Pantai' } },
  { id: 'library', name: 'Perpustakaan', era: 2, glyph: 'B', color: '#38BDF8', cost: { wood: 32, gold: 20 }, prod: { science: 4, culture: 2 }, popBonus: 0 },
  { id: 'mine', name: 'Tambang Besi', era: 3, glyph: 'I', color: '#475569', cost: { wood: 40, gold: 30 }, prod: { ore: 7 }, popBonus: 0, adj: { target: 'mountain', res: 'ore', bonusPct: 40, label: '+40% dekat Gunung' } },
  { id: 'barracks', name: 'Barak', era: 3, glyph: 'K', color: '#B91C1C', cost: { ore: 28, gold: 30 }, prod: { gold: 3, culture: 2 }, popBonus: 3 },
  { id: 'aqueduct', name: 'Akuaduk', era: 3, glyph: 'A', color: '#38BDF8', cost: { ore: 32, wood: 24 }, prod: { food: 8 }, popBonus: 3, adj: { target: 'river', res: 'food', bonusPct: 40, label: '+40% dekat Sungai' } },
  { id: 'guild', name: 'Gilda Seni', era: 4, glyph: 'S', color: '#C084FC', cost: { gold: 55, wood: 45 }, prod: { culture: 6, gold: 5 }, popBonus: 0 },
  { id: 'town', name: 'Kota Menengah', era: 4, glyph: 'T', color: '#2563EB', cost: { wood: 55, ore: 40 }, prod: { gold: 6, science: 2 }, popBonus: 10 },
  { id: 'uni', name: 'Universitas', era: 4, glyph: 'U', color: '#0EA5E9', cost: { gold: 70, ore: 50 }, prod: { science: 9, culture: 3 }, popBonus: 0 },
  { id: 'windmill', name: 'Kincir Angin', era: 4, glyph: 'W', color: '#F59E0B', cost: { wood: 45, ore: 30 }, prod: { food: 10, power: 4 }, popBonus: 0 },
  { id: 'factory', name: 'Pabrik Uap', era: 5, glyph: 'X', color: '#EA580C', cost: { ore: 85, gold: 75 }, prod: { ore: 8, alloy: 4 }, popBonus: 0 },
  { id: 'coal', name: 'Pembangkit', era: 5, glyph: 'E', color: '#F97316', cost: { ore: 75, wood: 45 }, prod: { power: 16 }, popBonus: 0 },
  { id: 'rail', name: 'Stasiun Rel', era: 5, glyph: 'R', color: '#64748B', cost: { ore: 90, alloy: 20 }, prod: { gold: 12, ore: 4 }, popBonus: 2 },
  { id: 'lab', name: 'Lab Sains', era: 6, glyph: 'Y', color: '#22D3EE', cost: { alloy: 45, gold: 110 }, prod: { science: 15 }, popBonus: 0, adj: { target: 'uni', res: 'science', bonusPct: 30, label: '+30% dekat Universitas' } },
  { id: 'metro', name: 'Apartemen', era: 6, glyph: 'N', color: '#3B82F6', cost: { alloy: 40, ore: 80 }, prod: { gold: 10, culture: 4 }, popBonus: 20 },
  { id: 'solar', name: 'Ladang Surya', era: 6, glyph: 'O', color: '#FACC15', cost: { alloy: 50, gold: 90 }, prod: { power: 28 }, popBonus: 0 },
  { id: 'smelter', name: 'Alloy Arc', era: 6, glyph: 'Z', color: '#06B6D4', cost: { ore: 140, gold: 120 }, prod: { alloy: 11 }, popBonus: 0 },
  { id: 'datacenter', name: 'Pusat Data', era: 7, glyph: 'D', color: '#8B5CF6', cost: { alloy: 95, gold: 180 }, prod: { science: 26, gold: 14 }, popBonus: 0 },
  { id: 'arcology', name: 'Arkologi', era: 7, glyph: 'V', color: '#10B981', cost: { alloy: 120, culture: 90 }, prod: { food: 22, culture: 14 }, popBonus: 36 },
  { id: 'fusion', name: 'Reaktor Fusi', era: 7, glyph: 'J', color: '#38BDF8', cost: { alloy: 140, science: 200 }, prod: { power: 70 }, popBonus: 0 },
  { id: 'orbitlab', name: 'Lab Orbital', era: 8, glyph: 'Å', color: '#22D3EE', cost: { alloy: 200, gold: 320 }, prod: { science: 45, alloy: 12 }, popBonus: 0 },
  { id: 'launchpad', name: 'Landasan', era: 8, glyph: '▲', color: '#F43F5E', cost: { alloy: 260, ore: 280, gold: 400 }, prod: { science: 20, culture: 20 }, popBonus: 0 },
  { id: 'colony_ship', name: 'Kapal Koloni', era: 8, glyph: '★', color: '#FDE047', cost: { alloy: 420, science: 650, gold: 550 }, prod: { culture: 40 }, popBonus: 0, wonder: true },
];

export const WONDERS: readonly BuildingDef[] = [
  { id: 'w1', name: 'Piramida Batu', era: 2, glyph: '△', color: '#F59E0B', cost: { ore: 90, gold: 80 }, prod: { culture: 8, gold: 6 }, popBonus: 6, wonder: true },
  { id: 'w2', name: 'Perpustakaan Agung', era: 3, glyph: 'Ω', color: '#38BDF8', cost: { wood: 110, gold: 130 }, prod: { science: 14, culture: 8 }, popBonus: 0, wonder: true },
  { id: 'w3', name: 'Katedral Baja', era: 5, glyph: '✦', color: '#A78BFA', cost: { ore: 180, alloy: 60 }, prod: { culture: 18, gold: 14 }, popBonus: 10, wonder: true },
  { id: 'w4', name: 'Menara Kuantum', era: 7, glyph: '◈', color: '#22D3EE', cost: { alloy: 240, gold: 280 }, prod: { science: 36, power: 25 }, popBonus: 0, wonder: true },
  { id: 'w5', name: 'Gerbang Bintang', era: 8, glyph: '◎', color: '#FDE047', cost: { alloy: 360, science: 480 }, prod: { culture: 30, alloy: 16 }, popBonus: 20, wonder: true },
];

export const ALL_BUILDINGS: readonly BuildingDef[] = [...BUILDINGS, ...WONDERS];

const TECH_NAMES: readonly [string, number, number, string][] = [
  ['Api', 1, 12, 'Pangan +10%'], ['Roda', 1, 18, 'Kayu +12%'], ['Pertanian', 1, 22, 'Pangan +15%'], ['Pahat Batu', 1, 26, 'Bijih +12%'], ['Gerabah', 1, 30, 'Emas +10%'], ['Tulisan', 1, 38, 'Buka Era Perunggu'],
  ['Perunggu', 2, 46, 'Bijih +15%'], ['Irigasi', 2, 54, 'Pangan +20%'], ['Pelayaran', 2, 62, 'Emas +15%'], ['Kalender', 2, 70, 'Budaya +15%'], ['Matematika', 2, 80, 'Riset +15%'], ['Arsitektur', 2, 95, 'Buka Era Besi'],
  ['Metalurgi Besi', 3, 110, 'Bijih +20%'], ['Mata Uang', 3, 125, 'Emas +20%'], ['Hukum', 3, 140, 'Budaya +20%'], ['Teknik Sipil', 3, 155, 'Daya +15%'], ['Filsafat', 3, 170, 'Riset +20%'], ['Feodalisme', 3, 195, 'Buka Pertengahan'],
  ['Gilda Dagang', 4, 220, 'Emas +25%'], ['Percetakan', 4, 245, 'Riset +25%'], ['Navigasi', 4, 270, 'Pangan +20%'], ['Pendidikan', 4, 295, 'Budaya +25%'], ['Mekanika', 4, 320, 'Alloy +15%'], ['Pencerahan', 4, 360, 'Buka Era Industri'],
  ['Mesin Uap', 5, 400, 'Daya +25%'], ['Baja Bessemer', 5, 440, 'Alloy +25%'], ['Rel Kereta', 5, 480, 'Emas +25%'], ['Listrik', 5, 520, 'Daya +30%'], ['Kimia', 5, 560, 'Riset +25%'], ['Industrialisasi', 5, 620, 'Buka Era Modern'],
  ['Aerodinamika', 6, 680, 'Emas +25%'], ['Energi Surya', 6, 740, 'Daya +35%'], ['Semikonduktor', 6, 800, 'Riset +30%'], ['Bioteknologi', 6, 860, 'Pangan +30%'], ['Metalurgi Ringan', 6, 920, 'Alloy +30%'], ['Komputasi Awal', 6, 1000, 'Buka Era Informasi'],
  ['Internet', 7, 1120, 'Riset +35%'], ['Kecerdasan AI', 7, 1250, 'Semua +20%'], ['Fusi Bersih', 7, 1380, 'Daya +50%'], ['Nanoteknologi', 7, 1520, 'Alloy +35%'], ['Arkologi', 7, 1660, 'Budaya +35%'], ['Propulsi Ion', 7, 1850, 'Buka Era Antariksa'],
  ['Orbit Komersial', 8, 2100, 'Emas +35%'], ['Kriya Bintang', 8, 2400, 'Alloy +40%'], ['Koloni Antarbintang', 8, 2800, 'Semua +30%'],
];

export const TECHS: readonly TechDef[] = TECH_NAMES.map(([name, era, costSci, bonus], i) => ({
  id: `t${String(i + 1).padStart(2, '0')}`, name, era, costSci, bonus,
}));

export const CIV_EVENTS: readonly CivEventDef[] = [
  { id: 'ev1', title: 'Panen Raya', desc: 'Curah hujan ideal melimpahkan lumbung.', eraMin: 1, delta: { food: 40 } },
  { id: 'ev2', title: 'Hutan Subur', desc: 'Tim penebang menemukan kayu tua bermutu.', eraMin: 1, delta: { wood: 35 } },
  { id: 'ev3', title: 'Kafilah Dagang', desc: 'Pedagang singgah membayar pajak besar.', eraMin: 1, delta: { gold: 45 } },
  { id: 'ev4', title: 'Kemarau Singkat', desc: 'Stok pangan berkurang sementara.', eraMin: 1, delta: { food: -18 } },
  { id: 'ev5', title: 'Urat Bijih', desc: 'Tambang menemukan lapisan mineral kaya.', eraMin: 2, delta: { ore: 42 } },
  { id: 'ev6', title: 'Festival Musik', desc: 'Rakyat merayakan panen dengan karya seni.', eraMin: 2, delta: { culture: 30 } },
  { id: 'ev7', title: 'Cendekiawan Baru', desc: 'Catatan kuno mempercepat riset.', eraMin: 2, delta: { science: 36 } },
  { id: 'ev8', title: 'Pajak Kota', desc: 'Perdagangan meningkat tajam.', eraMin: 3, delta: { gold: 70 } },
  { id: 'ev9', title: 'Banjir Sungai', desc: 'Sebagian kayu hanyut tersapu air.', eraMin: 3, delta: { wood: -24 } },
  { id: 'ev10', title: 'Penemu Lokal', desc: 'Mekanik kota merancang roda baru.', eraMin: 3, delta: { science: 52 } },
  { id: 'ev11', title: 'Pesta Sastra', desc: 'Budaya berkembang pesat di gilda.', eraMin: 4, delta: { culture: 55 } },
  { id: 'ev12', title: 'Jalur Rempah', desc: 'Kapal pulang membawa emas melimpah.', eraMin: 4, delta: { gold: 95 } },
  { id: 'ev13', title: 'Runtuhnya Tembok', desc: 'Perbaikan memakan stok bijih.', eraMin: 4, delta: { ore: -28 } },
  { id: 'ev14', title: 'Revolusi Pabrik', desc: 'Output alloy meningkat sementara.', eraMin: 5, delta: { alloy: 45 } },
  { id: 'ev15', title: 'Pameran Dunia', desc: 'Dunia memuji kemajuan peradabanmu.', eraMin: 5, delta: { culture: 80, gold: 80 } },
  { id: 'ev16', title: 'Pemadaman Grid', desc: 'Gangguan jaringan menahan stok daya.', eraMin: 5, delta: { power: -20 } },
  { id: 'ev17', title: 'Terobosan Lab', desc: 'Eksperimen energi membuahkan data besar.', eraMin: 6, delta: { science: 120 } },
  { id: 'ev18', title: 'Boom Ekspor', desc: 'Kas peradaban melonjak tinggi.', eraMin: 6, delta: { gold: 150 } },
  { id: 'ev19', title: 'Hujan Meteor Kecil', desc: 'Sampel mineral langka jatuh dekat kota.', eraMin: 6, delta: { alloy: 60 } },
  { id: 'ev20', title: 'KTT Digital', desc: 'Riset dan budaya melompat serentak.', eraMin: 7, delta: { science: 180, culture: 110 } },
  { id: 'ev21', title: 'Efisiensi Fusi', desc: 'Daya cadangan meningkat drastis.', eraMin: 7, delta: { power: 50 } },
  { id: 'ev22', title: 'Sumbangan Publik', desc: 'Warga mendanai proyek antariksa.', eraMin: 7, delta: { gold: 220 } },
  { id: 'ev23', title: 'Misi Asteroid', desc: 'Wahana membawa kembali alloy murni.', eraMin: 8, delta: { alloy: 140 } },
  { id: 'ev24', title: 'Sinyal Kosmik', desc: 'Inspirasi sains melesat tajam.', eraMin: 8, delta: { science: 260 } },
  { id: 'ev25', title: 'Era Emas', desc: 'Seluruh pilar peradaban berkembang bersama.', eraMin: 8, delta: { gold: 260, culture: 150 } },
];
