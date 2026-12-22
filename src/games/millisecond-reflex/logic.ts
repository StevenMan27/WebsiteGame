export const TOTAL_ROUNDS = 5;
export const MIN_WAIT_MS = 1500;
export const MAX_WAIT_MS = 4500;
export const HUMAN_MEAN_MS = 250;
export const HUMAN_SIGMA_MS = 45;

export type ReflexPhase = 'idle' | 'waiting' | 'ready' | 'false-start' | 'round-result' | 'summary';

export interface ReflexSummary {
  rounds: readonly number[];
  averageMs: number;
  fastestMs: number;
  slowestMs: number;
  falseStarts: number;
  fasterThanPercent: number;
  grade: string;
}

export function randomWaitDelayMs(): number {
  return MIN_WAIT_MS + Math.floor(Math.random() * (MAX_WAIT_MS - MIN_WAIT_MS));
}

// Abramowitz-Stegun error function approximation for human reaction percentile.
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-ax * ax);
  return sign * y;
}

export function computeFasterThanPercent(reactionMs: number): number {
  const z = (reactionMs - HUMAN_MEAN_MS) / (HUMAN_SIGMA_MS * Math.SQRT2);
  const slowerFraction = 0.5 * (1 + erf(z));
  const fasterFraction = 1 - slowerFraction;
  return Math.max(1, Math.min(99.9, Math.round(fasterFraction * 1000) / 10));
}

export function getReflexGrade(avgMs: number): string {
  if (avgMs < 185) return 'Kilat Atlet';
  if (avgMs < 215) return 'Sangat Cepat';
  if (avgMs < 250) return 'Di Atas Rata-rata';
  if (avgMs < 290) return 'Normal';
  if (avgMs < 350) return 'Cukup Santai';
  return 'Perlu Pemanasan';
}

export function summarizeRounds(rounds: readonly number[], falseStarts: number): ReflexSummary {
  const valid = rounds.length > 0 ? rounds : [HUMAN_MEAN_MS];
  const sum = valid.reduce((acc, v) => acc + v, 0);
  const averageMs = Math.round(sum / valid.length);
  const fastestMs = Math.round(Math.min(...valid));
  const slowestMs = Math.round(Math.max(...valid));
  return {
    rounds: valid.map((v) => Math.round(v)),
    averageMs,
    fastestMs,
    slowestMs,
    falseStarts,
    fasterThanPercent: computeFasterThanPercent(averageMs),
    grade: getReflexGrade(averageMs),
  };
}

export function buildBellCurveSvg(
  width: number,
  height: number,
  padX: number,
  padY: number,
  minMs = 100,
  maxMs = 420
): { curvePath: string; areaPath: string; mapX: (ms: number) => number; mapY: (pdf: number) => number } {
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const maxPdf = 1 / (HUMAN_SIGMA_MS * Math.sqrt(2 * Math.PI));

  const mapX = (ms: number): number => {
    const clamped = Math.max(minMs, Math.min(maxMs, ms));
    return padX + ((clamped - minMs) / (maxMs - minMs)) * innerW;
  };
  const mapY = (pdf: number): number => height - padY - (pdf / maxPdf) * innerH;

  const steps = 64;
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const ms = minMs + ((maxMs - minMs) * i) / steps;
    const z = (ms - HUMAN_MEAN_MS) / HUMAN_SIGMA_MS;
    const pdf = maxPdf * Math.exp(-0.5 * z * z);
    points.push(`${mapX(ms).toFixed(1)},${mapY(pdf).toFixed(1)}`);
  }
  const curvePath = `M ${points.join(' L ')}`;
  const baseY = (height - padY).toFixed(1);
  const areaPath = `${curvePath} L ${mapX(maxMs).toFixed(1)},${baseY} L ${mapX(minMs).toFixed(1)},${baseY} Z`;
  return { curvePath, areaPath, mapX, mapY };
}
