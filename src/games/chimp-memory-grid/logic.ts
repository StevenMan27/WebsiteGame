export const GRID_TOTAL_CELLS = 40; // 8x5 desktop / 5x8 mobile
export const START_COUNT = 4;
export const MAX_COUNT = 35;
export const MAX_LIVES = 3;
export const REVEAL_DURATION_MS = 1200;
export const CHIMP_BENCHMARK = 9;

export type ChimpPhase = 'idle' | 'showing' | 'hidden' | 'reveal' | 'cleared' | 'gameover';

export function generateChimpBoard(count: number): Map<number, number> {
  const safeCount = Math.max(START_COUNT, Math.min(MAX_COUNT, Math.round(count)));
  const indices = Array.from({ length: GRID_TOTAL_CELLS }, (_, idx) => idx);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = indices[i] as number;
    indices[i] = indices[j] as number;
    indices[j] = tmp;
  }

  const map = new Map<number, number>();
  for (let num = 1; num <= safeCount; num++) {
    const cellIdx = indices[num - 1];
    if (cellIdx !== undefined) {
      map.set(cellIdx, num);
    }
  }
  return map;
}

export function getChimpComparison(highestCleared: number): string {
  if (highestCleared > CHIMP_BENCHMARK) {
    return `Melampaui rekor simpanse Ayumu (${CHIMP_BENCHMARK} angka)!`;
  }
  if (highestCleared === CHIMP_BENCHMARK) {
    return `Setara dengan rekor simpanse Ayumu (${CHIMP_BENCHMARK} angka)!`;
  }
  if (highestCleared >= 7) {
    return `Sangat tajam — tinggal ${CHIMP_BENCHMARK - highestCleared} angka lagi menyamai Ayumu (${CHIMP_BENCHMARK}).`;
  }
  if (highestCleared >= 4) {
    return `Rata-rata manusia berada di sekitar 5-7 angka (Ayumu: ${CHIMP_BENCHMARK}).`;
  }
  return 'Coba mulai lagi dan latih visual memori jangka pendek Anda.';
}
