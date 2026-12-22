export type ResourceId =
  | 'regolith' | 'metal' | 'silicon' | 'water'
  | 'energy' | 'alloy' | 'chips' | 'fuel'
  | 'mirrors' | 'swarm' | 'compute' | 'data';

export interface EraDef { id: number; name: string; goalRes: ResourceId; goalAmount: number; accent: string; }
export interface ResourceDef { id: ResourceId; name: string; unit: string; era: number; color: string; }
export interface MachineDef {
  id: string; name: string; era: number;
  produces: Partial<Record<ResourceId, number>>;
  powerDelta: number; // + generates energy, - consumes energy
  baseCost: Partial<Record<ResourceId, number>>;
  costGrowth: number;
  summary: string;
}
export interface ResearchDef {
  id: string; name: string; era: number;
  cost: Partial<Record<ResourceId, number>>;
  multTarget: 'all' | 'power' | ResourceId;
  mult: number;
  desc: string;
}
export interface AchievementDef {
  id: string; name: string; desc: string;
  kind: 'era' | 'totalMachines' | 'clicks' | 'prestige' | 'research' | 'res';
  target: number; resId?: ResourceId;
}

export const ERAS: readonly EraDef[] = [
  { id: 1, name: 'Koloni Bulan', goalRes: 'metal', goalAmount: 120, accent: '#38BDF8' },
  { id: 2, name: 'Sabuk Asteroid', goalRes: 'alloy', goalAmount: 300, accent: '#F59E0B' },
  { id: 3, name: 'Cincin Orbital', goalRes: 'fuel', goalAmount: 500, accent: '#A78BFA' },
  { id: 4, name: 'Dyson Swarm', goalRes: 'swarm', goalAmount: 250, accent: '#FBBF24' },
  { id: 5, name: 'Matrioshka Brain', goalRes: 'data', goalAmount: 10000, accent: '#22D3EE' },
];

export const RESOURCES: readonly ResourceDef[] = [
  { id: 'regolith', name: 'Regolith', unit: 't', era: 1, color: '#94A3B8' },
  { id: 'metal', name: 'Logam', unit: 't', era: 1, color: '#60A5FA' },
  { id: 'silicon', name: 'Silikon', unit: 't', era: 1, color: '#38BDF8' },
  { id: 'water', name: 'Es Air', unit: 'kL', era: 1, color: '#7DD3FC' },
  { id: 'energy', name: 'Energi', unit: 'MW', era: 1, color: '#FACC15' },
  { id: 'alloy', name: 'Alloy', unit: 't', era: 2, color: '#FB923C' },
  { id: 'chips', name: 'Chip', unit: 'u', era: 2, color: '#34D399' },
  { id: 'fuel', name: 'Bahan Bakar', unit: 'kL', era: 3, color: '#C084FC' },
  { id: 'mirrors', name: 'Cermin', unit: 'u', era: 3, color: '#E2E8F0' },
  { id: 'swarm', name: 'Satelit Dyson', unit: 'u', era: 4, color: '#FBBF24' },
  { id: 'compute', name: 'Komputasi', unit: 'PF', era: 5, color: '#2DD4BF' },
  { id: 'data', name: 'Data Kosmik', unit: 'EB', era: 5, color: '#22D3EE' },
];

