export const START_TIME_SEC = 60;
export const HIT_BONUS_SEC = 1;
export const MISS_PENALTY_SEC = 2;

export interface HueRound {
  level: number;
  size: number;
  oddIndex: number;
  baseColor: string;
  oddColor: string;
  deltaPercent: number;
}

export function gridSizeForLevel(level: number): number {
  if (level <= 2) return 2;
  if (level <= 5) return 3;
  if (level <= 9) return 4;
  if (level <= 14) return 5;
  if (level <= 20) return 6;
  if (level <= 27) return 7;
  return 8;
}

export function deltaForLevel(level: number): number {
  const decayed = 18 * Math.pow(0.915, Math.max(0, level - 1));
  return Math.max(2.5, Math.round(decayed * 10) / 10);
}

export function generateHueRound(level: number): HueRound {
  const size = gridSizeForLevel(level);
  const totalCells = size * size;
  const oddIndex = Math.floor(Math.random() * totalCells);
  const hue = Math.floor(Math.random() * 360);
  const sat = 52 + Math.floor(Math.random() * 30); // 52%..81%
  // Lock base lightness inside [32%, 68%] so odd tiles never clip against white or black.
  const baseLight = 32 + Math.random() * 36;
  const delta = deltaForLevel(level);
  const dir = Math.random() < 0.5 ? 1 : -1;
  const oddLight = Math.max(12, Math.min(88, baseLight + dir * delta));

  return {
    level,
    size,
    oddIndex,
    baseColor: `hsl(${hue}, ${sat}%, ${baseLight.toFixed(1)}%)`,
    oddColor: `hsl(${hue}, ${sat}%, ${oddLight.toFixed(1)}%)`,
    deltaPercent: delta,
  };
}

export function getVisionRank(level: number): string {
  if (level >= 36) return 'Kalibrator Warna';
  if (level >= 28) return 'Mata Elang';
  if (level >= 20) return 'Desainer Grafis';
  if (level >= 13) return 'Pengamat Tajam';
  if (level >= 7) return 'Penjelajah Spektrum';
  return 'Pemula Warna';
}
