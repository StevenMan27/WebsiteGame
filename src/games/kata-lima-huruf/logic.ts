import { hashDateSeed, seededRandom } from '../../engine/mathUtils';
import { isRecord } from '../../engine/security';
import { WORDS_EN_5 } from './wordsEn';
import { WORDS_ID_5 } from './wordsId';

export type Lang = 'id' | 'en';
export type PlayMode = 'daily' | 'free';
export type LetterState = 'correct' | 'present' | 'absent';
export type DistTuple = [number, number, number, number, number, number];

export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;
export const MAX_STAT_VALUE = 100000;

export interface GuessStats {
  played: number;
  won: number;
  streak: number;
  maxStreak: number;
  dist: DistTuple;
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

export function dailyKey(lang: Lang, date: Date = new Date()): string {
  return `${lang}:${todayKey(date)}`;
}

export function isDailyDone(stats: GuessStats, lang: Lang, date: Date = new Date()): boolean {
  return stats.lastDailyKey === dailyKey(lang, date);
}

export function getDictionary(lang: Lang): readonly string[] {
  return lang === 'id' ? WORDS_ID_5 : WORDS_EN_5;
}

export function pickTarget(lang: Lang, mode: PlayMode, date: Date = new Date()): string {
  const dict = getDictionary(lang);
  if (mode === 'daily') {
    const salt = lang === 'id' ? 1013 : 2029;
    const rng = seededRandom(hashDateSeed(date) + salt);
    return dict[Math.floor(rng() * dict.length)] ?? dict[0] ?? 'RUMAH';
  }
  return dict[Math.floor(Math.random() * dict.length)] ?? dict[0] ?? 'RUMAH';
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

function isBoundedInt(value: unknown, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= max;
}

function isDistTuple(value: unknown): value is DistTuple {
  return Array.isArray(value) && value.length === 6 && value.every((n) => isBoundedInt(n, MAX_STAT_VALUE));
}

export function validateStats(raw: unknown): GuessStats | null {
  if (!isRecord(raw)) return null;
  const played = raw['played'];
  const won = raw['won'];
  const streak = raw['streak'];
  const maxStreak = raw['maxStreak'];
  const dist = raw['dist'];
  if (
    !isBoundedInt(played, MAX_STAT_VALUE) ||
    !isBoundedInt(won, MAX_STAT_VALUE) ||
    !isBoundedInt(streak, MAX_STAT_VALUE) ||
    !isBoundedInt(maxStreak, MAX_STAT_VALUE) ||
    !isDistTuple(dist)
  ) {
    return null;
  }
  if (won > played || streak > maxStreak) return null;
  const distTotal = dist.reduce((sum, n) => sum + n, 0);
  if (distTotal > won) return null;
  const lastDailyKey = typeof raw['lastDailyKey'] === 'string' ? raw['lastDailyKey'].slice(0, 16) : '';
  return { played, won, streak, maxStreak, dist, lastDailyKey };
}

export function recordOutcome(prev: GuessStats, won: boolean, attempts: number, daily?: string): GuessStats {
  const dist: DistTuple = [...prev.dist];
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
    lastDailyKey: daily ?? prev.lastDailyKey,
  };
}