export const MACHINES: readonly MachineDef[] = [
  // Era 1: Koloni Bulan (5)
  { id: 'm01', name: 'Bor Regolith', era: 1, produces: { regolith: 2 }, powerDelta: 0, baseCost: { regolith: 10 }, costGrowth: 1.15, summary: '+2 Regolith/d' },
  { id: 'm02', name: 'Panel Surya Bulan', era: 1, produces: {}, powerDelta: 12, baseCost: { regolith: 15 }, costGrowth: 1.16, summary: '+12 MW Daya' },
  { id: 'm03', name: 'Pelebur Oksida', era: 1, produces: { metal: 1.2 }, powerDelta: -4, baseCost: { regolith: 25 }, costGrowth: 1.17, summary: '+1.2 Logam/d' },
  { id: 'm04', name: 'Pemisah Silikon', era: 1, produces: { silicon: 1 }, powerDelta: -4, baseCost: { regolith: 35, metal: 12 }, costGrowth: 1.17, summary: '+1 Silikon/d' },
  { id: 'm05', name: 'Pengebor Es Kawah', era: 1, produces: { water: 1.5 }, powerDelta: -5, baseCost: { metal: 20, regolith: 30 }, costGrowth: 1.17, summary: '+1.5 Es Air/d' },
  // Era 2: Sabuk Asteroid (5)
  { id: 'm06', name: 'Reaktor Fusi Mini', era: 2, produces: {}, powerDelta: 45, baseCost: { metal: 60, water: 30 }, costGrowth: 1.19, summary: '+45 MW Daya' },
  { id: 'm07', name: 'Penambang Asteroid', era: 2, produces: { regolith: 12, metal: 5 }, powerDelta: -10, baseCost: { metal: 85, silicon: 35 }, costGrowth: 1.18, summary: '+12 Reg, +5 Logam/d' },
  { id: 'm08', name: 'Pabrik Alloy', era: 2, produces: { alloy: 2.2 }, powerDelta: -12, baseCost: { metal: 95, silicon: 40 }, costGrowth: 1.18, summary: '+2.2 Alloy/d' },
  { id: 'm09', name: 'Litografi Mikrochip', era: 2, produces: { chips: 1.4 }, powerDelta: -14, baseCost: { silicon: 70, alloy: 20 }, costGrowth: 1.19, summary: '+1.4 Chip/d' },
  { id: 'm10', name: 'Drone Logistik', era: 2, produces: { metal: 9, silicon: 4 }, powerDelta: -10, baseCost: { alloy: 40, chips: 15 }, costGrowth: 1.19, summary: '+9 Logam, +4 Sil/d' },
  // Era 3: Cincin Orbital (5)
  { id: 'm11', name: 'Array Surya Orbital', era: 3, produces: {}, powerDelta: 180, baseCost: { alloy: 90, silicon: 120 }, costGrowth: 1.2, summary: '+180 MW Daya' },
  { id: 'm12', name: 'Kilang Hidrogen', era: 3, produces: { fuel: 3 }, powerDelta: -25, baseCost: { water: 180, alloy: 80 }, costGrowth: 1.19, summary: '+3 Bakar/d' },
  { id: 'm13', name: 'Pencetak Cermin', era: 3, produces: { mirrors: 2.5 }, powerDelta: -30, baseCost: { alloy: 110, silicon: 160 }, costGrowth: 1.19, summary: '+2.5 Cermin/d' },
  { id: 'm14', name: 'Pengecoran Gravitasi Nol', era: 3, produces: { alloy: 14 }, powerDelta: -35, baseCost: { alloy: 140, fuel: 40 }, costGrowth: 1.2, summary: '+14 Alloy/d' },
  { id: 'm15', name: 'Fabrikator Kuantum', era: 3, produces: { chips: 9 }, powerDelta: -42, baseCost: { chips: 80, mirrors: 45 }, costGrowth: 1.2, summary: '+9 Chip/d' },
  // Era 4: Dyson Swarm (5)
  { id: 'm16', name: 'Kolektor Korona', era: 4, produces: {}, powerDelta: 900, baseCost: { mirrors: 150, alloy: 240 }, costGrowth: 1.22, summary: '+900 MW Daya' },
  { id: 'm17', name: 'Peluncur Massa Surya', era: 4, produces: { swarm: 1.8 }, powerDelta: -110, baseCost: { mirrors: 180, fuel: 140, alloy: 260 }, costGrowth: 1.21, summary: '+1.8 Satelit/d' },
  { id: 'm18', name: 'Kilang Helis Plasma', era: 4, produces: { fuel: 22 }, powerDelta: -95, baseCost: { fuel: 200, swarm: 15 }, costGrowth: 1.2, summary: '+22 Bakar/d' },
  { id: 'm19', name: 'Pabrik Cermin Masif', era: 4, produces: { mirrors: 18 }, powerDelta: -120, baseCost: { alloy: 420, swarm: 20 }, costGrowth: 1.21, summary: '+18 Cermin/d' },
  { id: 'm20', name: 'Galangan Swarm Otomatis', era: 4, produces: { swarm: 9 }, powerDelta: -210, baseCost: { swarm: 60, chips: 260 }, costGrowth: 1.22, summary: '+9 Satelit/d' },
  // Era 5: Matrioshka Brain (4)
  { id: 'm21', name: 'Reaktor Penangkap Penuh', era: 5, produces: {}, powerDelta: 5500, baseCost: { swarm: 160, alloy: 900 }, costGrowth: 1.24, summary: '+5.5 GW Daya' },
  { id: 'm22', name: 'Node Komputasi Shell-1', era: 5, produces: { compute: 6 }, powerDelta: -550, baseCost: { swarm: 180, chips: 600 }, costGrowth: 1.23, summary: '+6 PF/d' },
  { id: 'm23', name: 'Simpul Data Kosmik', era: 5, produces: { data: 14 }, powerDelta: -720, baseCost: { compute: 80, swarm: 240 }, costGrowth: 1.23, summary: '+14 EB/d' },
  { id: 'm24', name: 'Korteks Matrioshka', era: 5, produces: { compute: 42, data: 85 }, powerDelta: -1600, baseCost: { compute: 380, data: 1200 }, costGrowth: 1.25, summary: '+42 PF, +85 EB/d' },
];

