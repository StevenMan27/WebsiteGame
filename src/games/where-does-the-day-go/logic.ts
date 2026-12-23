import { clampFinite } from '../../engine/security';

export const DAY_HOURS = 24;
export const LIFESPAN_YEARS = 80;
export const STEP_HOURS = 0.25;

export type ActivityId =
  | 'sleep'
  | 'work'
  | 'commute'
  | 'screen'
  | 'chores'
  | 'exercise'
  | 'social'
  | 'leisure';

export interface ActivityMeta {
  id: ActivityId;
  label: string;
  color: string;
}

export type DayAllocation = Record<ActivityId, number>;

export interface DayPreset {
  id: string;
  label: string;
  values: DayAllocation;
}

export const ACTIVITIES: readonly ActivityMeta[] = [
  { id: 'sleep', label: 'Tidur', color: '#1E3A8A' },
  { id: 'work', label: 'Kerja / Belajar', color: '#2563EB' },
  { id: 'commute', label: 'Komuter', color: '#475569' },
  { id: 'screen', label: 'Layar & Media Sosial', color: '#DC2626' },
  { id: 'chores', label: 'Makan & Urusan Rumah', color: '#D97706' },
  { id: 'exercise', label: 'Olahraga', color: '#059669' },
  { id: 'social', label: 'Hobi & Keluarga', color: '#7C3AED' },
  { id: 'leisure', label: 'Waktu Luang', color: '#0891B2' },
];

export const DAY_PRESETS: readonly DayPreset[] = [
  {
    id: 'office',
    label: 'Pekerja Kantoran',
    values: {
      sleep: 7,
      work: 8.5,
      commute: 1.5,
      screen: 2.5,
      chores: 1.5,
      exercise: 0.5,
      social: 1.5,
      leisure: 1,
    },
  },
  {
    id: 'student',
    label: 'Mahasiswa',
    values: {
      sleep: 6.5,
      work: 7,
      commute: 1,
      screen: 4,
      chores: 1.5,
      exercise: 0.5,
      social: 2,
      leisure: 1.5,
    },
  },
  {
    id: 'freelancer',
    label: 'Pekerja Lepas',
    values: {
      sleep: 8,
      work: 6.5,
      commute: 0.25,
      screen: 2.5,
      chores: 2,
      exercise: 1,
      social: 2,
      leisure: 1.75,
    },
  },
];

export function roundQuarter(hours: number): number {
  const safe = clampFinite(hours, 0, DAY_HOURS, 0);
  return Math.round(safe * 4) / 4;
}

export function sumHours(alloc: DayAllocation): number {
  const quarters = ACTIVITIES.reduce(
    (acc, act) => acc + Math.round(roundQuarter(alloc[act.id]) * 4),
    0
  );
  return quarters / 4;
}

/**
 * Adjusts hours cleanly in 0.25h steps so total equals exactly 24.0 hours.
 */
export function autoBalanceTo24(alloc: DayAllocation): DayAllocation {
  const next: DayAllocation = { ...alloc };
  const targetQuarters = DAY_HOURS * 4;
  const currentQuarters = ACTIVITIES.reduce(
    (acc, act) => acc + Math.round(roundQuarter(next[act.id]) * 4),
    0
  );

  if (currentQuarters === targetQuarters) return next;

  if (currentQuarters < targetQuarters) {
    next.leisure = roundQuarter(next.leisure + (targetQuarters - currentQuarters) / 4);
    return next;
  }

  // Scale proportionally down to 24h in quarter-hour increments, preserving non-negative values.
  const scale = targetQuarters / currentQuarters;
  let allocated = 0;
  const scaledQuarters: Record<ActivityId, number> = {
    sleep: 0,
    work: 0,
    commute: 0,
    screen: 0,
    chores: 0,
    exercise: 0,
    social: 0,
    leisure: 0,
  };
  for (const act of ACTIVITIES) {
    const q = Math.floor(roundQuarter(next[act.id]) * 4 * scale);
    scaledQuarters[act.id] = q;
    allocated += q;
  }

  let remainder = targetQuarters - allocated;
  for (const act of ACTIVITIES) {
    if (remainder <= 0) break;
    if (next[act.id] > 0) {
      scaledQuarters[act.id] += 1;
      remainder -= 1;
    }
  }

  for (const act of ACTIVITIES) {
    next[act.id] = scaledQuarters[act.id] / 4;
  }
  return next;
}

export function projectLifetimeYears(hoursPerDay: number): number {
  return (roundQuarter(hoursPerDay) / DAY_HOURS) * LIFESPAN_YEARS;
}

export function formatHours(hours: number): string {
  const q = roundQuarter(hours);
  return `${q.toFixed(q % 1 === 0 ? 0 : q % 0.5 === 0 ? 1 : 2)} jam`;
}
