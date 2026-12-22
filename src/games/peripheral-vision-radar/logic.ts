export type RadarPhase = 'idle' | 'focusing' | 'flash' | 'answer' | 'feedback' | 'summary';
export type SymbolKind = 'circle' | 'triangle' | 'star' | 'square';

export interface DirectionDef {
  readonly id: number;
  readonly code: string;
  readonly label: string;
  readonly angleDeg: number;
}

export interface SymbolDef {
  readonly kind: SymbolKind;
  readonly label: string;
  readonly color: string;
}

export interface RoundStimulus {
  readonly dirId: number;
  readonly symbol: SymbolKind;
  readonly delayMs: number;
}

export interface RoundRecord {
  readonly dirId: number;
  readonly symbol: SymbolKind;
  readonly dirCorrect: boolean;
  readonly symCorrect: boolean;
}

export const TOTAL_ROUNDS = 15;
export const FLASH_DURATION_MS = 220;
export const DELAY_MIN_MS = 800;
export const DELAY_MAX_MS = 1800;

export const DIRECTIONS: readonly DirectionDef[] = [
  { id: 0, code: 'U', label: 'Utara', angleDeg: -90 },
  { id: 1, code: 'TL', label: 'Timur Laut', angleDeg: -45 },
  { id: 2, code: 'T', label: 'Timur', angleDeg: 0 },
  { id: 3, code: 'TG', label: 'Tenggara', angleDeg: 45 },
  { id: 4, code: 'S', label: 'Selatan', angleDeg: 90 },
  { id: 5, code: 'BD', label: 'Barat Daya', angleDeg: 135 },
  { id: 6, code: 'B', label: 'Barat', angleDeg: 180 },
  { id: 7, code: 'BL', label: 'Barat Laut', angleDeg: -135 },
];

export const SYMBOLS: readonly SymbolDef[] = [
  { kind: 'circle', label: 'Lingkaran', color: '#38BDF8' },
  { kind: 'triangle', label: 'Segitiga', color: '#10B981' },
  { kind: 'star', label: 'Bintang', color: '#F59E0B' },
  { kind: 'square', label: 'Kotak', color: '#F43F5E' },
];

export function generateStimulus(prevDirId: number | null): RoundStimulus {
  let dirId = Math.floor(Math.random() * DIRECTIONS.length);
  if (prevDirId !== null && dirId === prevDirId) {
    dirId = (dirId + 1 + Math.floor(Math.random() * (DIRECTIONS.length - 1))) % DIRECTIONS.length;
  }
  const symIdx = Math.floor(Math.random() * SYMBOLS.length);
  const symbol = SYMBOLS[symIdx]?.kind ?? 'circle';
  const delayMs = DELAY_MIN_MS + Math.floor(Math.random() * (DELAY_MAX_MS - DELAY_MIN_MS));
  return { dirId, symbol, delayMs };
}

export function getDirectionPoint(dirId: number, radius: number, cx: number, cy: number): { x: number; y: number } {
  const def = DIRECTIONS[dirId] ?? DIRECTIONS[0];
  const rad = ((def?.angleDeg ?? -90) * Math.PI) / 180;
  return {
    x: cx + Math.cos(rad) * radius,
    y: cy + Math.sin(rad) * radius,
  };
}

export function computeSummaryStats(records: readonly RoundRecord[]) {
  const total = records.length || 1;
  const dirHits = records.filter((r) => r.dirCorrect).length;
  const symHits = records.filter((r) => r.symCorrect).length;
  const bothHits = records.filter((r) => r.dirCorrect && r.symCorrect).length;

  const perDir = DIRECTIONS.map((d) => {
    const subset = records.filter((r) => r.dirId === d.id);
    if (subset.length === 0) return { dirId: d.id, code: d.code, count: 0, ratio: null as number | null };
    const hitScore = subset.reduce((sum, r) => sum + (r.dirCorrect ? 0.5 : 0) + (r.symCorrect ? 0.5 : 0), 0);
    return { dirId: d.id, code: d.code, count: subset.length, ratio: hitScore / subset.length };
  });

  return {
    dirPct: Math.round((dirHits / total) * 100),
    symPct: Math.round((symHits / total) * 100),
    combinedPct: Math.round((bothHits / total) * 100),
    perDir,
  };
}

export function getHeatColor(ratio: number | null): string {
  if (ratio === null) return '#475569';
  if (ratio >= 0.85) return '#10B981';
  if (ratio >= 0.6) return '#84CC16';
  if (ratio >= 0.35) return '#F59E0B';
  return '#EF4444';
}
