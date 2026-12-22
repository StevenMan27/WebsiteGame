import { hashDateSeed, seededRandom } from '../../engine/mathUtils';
import { WORDS_EN_5 } from './wordsEn';
import { WORDS_ID_5 } from './wordsId';

export type Lang = 'id' | 'en';
export type PlayMode = 'daily' | 'free';
export type LetterState = 'correct' | 'present' | 'absent';

export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;

export interface GuessStats {
  played: number;
  won: number;
  streak: number;
  maxStreak: number;
  dist: [number, number, number, number, number, number];
  lastDailyKey: string;
}

export const EMPTY_STATS: GuessStats = {
  played: 0,
  won: 0,
  streak: 0,
  maxStreak: 0,
  dist: [0, 0, 0, 0, 0, 0],
  lastDailyKey: '',
};

export function todayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDictionary(lang: Lang): readonly string[] {
  return lang === 'id' ? WORDS_ID_5 : WORDS_EN_5;
}

export function pickTarget(lang: Lang, mode: PlayMode, date: Date = new Date()): string {
  const dict = getDictionary(lang);
  if (mode === 'daily') {
    const salt = lang === 'id' ? 1013 : 2029;
    const rng = seededRandom(hashDateSeed(date) + salt);
    return dict[Math.floor(rng() * dict.length)] ?? 'RUMAH';
  }
  return dict[Math.floor(Math.random() * dict.length)] ?? 'RUMAH';
}

/**
 * Evaluasi tebakan wajib 2-pass agar huruf kembar 100% akurat:
 * Pass 1 tandai hijau dan kurangi frekuensi huruf target.
 * Pass 2 tandai kuning hanya bila sisa frekuensi > 0.
 */
export function evaluateGuess(guess: string, target: string): LetterState[] {
  const g = guess.toUpperCase();
  const t = target.toUpperCase();
  const result: LetterState[] = new Array<LetterState>(WORD_LENGTH).fill('absent');
  const freq = new Map<string, number>();

  for (let i = 0; i < WORD_LENGTH; i++) {
    const tc = t.charAt(i);
    if (g.charAt(i) === tc) {
      result[i] = 'correct';
    } else {
      freq.set(tc, (freq.get(tc) ?? 0) + 1);
    }
  }

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === 'correct') continue;
    const gc = g.charAt(i);
    const left = freq.get(gc) ?? 0;
    if (left > 0) {
      result[i] = 'present';
      freq.set(gc, left - 1);
    }
  }
  return result;
}

const RANK: Record<LetterState, number> = { absent: 0, present: 1, correct: 2 };

export function mergeKeyStates(
  guesses: readonly string[],
  target: string,
): Record<string, LetterState> {
  const map: Record<string, LetterState> = {};
  for (const guess of guesses) {
    const evals = evaluateGuess(guess, target);
    for (let i = 0; i < WORD_LENGTH; i++) {
      const ch = guess.charAt(i).toUpperCase();
      const st = evals[i] ?? 'absent';
      const prev = map[ch];
      if (!prev || RANK[st] > RANK[prev]) {
        map[ch] = st;
      }
    }
  }
  return map;
}

export function validateStats(raw: unknown): GuessStats | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const o = raw as Record<string, unknown>;
  const dist = o.dist;
  if (!Array.isArray(dist) || dist.length !== 6) return null;
  if (!dist.every((n) => typeof n === 'number' && Number.isInteger(n) && n >= 0)) return null;
  const num = (v: unknown): number | null =>
    typeof v === 'number' && Number.isInteger(v) && v >= 0 ? v : null;
  const played = num(o.played);
  const won = num(o.won);
  const streak = num(o.streak);
  const maxStreak = num(o.maxStreak);
  if (played === null || won === null || streak === null || maxStreak === null) return null;
  return {
    played,
    won,
    streak,
    maxStreak,
    dist: [dist[0] as number, dist[1] as number, dist[2] as number, dist[3] as number, dist[4] as number, dist[5] as number],
    lastDailyKey: typeof o.lastDailyKey === 'string' ? o.lastDailyKey.slice(0, 16) : '',
  };
}

export function recordOutcome(prev: GuessStats, won: boolean, attempts: number, dailyKey?: string): GuessStats {
  const dist: [number, number, number, number, number, number] = [...prev.dist];
  if (won && attempts >= 1 && attempts <= 6) {
    dist[attempts - 1] = (dist[attempts - 1] ?? 0) + 1;
  }
  const streak = won ? prev.streak + 1 : 0;
  return {
    played: prev.played + 1,
    won: prev.won + (won ? 1 : 0),
    streak,
    maxStreak: Math.max(prev.maxStreak, streak),
    dist,
    lastDailyKey: dailyKey ?? prev.lastDailyKey,
  };
}
