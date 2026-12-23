import { clampFinite } from '../../engine/security';

export type TargetSeconds = 5 | 10 | 30;
export type Phase = 'idle' | 'running' | 'revealed';

export const TARGET_OPTIONS: readonly TargetSeconds[] = [5, 10, 30];
export const HIDE_AT_RATIO = 0.3;
export const AUTO_STOP_MULTIPLIER = 3;
export const DEBOUNCE_MS = 150;
export const MAX_HISTORY = 5;
export const BEST_DELTAS_KEY = 'best_deltas_blind-ten-seconds';

export interface ClockAttempt {
  id: number;
  targetSec: TargetSeconds;
  actualMs: number;
  deltaMs: number;
  absDeltaMs: number;
  grade: string;
  autoStopped: boolean;
}

export type BestDeltaMap = Partial<Record<TargetSeconds, number>>;

export function formatStopwatch(ms: number): string {
  const safe = Math.max(0, Number.isFinite(ms) ? ms : 0);
  const seconds = Math.floor(safe / 1000);
  const millis = Math.floor(safe % 1000);
  return `${String(seconds).padStart(2, '0')}.${String(millis).padStart(3, '0')}`;
}

export function formatDeltaMs(deltaMs: number): string {
  const rounded = Math.round(deltaMs);
  const sign = rounded > 0 ? '+' : rounded < 0 ? '-' : '±';
  return `${sign}${Math.abs(rounded)} ms`;
}

export function computeAccuracyGrade(absDeltaMs: number): string {
  if (absDeltaMs <= 25) return 'Sempurna';
  if (absDeltaMs <= 50) return 'Sangat Presisi';
  if (absDeltaMs <= 150) return 'Tajam';
  if (absDeltaMs <= 400) return 'Cukup Dekat';
  if (absDeltaMs <= 1000) return 'Melenceng';
  return 'Terlalu Jauh';
}

export function computeFogOpacity(elapsedMs: number, targetSec: TargetSeconds): number {
  const hideStartMs = targetSec * 1000 * HIDE_AT_RATIO;
  if (elapsedMs <= hideStartMs * 0.65) return 0;
  if (elapsedMs >= hideStartMs) return 1;
  return (elapsedMs - hideStartMs * 0.65) / (hideStartMs * 0.35);
}

export function evaluateAttempt(
  id: number,
  targetSec: TargetSeconds,
  elapsedMs: number,
  autoStopped: boolean
): ClockAttempt {
  const targetMs = targetSec * 1000;
  const clampedMs = clampFinite(elapsedMs, 0, targetMs * AUTO_STOP_MULTIPLIER, targetMs * AUTO_STOP_MULTIPLIER);
  const deltaMs = clampedMs - targetMs;
  const absDeltaMs = Math.abs(deltaMs);
  return {
    id,
    targetSec,
    actualMs: clampedMs,
    deltaMs,
    absDeltaMs,
    grade: autoStopped ? 'Batas Waktu (3×)' : computeAccuracyGrade(absDeltaMs),
    autoStopped,
  };
}

export function validateBestDeltas(raw: unknown): BestDeltaMap | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const rec = raw as Record<string, unknown>;
  const out: BestDeltaMap = {};
  for (const key of TARGET_OPTIONS) {
    const val = rec[String(key)];
    if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
      out[key] = Math.round(val);
    }
  }
  return out;
}
