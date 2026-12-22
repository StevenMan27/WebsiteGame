export interface RelicDef {
  id: string;
  name: string;
  desc: string;
  startBlock?: number;
  startStrength?: number;
  startEnergy?: number;
  healOnWin?: number;
  goldBonus?: number;
  drawTurn1?: number;
  maxHpBonus?: number;
  poisonTurn1?: number;
}

export const RELICS: readonly RelicDef[] = [
  { id: 'r01', name: 'Cincin Bara', desc: 'Pulih +6 HP setiap menang.', healOnWin: 6 },
  { id: 'r02', name: 'Perisai Kaca', desc: 'Mulai tempur dengan +6 Block.', startBlock: 6 },
  { id: 'r03', name: 'Batu Kekuatan', desc: '+1 Strength awal tempur.', startStrength: 1 },
  { id: 'r04', name: 'Kompas Emas', desc: '+12 Emas ekstra tiap menang.', goldBonus: 12 },
  { id: 'r05', name: 'Lensa Astral', desc: 'Tarik +1 kartu di giliran 1.', drawTurn1: 1 },
  { id: 'r06', name: 'Kalung Vital', desc: '+10 Max HP permanen.', maxHpBonus: 10 },
  { id: 'r07', name: 'Botol Bisa', desc: 'Terapkan 3 Poison di awal.', poisonTurn1: 3 },
  { id: 'r08', name: 'Lentera Tua', desc: '+1 Energi di giliran 1.', startEnergy: 1 },
  { id: 'r09', name: 'Gigi Serigala', desc: '+2 Strength awal tempur.', startStrength: 2 },
  { id: 'r10', name: 'Zirah Abu', desc: '+9 Block di awal tempur.', startBlock: 9 },
  { id: 'r11', name: 'Koin Abadi', desc: '+18 Emas ekstra tiap menang.', goldBonus: 18 },
  { id: 'r12', name: 'Bulu Phoenix', desc: 'Pulih +9 HP setiap menang.', healOnWin: 9 },
  { id: 'r13', name: 'Inti Kristal', desc: '+1 Energi & +1 kartu giliran 1.', startEnergy: 1, drawTurn1: 1 },
  { id: 'r14', name: 'Piala Darah', desc: '+15 Max HP & +4 heal menang.', maxHpBonus: 15, healOnWin: 4 },
  { id: 'r15', name: 'Jarum Racun', desc: 'Terapkan 5 Poison di awal.', poisonTurn1: 5 },
  { id: 'r16', name: 'Mantel Badai', desc: '+12 Block awal tempur.', startBlock: 12 },
  { id: 'r17', name: 'Segel Raja', desc: '+1 Strength & +8 Block awal.', startStrength: 1, startBlock: 8 },
  { id: 'r18', name: 'Peti Mini', desc: '+25 Emas ekstra tiap menang.', goldBonus: 25 },
  { id: 'r19', name: 'Buku Saku', desc: 'Tarik +2 kartu di giliran 1.', drawTurn1: 2 },
  { id: 'r20', name: 'Jantung Batu', desc: '+20 Max HP permanen.', maxHpBonus: 20 },
  { id: 'r21', name: 'Aura Nebula', desc: '+2 Energi di giliran 1.', startEnergy: 2 },
  { id: 'r22', name: 'Bintang Kecil', desc: 'Pulih +12 HP setiap menang.', healOnWin: 12 },
  { id: 'r23', name: 'Taring Naga', desc: '+3 Strength awal tempur.', startStrength: 3 },
  { id: 'r24', name: 'Cermin Kosmik', desc: '+14 Block & 4 Poison awal.', startBlock: 14, poisonTurn1: 4 },
  { id: 'r25', name: 'Mahkota Menara', desc: '+2 Strength, +10 Block, +10 HP menang.', startStrength: 2, startBlock: 10, healOnWin: 10 },
];

export function getRelicDef(id: string): RelicDef | undefined {
  return RELICS.find((r) => r.id === id);
}