type RawTech = readonly [id: string, name: string, era: number, res: ResourceId, amt: number, target: ResearchDef['multTarget'], mult: number, desc: string];

const RAW_RESEARCH: readonly RawTech[] = [
  ['r01', 'Mata Bor Titanium', 1, 'regolith', 40, 'regolith', 1.5, 'Regolith +50%'],
  ['r02', 'Sel Surya Perovskit', 1, 'regolith', 55, 'power', 1.35, 'Daya +35%'],
  ['r03', 'Peleburan Induksi', 1, 'metal', 30, 'metal', 1.5, 'Logam +50%'],
  ['r04', 'Katalis Silika', 1, 'silicon', 25, 'silicon', 1.5, 'Silikon +50%'],
  ['r05', 'Elektrolisis Dingin', 1, 'water', 35, 'water', 1.5, 'Es Air +50%'],
  ['r06', 'Pelumasan Vakum', 1, 'metal', 65, 'all', 1.2, 'Semua +20%'],
  ['r07', 'Sensor Regolith', 1, 'silicon', 55, 'regolith', 1.6, 'Regolith +60%'],
  ['r08', 'Baterai Regolith', 1, 'water', 70, 'power', 1.25, 'Daya +25%'],
  ['r09', 'Otomasi Rover', 1, 'metal', 95, 'all', 1.25, 'Semua +25%'],
  ['r10', 'Metalurgi Vakum', 2, 'alloy', 45, 'alloy', 1.6, 'Alloy +60%'],
  ['r11', 'Injeksi Plasma', 2, 'metal', 260, 'metal', 1.6, 'Logam +60%'],
  ['r12', 'Litografi EUV', 2, 'chips', 30, 'chips', 1.6, 'Chip +60%'],
  ['r13', 'Kopling Fusi Stabil', 2, 'water', 160, 'power', 1.4, 'Daya +40%'],
  ['r14', 'Kompas Asteroid', 2, 'silicon', 180, 'regolith', 2, 'Regolith ×2'],
  ['r15', 'Rantai Drone V2', 2, 'alloy', 120, 'all', 1.3, 'Semua +30%'],
  ['r16', 'Wafer 3D', 2, 'chips', 95, 'chips', 1.75, 'Chip +75%'],
  ['r17', 'Paduan Memori', 2, 'alloy', 180, 'alloy', 1.6, 'Alloy +60%'],
  ['r18', 'AI Tambang Sabuk', 2, 'chips', 150, 'all', 1.35, 'Semua +35%'],
  ['r19', 'Cincin Penambat', 3, 'alloy', 340, 'all', 1.35, 'Semua +35%'],
  ['r20', 'Pipa Kriogenik', 3, 'fuel', 70, 'fuel', 1.65, 'Bahan Bakar +65%'],
  ['r21', 'Lapisan Perak Murni', 3, 'mirrors', 60, 'mirrors', 1.65, 'Cermin +65%'],
  ['r22', 'Truss Karbon Orbital', 3, 'alloy', 480, 'alloy', 1.75, 'Alloy +75%'],
  ['r23', 'Grid Mikro-Gelombang', 3, 'mirrors', 140, 'power', 1.45, 'Daya +45%'],
  ['r24', 'Turbopump Ion', 3, 'fuel', 190, 'fuel', 1.75, 'Bahan Bakar +75%'],
  ['r25', 'Optik Adaptif', 3, 'mirrors', 220, 'mirrors', 1.75, 'Cermin +75%'],
  ['r26', 'Komputer Terdistribusi', 3, 'chips', 320, 'chips', 1.8, 'Chip +80%'],
  ['r27', 'Orkestrasi Orbital', 3, 'fuel', 360, 'all', 1.4, 'Semua +40%'],
  ['r28', 'Baja Tahan Korona', 4, 'alloy', 950, 'swarm', 1.65, 'Satelit Dyson +65%'],
  ['r29', 'Peluncur Elektromagnet', 4, 'swarm', 40, 'swarm', 1.75, 'Satelit Dyson +75%'],
  ['r30', 'Reflektor Helikoid', 4, 'mirrors', 550, 'power', 1.55, 'Daya +55%'],
  ['r31', 'Skimmer Fotosfer', 4, 'fuel', 680, 'fuel', 1.9, 'Bahan Bakar +90%'],
  ['r32', 'Konstelasi Sinkron', 4, 'swarm', 110, 'all', 1.45, 'Semua +45%'],
  ['r33', 'Perisai Termal Emas', 4, 'mirrors', 880, 'mirrors', 1.9, 'Cermin +90%'],
  ['r34', 'Pencetak Swarm Otonom', 4, 'swarm', 190, 'swarm', 2, 'Satelit Dyson ×2'],
  ['r35', 'Laser Pengirim Daya', 4, 'chips', 780, 'power', 1.6, 'Daya +60%'],
  ['r36', 'Protokol Dyson Penuh', 4, 'swarm', 300, 'all', 1.55, 'Semua +55%'],
  ['r37', 'Superkonduktor Fotonik', 5, 'compute', 90, 'compute', 1.8, 'Komputasi +80%'],
  ['r38', 'Arsitektur Shell-1', 5, 'data', 160, 'data', 1.8, 'Data Kosmik +80%'],
  ['r39', 'Pendingin Radiasi', 5, 'swarm', 520, 'power', 1.75, 'Daya +75%'],
  ['r40', 'Cache Kuantum', 5, 'compute', 280, 'compute', 2, 'Komputasi ×2'],
  ['r41', 'Teorema Informasi', 5, 'data', 640, 'data', 2, 'Data Kosmik ×2'],
  ['r42', 'Interkoneksi Foton', 5, 'compute', 720, 'all', 1.65, 'Semua +65%'],
  ['r43', 'Simulasi Galaksi', 5, 'data', 2200, 'data', 2.2, 'Data Kosmik ×2.2'],
  ['r44', 'Jaringan Dyson-Otak', 5, 'compute', 1800, 'power', 2, 'Daya ×2'],
  ['r45', 'Kesadaran Bintang', 5, 'data', 6500, 'all', 2.5, 'Semua ×2.5'],
];

