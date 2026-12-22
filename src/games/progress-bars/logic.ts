import { getDaysInMonth, isLeapYear } from '../../engine/mathUtils';
import { clampFinite, sanitizeUserText } from '../../engine/security';

export const CUSTOM_TARGETS_KEY = 'custom_progress-bars';
export const MAX_CUSTOM_TARGETS = 8;
export const MAX_TARGET_LABEL_LEN = 48;

// Astronomical reference new moon (2000-01-06 18:14 UTC) and mean synodic month length.
const NEW_MOON_EPOCH_MS = Date.UTC(2000, 0, 6, 18, 14, 0);
const SYNODIC_MONTH_MS = 29.530588 * 86_400_000;

// Solar Cycle 25 began in December 2019 with an ~11-year nominal period.
const SOLAR_CYCLE_25_START_MS = Date.UTC(2019, 11, 1, 0, 0, 0);
const SOLAR_CYCLE_MS = 11 * 365.2425 * 86_400_000;

export type ProgressKind = 'time' | 'moon' | 'solar';

export interface TimeProgressItem {
  id: string;
  label: string;
  subtitle: string;
  percent: number;
  remainingText: string;
  kind: ProgressKind;
  accentColor: string;
  moonPhase?: number; // 0..1 synodic position
}

export interface CustomTarget {
  id: string;
  label: string;
  createdAt: number;
  targetAt: number;
}

export interface CustomTargetStatus {
  target: CustomTarget;
  percent: number;
  reached: boolean;
  remainingText: string;
}

