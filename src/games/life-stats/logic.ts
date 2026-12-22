import { HISTORY_EVENTS, WORLD_POPULATION_DATA, type HistoryEvent } from './data';

const SYNODIC_DAYS = 29.530588;
const EARTH_ORBIT_KMS = 29.78;

export interface LifeStatsSnapshot {
  secondsAlive: number;
  daysAlive: number;
  yearsExact: number;
  heartbeats: number;
  breaths: number;
  blinks: number;
  sleepHours: number;
  bloodLiters: number;
  earthOrbitKm: number;
  fullMoons: number;
  populationAtBirth: number;
  populationNow: number;
  eventsWitnessed: readonly HistoryEvent[];
}

export function validateBirthDate(isoDate: string, now: Date = new Date()): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const parts = isoDate.split('-').map(Number);
  const year = parts[0] ?? 0;
  const month = parts[1] ?? 0;
  const day = parts[2] ?? 0;
  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > 31) return null;

  const parsed = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  if (parsed.getTime() > now.getTime()) return null;
  return parsed;
}

export function interpolateWorldPopulation(decimalYear: number): number {
  const first = WORLD_POPULATION_DATA[0];
  const last = WORLD_POPULATION_DATA[WORLD_POPULATION_DATA.length - 1];
  if (!first || !last) return 8_000_000_000;
  if (decimalYear <= first.year) return first.population;
  if (decimalYear >= last.year) return last.population;

  for (let i = 0; i < WORLD_POPULATION_DATA.length - 1; i++) {
    const a = WORLD_POPULATION_DATA[i];
    const b = WORLD_POPULATION_DATA[i + 1];
    if (a && b && decimalYear >= a.year && decimalYear <= b.year) {
      const t = (decimalYear - a.year) / (b.year - a.year);
      return Math.round(a.population + (b.population - a.population) * t);
    }
  }
  return last.population;
}

function toDecimalYear(date: Date): number {
  const year = date.getFullYear();
  const start = new Date(year, 0, 1).getTime();
  const end = new Date(year + 1, 0, 1).getTime();
  return year + (date.getTime() - start) / (end - start);
}

export function computeLifeStats(birthDate: Date, nowMs: number): LifeStatsSnapshot {
  const elapsedMs = Math.max(0, nowMs - birthDate.getTime());
  const secondsAlive = elapsedMs / 1000;
  const minutesAlive = secondsAlive / 60;
  const daysAlive = elapsedMs / 86_400_000;
  const nowDate = new Date(nowMs);
  const birthYear = birthDate.getFullYear();

  return {
    secondsAlive,
    daysAlive,
    yearsExact: daysAlive / 365.2425,
    heartbeats: Math.floor(minutesAlive * 72),
    breaths: Math.floor(minutesAlive * 16),
    blinks: Math.floor(minutesAlive * 15),
    sleepHours: Math.floor(daysAlive * 8),
    bloodLiters: Math.floor(minutesAlive * 5),
    earthOrbitKm: Math.floor(secondsAlive * EARTH_ORBIT_KMS),
    fullMoons: Math.floor(daysAlive / SYNODIC_DAYS),
    populationAtBirth: interpolateWorldPopulation(toDecimalYear(birthDate)),
    populationNow: interpolateWorldPopulation(toDecimalYear(nowDate)),
    eventsWitnessed: HISTORY_EVENTS.filter((evt) => evt.year >= birthYear && evt.year <= nowDate.getFullYear()),
  };
}

export function formatIntId(value: number): string {
  return Math.floor(Math.max(0, value)).toLocaleString('id-ID');
}

export function formatBillions(value: number): string {
  return `${(value / 1_000_000_000).toFixed(2)} miliar`;
}

export function todayIsoString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
