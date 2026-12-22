/**
 * Pure math helpers, seeded PRNG, and display formatters for games and telemetry HUDs.
 */

export const SPEED_OF_LIGHT_MS = 299_792_458;
export const METERS_PER_AU = 1.495978707e11;
export const METERS_PER_LIGHT_YEAR = 9.4607304725808e15;
export const METERS_PER_MILE = 1609.344;
export const EARTH_DIAMETER_METERS = 1.2742e7;

const LARGE_SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'] as const;

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function inverseLerp(start: number, end: number, value: number): number {
  const span = end - start;
  if (span === 0) return 0;
  return clamp((value - start) / span, 0, 1);
}

export function remap(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
  clampOutput = false
): number {
  const rawT = inMax === inMin ? 0 : (value - inMin) / (inMax - inMin);
  const t = clampOutput ? clamp(rawT, 0, 1) : rawT;
  return lerp(outMin, outMax, t);
}

/**
 * Mulberry32 deterministic PRNG returning floats in [0, 1).
 */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashDateSeed(date: Date = new Date()): number {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return (y * 10000 + m * 100 + d) >>> 0;
}

export function formatCompactNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  if (abs < 1000) {
    return `${sign}${abs % 1 === 0 ? abs.toFixed(0) : abs.toFixed(Math.min(decimals, 2))}`;
  }
  const tier = Math.min(Math.floor(Math.log10(abs) / 3), LARGE_SUFFIXES.length - 1);
  if (abs >= 1e36) {
    return `${sign}${formatScientific(abs, decimals)}`;
  }
  const scaled = abs / Math.pow(1000, tier);
  const suffix = LARGE_SUFFIXES[tier] ?? '';
  return `${sign}${scaled.toFixed(decimals).replace(/\.?0+$/, '')}${suffix}`;
}

export function formatScientific(value: number, decimals = 2): string {
  if (!Number.isFinite(value) || value === 0) return '0';
  const exp = Math.floor(Math.log10(Math.abs(value)));
  const mantissa = value / Math.pow(10, exp);
  return `${mantissa.toFixed(decimals)}×10^${exp}`;
}

export function formatIdr(amount: number, compact = false): string {
  if (!Number.isFinite(amount)) return 'Rp 0';
  if (compact && Math.abs(amount) >= 1_000_000) {
    const abs = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';
    if (abs >= 1e12) return `${sign}Rp ${(abs / 1e12).toFixed(2).replace(/\.?0+$/, '')}T`;
    if (abs >= 1e9) return `${sign}Rp ${(abs / 1e9).toFixed(2).replace(/\.?0+$/, '')}M`;
    return `${sign}Rp ${(abs / 1e6).toFixed(2).replace(/\.?0+$/, '')}Jt`;
  }
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : '';
  const formatted = Math.abs(rounded).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}Rp ${formatted}`;
}

export function formatUsd(amount: number, compact = false): string {
  if (!Number.isFinite(amount)) return '$0';
  if (compact && Math.abs(amount) >= 1_000) {
    return `${amount < 0 ? '-' : ''}$${formatCompactNumber(Math.abs(amount), 2)}`;
  }
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : '';
  const formatted = Math.abs(rounded).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}$${formatted}`;
}

export function formatDistanceMeters(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '0 m';
  if (meters < 1) return `${(meters * 1000).toFixed(1).replace(/\.0$/, '')} mm`;
  if (meters < 1000) return `${meters.toFixed(meters < 10 ? 1 : 0)} m`;
  const km = meters / 1000;
  if (km < 1_000_000) {
    return `${km.toLocaleString('en-US', { maximumFractionDigits: km < 100 ? 1 : 0 })} km`;
  }
  if (meters < METERS_PER_LIGHT_YEAR * 0.1) {
    const au = meters / METERS_PER_AU;
    if (au < 10_000) return `${au.toFixed(au < 10 ? 2 : 1)} AU`;
    return `${formatCompactNumber(au, 2)} AU`;
  }
  const ly = meters / METERS_PER_LIGHT_YEAR;
  if (ly < 1000) return `${ly.toFixed(ly < 10 ? 1 : 0)} LY`;
  return `${formatCompactNumber(ly, 2)} LY`;
}

export function formatDurationMs(ms: number, showMillis = true): string {
  if (!Number.isFinite(ms) || ms < 0) return showMillis ? '00:00.000' : '00:00';
  const totalSec = Math.floor(ms / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  const prefix = hours > 0 ? `${String(hours).padStart(2, '0')}:` : '';
  if (!showMillis) return `${prefix}${mm}:${ss}`;
  const rem = String(Math.floor(ms % 1000)).padStart(3, '0');
  return `${prefix}${mm}:${ss}.${rem}`;
}

export function formatRatio(ratio: number): string {
  if (!Number.isFinite(ratio) || ratio <= 0) return '0×';
  if (ratio >= 1e9) return `${formatScientific(ratio, 2)}×`;
  if (ratio >= 1000) return `${formatCompactNumber(ratio, 2)}×`;
  if (ratio >= 10) return `${ratio.toFixed(1).replace(/\.0$/, '')}×`;
  if (ratio >= 1) return `${ratio.toFixed(2).replace(/\.?0+$/, '')}×`;
  return `${(ratio * 100).toFixed(ratio < 0.01 ? 3 : 1).replace(/\.?0+$/, '')}%`;
}

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function getDaysInMonth(year: number, monthIndex0: number): number {
  const days = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return days[clamp(Math.floor(monthIndex0), 0, 11)] ?? 30;
}
