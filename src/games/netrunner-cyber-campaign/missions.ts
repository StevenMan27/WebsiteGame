export type PuzzleType = 'hex' | 'signal' | 'port';
export type HardwareKey = 'cpu' | 'ram' | 'proxy' | 'icebreaker';

export interface NetworkNode {
  id: string;
  label: string;
  x: number;
  y: number;
  role: 'entry' | 'proxy' | 'firewall' | 'vault';
}

export interface MissionDef {
  id: number;
  code: string;
  name: string;
  sector: string;
  difficulty: number; // 1..6
  reward: number;
  traceRate: number;
  puzzleType: PuzzleType;
  nodes: readonly NetworkNode[];
}

export interface HardwareSpec {
  key: HardwareKey;
  label: string;
  effectLabel: string;
  costs: readonly number[]; // tier 1..6 (index 0 = tier 1 cost)
}

export const HARDWARE_SPECS: readonly HardwareSpec[] = [
  { key: 'cpu', label: 'CPU Overclock', effectLabel: 'Mempercepat crack & bypass', costs: [0, 180, 420, 880, 1650, 2900] },
  { key: 'ram', label: 'RAM Buffer', effectLabel: 'Menambah stabilitas puzzle', costs: [0, 160, 390, 820, 1500, 2600] },
  { key: 'proxy', label: 'Proxy Chain', effectLabel: 'Menekan kenaikan Trace', costs: [0, 210, 490, 980, 1800, 3200] },
  { key: 'icebreaker', label: 'Icebreaker', effectLabel: 'Melemahkan Firewall Vault', costs: [0, 240, 560, 1120, 2100, 3800] },
];

const SECTORS: readonly string[] = [
  'Pinggiran Kota',
  'Distrik Bank',
  'Jaringan Medis',
  'Menara Korporat',
  'Satelit Relay',
  'Orbital Core',
];

const TARGET_NAMES: readonly string[] = [
  'Router Kafe Neon', 'Kios Data Pasar', 'Kamera Parkir Barat', 'Server Perpustakaan', 'Relay Radio Lokal',
  'ATM Cabang Timur', 'Brankas Kredit', 'Ledger Kliring', 'Gerbang Finansial', 'Node Audit Pusat',
  'Klinik Biometrik', 'Lab Rekam Medis', 'Apotek Otomatis', 'Bank Genom', 'Inti Karantina',
  'Proxy Korporat', 'Arsip Direksi', 'Firewall Riset', 'Server Aset AI', 'Mainframe Tower',
  'Uplink Satelit A', 'Radar Cuaca Tinggi', 'Relay Laser B', 'Station Telemetry', 'Node Navigasi',
  'Airlock Orbital', 'Shield Matrix', 'Vault Protokol X', 'AI Sentinel Gate', 'Orbital Core',
];

const PUZZLE_ORDER: readonly PuzzleType[] = ['hex', 'signal', 'port'];

function buildNodes(id: number): NetworkNode[] {
  const shift = ((id % 5) - 2) * 8;
  return [
    { id: 'entry', label: 'SRC', x: 70, y: 150 + shift, role: 'entry' },
    { id: 'proxy', label: 'PRX', x: 200, y: 80 - shift * 0.5, role: 'proxy' },
    { id: 'firewall', label: 'FW', x: 325, y: 205 + shift * 0.4, role: 'firewall' },
    { id: 'vault', label: id === 30 ? 'CORE' : 'VLT', x: 458, y: 132 - shift * 0.3, role: 'vault' },
  ];
}

export const MISSIONS: readonly MissionDef[] = TARGET_NAMES.map((name, idx) => {
  const id = idx + 1;
  const difficulty = Math.min(6, Math.floor(idx / 5) + 1);
  return {
    id,
    code: `NR-${String(id).padStart(2, '0')}`,
    name,
    sector: SECTORS[Math.min(SECTORS.length - 1, Math.floor(idx / 5))] ?? 'Orbital Core',
    difficulty,
    reward: 110 + id * 48 + difficulty * 65,
    traceRate: 8 + difficulty * 3 + Math.floor(idx / 6),
    puzzleType: PUZZLE_ORDER[idx % PUZZLE_ORDER.length] ?? 'hex',
    nodes: buildNodes(id),
  };
});

export function getMissionById(id: number): MissionDef {
  const found = MISSIONS.find((m) => m.id === id);
  const fallback = MISSIONS[0];
  if (found) return found;
  if (fallback) return fallback;
  return {
    id: 1,
    code: 'NR-01',
    name: 'Router Kafe Neon',
    sector: 'Pinggiran Kota',
    difficulty: 1,
    reward: 223,
    traceRate: 11,
    puzzleType: 'hex',
    nodes: buildNodes(1),
  };
}
