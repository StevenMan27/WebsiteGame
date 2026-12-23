import { WORDS_EN } from './wordsEn';
import { WORDS_ID } from './wordsId';
import { SNIPPETS } from './snippets';

export type Lang = 'id' | 'en' | 'code';
export type Duration = 15 | 30 | 60;

export const LANGS: readonly { id: Lang; label: string }[] = [
  { id: 'id', label: 'ID' },
  { id: 'en', label: 'EN' },
  { id: 'code', label: 'JS/TS' },
];
export const DURATIONS: readonly Duration[] = [15, 30, 60];
export const BUCKET_SEC = 5;

function shuffled<T>(src: readonly T[]): T[] {
  const a = [...src];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const ai = a[i];
    const aj = a[j];
    if (ai === undefined || aj === undefined) continue;
    a[i] = aj;
    a[j] = ai;
  }
  return a;
}

export function buildStream(lang: Lang, count = 260): string[] {
  if (lang === 'code') {
    const out: string[] = [];
    while (out.length < count) {
      for (const s of shuffled(SNIPPETS)) out.push(...s.split(' '));
    }
    return out;
  }
  const bank = lang === 'id' ? WORDS_ID : WORDS_EN;
  const out: string[] = [];
  while (out.length < count) out.push(...shuffled(bank));
  return out.slice(0, count);
}

export interface Tracker {
  keys: number;
  correctKeys: number;
  correctChars: number;
  typos: Record<string, number>;
  buckets: number[];
}

export function newTracker(): Tracker {
  return { keys: 0, correctKeys: 0, correctChars: 0, typos: {}, buckets: [] };
}

/** Catat satu ketikan karakter. Mengembalikan tracker baru (immutable). */
export function recordKey(t: Tracker, typed: string, expected: string | undefined, elapsedSec: number): Tracker {
  const ok = expected !== undefined && typed === expected;
  const typos = { ...t.typos };
  const buckets = [...t.buckets];
  const b = Math.floor(Math.max(0, elapsedSec) / BUCKET_SEC);
  while (buckets.length <= b) buckets.push(0);
  if (ok) {
    buckets[b] = (buckets[b] ?? 0) + 1;
  } else if (expected !== undefined && /\S/.test(expected)) {
    typos[expected] = (typos[expected] ?? 0) + 1;
  }
  return {
    keys: t.keys + 1,
    correctKeys: t.correctKeys + (ok ? 1 : 0),
    correctChars: t.correctChars,
    typos,
    buckets,
  };
}

export function commitWord(t: Tracker, typed: string, target: string): Tracker {
  const ok = typed === target;
  return { ...t, correctChars: t.correctChars + (ok ? target.length + 1 : 0) };
}

export interface Result {
  wpm: number;
  accuracy: number;
  series: number[];
  topTypos: { ch: string; n: number }[];
}

export function computeResult(t: Tracker, duration: Duration): Result {
  const minutes = duration / 60;
  const wpm = Math.round((t.correctChars / 5 / minutes) * 10) / 10;
  const accuracy = t.keys === 0 ? 0 : Math.round((t.correctKeys / t.keys) * 1000) / 10;
  const n = Math.ceil(duration / BUCKET_SEC);
  const series: number[] = [];
  for (let i = 0; i < n; i++) {
    series.push(Math.round(((t.buckets[i] ?? 0) / 5 / (BUCKET_SEC / 60)) * 10) / 10);
  }
  const topTypos = Object.entries(t.typos)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([ch, n2]) => ({ ch, n: n2 }));
  return { wpm, accuracy, series, topTypos };
}

/** Saring input ke ASCII cetak 32..126 (spasi ikut dipertahankan) dan batasi 40 karakter. */
export function sanitizeTyped(raw: string): string {
  return raw.replace(/[^\x20-\x7E]/g, '').slice(0, 40);
}

export function modeKey(lang: Lang, duration: Duration): string {
  return `${lang}-${duration}`;
}
