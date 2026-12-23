import { clampFinite, sanitizeUserText } from '../../engine/security';

import { isRecord } from '../../engine/security';

export const WEEKS_PER_YEAR = 52;
export const MIN_TARGET_AGE = 60;
export const MAX_TARGET_AGE = 100;
export const DEFAULT_TARGET_AGE = 90;
export const DEFAULT_BIRTH_DATE = '2000-01-01';
export const MILESTONE_MAX_LEN = 64;

export interface LifePhaseDef {
  readonly id: string;
  readonly label: string;
  readonly startAge: number;
  readonly endAge: number;
  readonly color: string;
}

export const LIFE_PHASES: readonly LifePhaseDef[] = [
  { id: 'childhood', label: 'Masa Kecil', startAge: 0, endAge: 6, color: '#38BDF8' },
  { id: 'school', label: 'Sekolah', startAge: 6, endAge: 18, color: '#10B981' },
  { id: 'young-adult', label: 'Dewasa Muda', startAge: 18, endAge: 26, color: '#6366F1' },
  { id: 'career', label: 'Karier', startAge: 26, endAge: 60, color: '#2563EB' },
  { id: 'retirement', label: 'Pensiun', startAge: 60, endAge: 101, color: '#8B5CF6' },
];

export const FUTURE_COLOR_LIGHT = '#E2E8F0';
export const FUTURE_COLOR_DARK = '#1E293B';
export const CURRENT_WEEK_COLOR = '#F59E0B';
export const MILESTONE_RING_COLOR = '#EF4444';

export type MilestonesMap = Record<string, string>;

const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function parseBirthDate(iso: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return new Date(2000, 0, 1);
  const year = Math.round(clampFinite(Number(match[1]), 1920, new Date().getFullYear(), 2000));
  const month = Math.round(clampFinite(Number(match[2]), 1, 12, 1)) - 1;
  const day = Math.round(clampFinite(Number(match[3]), 1, 31, 1));
  const date = new Date(year, month, day);
  if (Number.isNaN(date.getTime()) || date.getTime() > Date.now()) {
    return new Date(2000, 0, 1);
  }
  return date;
}

export function computeWeeksLived(birthDate: Date, nowMs: number = Date.now()): number {
  const diffMs = Math.max(0, nowMs - birthDate.getTime());
  return Math.floor(diffMs / (7 * 24 * 60 * 60 * 1000));
}

export function getPhaseForWeek(weekIdx: number): LifePhaseDef {
  const ageYears = Math.floor(weekIdx / WEEKS_PER_YEAR);
  for (const phase of LIFE_PHASES) {
    if (ageYears >= phase.startAge && ageYears < phase.endAge) return phase;
  }
  return LIFE_PHASES[LIFE_PHASES.length - 1] ?? {
    id: 'retirement',
    label: 'Pensiun',
    startAge: 60,
    endAge: 101,
    color: '#8B5CF6',
  };
}

export function formatWeekDate(birthDate: Date, weekIdx: number): string {
  const targetMs = birthDate.getTime() + weekIdx * 7 * 24 * 60 * 60 * 1000;
  const d = new Date(targetMs);
  const month = MONTHS_ID[d.getMonth()] ?? 'Jan';
  return `${month} ${d.getFullYear()}`;
}

export function formatWeekAge(weekIdx: number): string {
  const years = Math.floor(weekIdx / WEEKS_PER_YEAR);
  const weeks = weekIdx % WEEKS_PER_YEAR;
  return `${years} thn ${weeks} mgg`;
}

export function validateMilestones(raw: unknown): MilestonesMap | null {
  if (!isRecord(raw)) return null;
  const out: MilestonesMap = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw)) {
    if (count >= 120) break;
    if (/^\d{1,4}$/.test(k) && typeof v === 'string') {
      const cleaned = sanitizeUserText(v, MILESTONE_MAX_LEN);
      if (cleaned) {
        out[k] = cleaned;
        count += 1;
      }
    }
  }
  return out;
}