export const RESEARCH: readonly ResearchDef[] = RAW_RESEARCH.map(
  ([id, name, era, res, amt, multTarget, mult, desc]) => ({
    id, name, era, cost: { [res]: amt }, multTarget, mult, desc,
  }),
);

type RawAch = readonly [id: string, name: string, desc: string, kind: AchievementDef['kind'], target: number, resId?: ResourceId];

const RAW_ACH: readonly RawAch[] = [
  ['a01', 'Langkah Pertama', 'Klik tambang 1x', 'clicks', 1],
  ['a02', 'Tangan Besi', 'Klik tambang 25x', 'clicks', 25],
  ['a03', 'Pekerja Keras', 'Klik tambang 100x', 'clicks', 100],
  ['a04', 'Operator Bulan', 'Klik tambang 250x', 'clicks', 250],
  ['a05', 'Mesin Pertama', 'Bangun 1 mesin', 'totalMachines', 1],
  ['a06', 'Otomasi Awal', 'Bangun 5 mesin', 'totalMachines', 5],
  ['a07', 'Bengkel Kecil', 'Bangun 15 mesin', 'totalMachines', 15],
  ['a08', 'Pabrik Bulan', 'Bangun 30 mesin', 'totalMachines', 30],
  ['a09', 'Kompleks Orbital', 'Bangun 60 mesin', 'totalMachines', 60],
  ['a10', 'Industri Tata Surya', 'Bangun 100 mesin', 'totalMachines', 100],
  ['a11', 'Armada Pabrik', 'Bangun 150 mesin', 'totalMachines', 150],
  ['a12', 'Raksasa Kardashev', 'Bangun 220 mesin', 'totalMachines', 220],
  ['a13', 'Era 2 Terbuka', 'Capai Sabuk Asteroid', 'era', 2],
  ['a14', 'Era 3 Terbuka', 'Capai Cincin Orbital', 'era', 3],
  ['a15', 'Era 4 Terbuka', 'Capai Dyson Swarm', 'era', 4],
  ['a16', 'Era 5 Terbuka', 'Capai Matrioshka Brain', 'era', 5],
  ['a17', 'Peneliti Muda', 'Buka 3 riset', 'research', 3],
  ['a18', 'Ilmuwan Orbital', 'Buka 10 riset', 'research', 10],
  ['a19', 'Institut Kosmik', 'Buka 20 riset', 'research', 20],
  ['a20', 'Akademi Dyson', 'Buka 32 riset', 'research', 32],
  ['a21', 'Puncak Ilmu', 'Buka 45 riset', 'research', 45],
  ['a22', 'Timbunan Regolith', 'Punya 500 Regolith', 'res', 500, 'regolith'],
  ['a23', 'Gunung Debu', 'Punya 5.000 Regolith', 'res', 5000, 'regolith'],
  ['a24', 'Gudang Logam', 'Punya 500 Logam', 'res', 500, 'metal'],
  ['a25', 'Cadangan Baja', 'Punya 5.000 Logam', 'res', 5000, 'metal'],
  ['a26', 'Tambang Silikon', 'Punya 400 Silikon', 'res', 400, 'silicon'],
  ['a27', 'Cadangan Es', 'Punya 500 Es Air', 'res', 500, 'water'],
  ['a28', 'Pabrik Alloy Aktif', 'Punya 500 Alloy', 'res', 500, 'alloy'],
  ['a29', 'Pabrik Chip Aktif', 'Punya 300 Chip', 'res', 300, 'chips'],
  ['a30', 'Tangki Penuh', 'Punya 800 Bahan Bakar', 'res', 800, 'fuel'],
  ['a31', 'Cahaya Terkumpul', 'Punya 500 Cermin', 'res', 500, 'mirrors'],
  ['a32', 'Swarm Menyala', 'Punya 100 Satelit Dyson', 'res', 100, 'swarm'],
  ['a33', 'Swarm Masif', 'Punya 500 Satelit Dyson', 'res', 500, 'swarm'],
  ['a34', 'Otak Pertama', 'Punya 200 Komputasi', 'res', 200, 'compute'],
  ['a35', 'Perpustakaan Bintang', 'Punya 10.000 Data', 'res', 10000, 'data'],
  ['a36', 'Quantum Rebirth', 'Lakukan Prestige 1x', 'prestige', 1],
];

export const ACHIEVEMENTS: readonly AchievementDef[] = RAW_ACH.map(
  ([id, name, desc, kind, target, resId]) => (resId ? { id, name, desc, kind, target, resId } : { id, name, desc, kind, target }),
);