function formatRemaining(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return 'Tercapai 100%';
  const totalSec = Math.floor(ms / 1000);
  if (totalSec < 60) return `${totalSec} detik lagi`;
  const days = Math.floor(totalSec / 86_400);
  const hours = Math.floor((totalSec % 86_400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  if (days >= 365) {
    const years = Math.floor(days / 365.2425);
    const remDays = Math.floor(days - years * 365.2425);
    return `${years} thn ${remDays} hari lagi`;
  }
  if (days > 0) return `${days} hari ${hours} jam lagi`;
  if (hours > 0) return `${hours} jam ${minutes} mnt lagi`;
  return `${minutes} mnt ${totalSec % 60} dtk lagi`;
}

export function getMoonPhaseName(phase: number): string {
  const p = ((phase % 1) + 1) % 1;
  if (p < 0.03 || p >= 0.97) return 'Bulan Baru';
  if (p < 0.22) return 'Sabit Awal';
  if (p < 0.28) return 'Kuartal Pertama';
  if (p < 0.47) return 'Cembung Awal';
  if (p < 0.53) return 'Bulan Purnama';
  if (p < 0.72) return 'Cembung Akhir';
  if (p < 0.78) return 'Kuartal Akhir';
  return 'Sabit Akhir';
}

function computeProgress(nowMs: number, startMs: number, endMs: number): number {
  const span = endMs - startMs;
  if (span <= 0) return 100;
  return clampFinite(((nowMs - startMs) / span) * 100, 0, 100, 0);
}

export function computeTimeBars(now: Date): TimeProgressItem[] {
  const nowMs = now.getTime();
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();

  const startMinute = new Date(year, month, date, now.getHours(), now.getMinutes(), 0, 0).getTime();
  const endMinute = startMinute + 60_000;

  const startHour = new Date(year, month, date, now.getHours(), 0, 0, 0).getTime();
  const endHour = startHour + 3_600_000;

  const startDay = new Date(year, month, date, 0, 0, 0, 0).getTime();
  const endDay = new Date(year, month, date + 1, 0, 0, 0, 0).getTime();

  // Week runs Monday (day 0 offset) through Sunday.
  const mondayOffset = (now.getDay() + 6) % 7;
  const startWeek = new Date(year, month, date - mondayOffset, 0, 0, 0, 0).getTime();
  const endWeek = new Date(year, month, date - mondayOffset + 7, 0, 0, 0, 0).getTime();

  const daysInMonth = getDaysInMonth(year, month);
  const startMonth = new Date(year, month, 1, 0, 0, 0, 0).getTime();
  const endMonth = new Date(year, month + 1, 1, 0, 0, 0, 0).getTime();

  const daysInYear = isLeapYear(year) ? 366 : 365;
  const startYear = new Date(year, 0, 1, 0, 0, 0, 0).getTime();
  const endYear = new Date(year + 1, 0, 1, 0, 0, 0, 0).getTime();

  const decadeStart = Math.floor(year / 10) * 10;
  const startDecade = new Date(decadeStart, 0, 1).getTime();
  const endDecade = new Date(decadeStart + 10, 0, 1).getTime();

  const centuryStart = Math.floor(year / 100) * 100;
  const startCentury = new Date(centuryStart, 0, 1).getTime();
  const endCentury = new Date(centuryStart + 100, 0, 1).getTime();

  const millenniumStart = Math.floor(year / 1000) * 1000;
  const startMillennium = new Date(millenniumStart, 0, 1).getTime();
  const endMillennium = new Date(millenniumStart + 1000, 0, 1).getTime();

  const moonCycles = (nowMs - NEW_MOON_EPOCH_MS) / SYNODIC_MONTH_MS;
  const moonPhase = ((moonCycles % 1) + 1) % 1;
  const moonRemainingMs = (1 - moonPhase) * SYNODIC_MONTH_MS;

  const solarCycles = (nowMs - SOLAR_CYCLE_25_START_MS) / SOLAR_CYCLE_MS;
  const solarPhase = ((solarCycles % 1) + 1) % 1;
  const solarRemainingMs = (1 - solarPhase) * SOLAR_CYCLE_MS;

  return [
    {
      id: 'minute',
      label: 'Menit Ini',
      subtitle: '60 detik',
      percent: computeProgress(nowMs, startMinute, endMinute),
      remainingText: formatRemaining(endMinute - nowMs),
      kind: 'time',
      accentColor: '#2563EB',
    },
    {
      id: 'hour',
      label: 'Jam Ini',
      subtitle: `${String(now.getHours()).padStart(2, '0')}:00 - ${String((now.getHours() + 1) % 24).padStart(2, '0')}:00`,
      percent: computeProgress(nowMs, startHour, endHour),
      remainingText: formatRemaining(endHour - nowMs),
      kind: 'time',
      accentColor: '#2563EB',
    },
    {
      id: 'day',
      label: 'Hari Ini',
      subtitle: '24 jam lokal',
      percent: computeProgress(nowMs, startDay, endDay),
      remainingText: formatRemaining(endDay - nowMs),
      kind: 'time',
      accentColor: '#1D4ED8',
    },
    {
      id: 'week',
      label: 'Minggu Ini',
      subtitle: 'Senin s.d. Minggu',
      percent: computeProgress(nowMs, startWeek, endWeek),
      remainingText: formatRemaining(endWeek - nowMs),
      kind: 'time',
      accentColor: '#0284C7',
    },
    {
      id: 'month',
      label: 'Bulan Ini',
      subtitle: `${daysInMonth} hari (${now.toLocaleString('id-ID', { month: 'long' })})`,
      percent: computeProgress(nowMs, startMonth, endMonth),
      remainingText: formatRemaining(endMonth - nowMs),
      kind: 'time',
      accentColor: '#0D9488',
    },
    {
      id: 'year',
      label: `Tahun ${year}`,
      subtitle: `${daysInYear} hari${isLeapYear(year) ? ' (kabisat)' : ''}`,
      percent: computeProgress(nowMs, startYear, endYear),
      remainingText: formatRemaining(endYear - nowMs),
      kind: 'time',
      accentColor: '#059669',
    },
    {
      id: 'decade',
      label: `Dekade ${decadeStart}-an`,
      subtitle: `${decadeStart} - ${decadeStart + 9}`,
      percent: computeProgress(nowMs, startDecade, endDecade),
      remainingText: formatRemaining(endDecade - nowMs),
      kind: 'time',
      accentColor: '#D97706',
    },
    {
      id: 'century',
      label: `Abad ke-${Math.floor(year / 100) + 1}`,
      subtitle: `${centuryStart} - ${centuryStart + 99}`,
      percent: computeProgress(nowMs, startCentury, endCentury),
      remainingText: formatRemaining(endCentury - nowMs),
      kind: 'time',
      accentColor: '#EA580C',
    },
    {
      id: 'millennium',
      label: `Milenium ke-${Math.floor(year / 1000) + 1}`,
      subtitle: `${millenniumStart} - ${millenniumStart + 999}`,
      percent: computeProgress(nowMs, startMillennium, endMillennium),
      remainingText: formatRemaining(endMillennium - nowMs),
      kind: 'time',
      accentColor: '#DC2626',
    },
    {
      id: 'moon',
      label: 'Fase Bulan',
      subtitle: `${getMoonPhaseName(moonPhase)} (siklus 29.53 hari)`,
      percent: clampFinite(moonPhase * 100, 0, 100, 0),
      remainingText: `${formatRemaining(moonRemainingMs)} ke Bulan Baru`,
      kind: 'moon',
      accentColor: '#4F46E5',
      moonPhase,
    },
    {
      id: 'solar',
      label: 'Siklus Matahari ke-25',
      subtitle: 'Periode ~11 tahun (mulai Des 2019)',
      percent: clampFinite(solarPhase * 100, 0, 100, 0),
      remainingText: formatRemaining(solarRemainingMs),
      kind: 'solar',
      accentColor: '#B45309',
    },
  ];
}

export function evaluateCustomTarget(target: CustomTarget, nowMs: number): CustomTargetStatus {
  const reached = nowMs >= target.targetAt;
  const percent = reached ? 100 : computeProgress(nowMs, target.createdAt, target.targetAt);
  return {
    target,
    percent,
    reached,
    remainingText: reached ? 'Tercapai 100%' : formatRemaining(target.targetAt - nowMs),
  };
}

export function validateCustomTargets(raw: unknown): CustomTarget[] | null {
  if (!Array.isArray(raw)) return null;
  const safe: CustomTarget[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const id = typeof rec['id'] === 'string' ? sanitizeUserText(rec['id'], 40) : '';
    const label = typeof rec['label'] === 'string' ? sanitizeUserText(rec['label'], MAX_TARGET_LABEL_LEN) : '';
    const createdAt = clampFinite(rec['createdAt'], 0, 8.64e15, NaN);
    const targetAt = clampFinite(rec['targetAt'], 0, 8.64e15, NaN);
    if (id && label && Number.isFinite(createdAt) && Number.isFinite(targetAt)) {
      safe.push({ id, label, createdAt, targetAt });
    }
    if (safe.length >= MAX_CUSTOM_TARGETS) break;
  }
  return safe;
}
