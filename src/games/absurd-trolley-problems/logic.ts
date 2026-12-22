import { TROLLEY_DILEMMAS } from './data';
import type { MoralAxis } from './data';

export type DecisionSide = 'straight' | 'branch';

export interface TrolleyProgress {
  index: number;
  choices: DecisionSide[];
}

export const EMPTY_PROGRESS: TrolleyProgress = { index: 0, choices: [] };

export function validateProgress(raw: unknown): TrolleyProgress | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const o = raw as Record<string, unknown>;
  const choices = o.choices;
  if (!Array.isArray(choices)) return null;
  if (choices.length > TROLLEY_DILEMMAS.length) return null;
  if (!choices.every((c) => c === 'straight' || c === 'branch')) return null;
  const index = typeof o.index === 'number' && Number.isInteger(o.index) && o.index >= 0 && o.index <= TROLLEY_DILEMMAS.length
    ? o.index
    : choices.length;
  return { index, choices: choices as DecisionSide[] };
}

export interface MoralProfile {
  dominant: MoralAxis;
  title: string;
  description: string;
  pullRate: number;
  counts: Record<MoralAxis, number>;
  netSaved: number;
}

const AXIS_META: Record<MoralAxis, { title: string; description: string }> = {
  utilitarian: {
    title: 'Arsitek Utilitarian',
    description: 'Kamu menghitung dampak terbesar dan berani menarik tuas demi menyelamatkan lebih banyak.',
  },
  deontologist: {
    title: 'Penjaga Prinsip',
    description: 'Kamu berpegang pada aturan moral dan enggan menjadi penyebab langsung kerugian baru.',
  },
  pragmatist: {
    title: 'Hakim Pragmatis',
    description: 'Kamu menimbang konteks, hubungan, dan dampak sosial dibanding sekadar angka mentah.',
  },
  chaos: {
    title: 'Agen Kekacauan',
    description: 'Pilihanmu tak terduga dan sering mematahkan ekspektasi filsafat konvensional.',
  },
};

export function computeMoralProfile(choices: readonly DecisionSide[]): MoralProfile {
  const counts: Record<MoralAxis, number> = {
    utilitarian: 0,
    deontologist: 0,
    pragmatist: 0,
    chaos: 0,
  };
  let pulls = 0;
  let netSaved = 0;

  choices.forEach((side, i) => {
    const dilemma = TROLLEY_DILEMMAS[i];
    if (!dilemma) return;
    if (side === 'branch') pulls += 1;
    const picked = side === 'branch' ? dilemma.branch : dilemma.straight;
    counts[picked.axis] += 1;
    netSaved += picked.savedDelta;
  });

  const entries: [MoralAxis, number][] = [
    ['utilitarian', counts.utilitarian],
    ['deontologist', counts.deontologist],
    ['pragmatist', counts.pragmatist],
    ['chaos', counts.chaos],
  ];
  entries.sort((a, b) => b[1] - a[1]);
  const dominant = entries[0]?.[0] ?? 'pragmatist';
  const meta = AXIS_META[dominant];
  const pullRate = choices.length === 0 ? 0 : Math.round((pulls / choices.length) * 100);
  return {
    dominant,
    title: meta.title,
    description: meta.description,
    pullRate,
    counts,
    netSaved,
  };
}
