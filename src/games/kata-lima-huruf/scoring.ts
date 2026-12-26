import { hashString, pick, seededRandom } from '../../engine/random';
import { clampInt, isRecord, isStringArray, packSave, unpackSave } from '../../engine/save';
import { readStorageRaw, writeStorageRaw } from '../../engine/storage';
import { EMPTY_STATS, MAX_GUESSES, WORD_LENGTH } from './types';
import type { GameStatus, KataSave, LetterState, Row, Stats } from './types';
import { ANSWER_WORDS, isValidWord } from './words';

/* ---------- Penilaian huruf ---------- */

// Penilaian jujur ala Wordle: huruf hijau dikunci dulu, baru kuning memakai sisa stok.
export function scoreGuess(guess: string, answer: string): LetterState[] {
  const result: LetterState[] = Array.from({ length: guess.length }, () => 'absent');
  const stock = new Map<string, number>();
  for (const char of answer) stock.set(char, (stock.get(char) ?? 0) + 1);

  for (let i = 0; i < guess.length; i += 1) {
    const letter = guess.charAt(i);
    if (letter === answer.charAt(i)) {
      result[i] = 'correct';
      stock.set(letter, (stock.get(letter) ?? 1) - 1);
    }
  }
  for (let i = 0; i < guess.length; i += 1) {
    if (result[i] === 'correct') continue;
    const letter = guess.charAt(i);
    const left = stock.get(letter) ?? 0;
    if (left > 0) {
      result[i] = 'present';
      stock.set(letter, left - 1);
    }
  }
  return result;
}

export function buildRows(guesses: readonly string[], answer: string): Row[] {
  return guesses.map((guess) => {
    const states = scoreGuess(guess, answer);
    return guess.split('').map((letter, index) => ({ letter, state: states[index] ?? 'absent' }));
  });
}

// Warna keyboard: hijau mengalahkan kuning, kuning mengalahkan abu.
export function mergeKeyState(current: LetterState | undefined, next: LetterState): LetterState {
  if (current === 'correct' || next === 'correct') return 'correct';
  if (current === 'present' || next === 'present') return 'present';
  return 'absent';
}

export function keyStatesUpTo(rows: readonly Row[], visibleRows: number): Record<string, LetterState> {
  const out: Record<string, LetterState> = {};
  for (const row of rows.slice(0, visibleRows)) {
    for (const cell of row) out[cell.letter] = mergeKeyState(out[cell.letter], cell.state);
  }
  return out;
}

/* ---------- Jawaban dan statistik ---------- */

// Jawaban harian berganti pada tengah malam waktu perangkat.
export function dailyAnswer(now: Date = new Date()): string {
  const key = `kata-${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  return pick(seededRandom(hashString(key)), ANSWER_WORDS) ?? 'KATA';
}

// Main lagi: acak dari waktu, hitungan ronde, dan jawaban sebelumnya agar tidak langsung mengulang.
export function randomAnswer(seed: number, avoid: string): string {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const roll = seededRandom(hashString(`kata-${Date.now()}-${seed}-${attempt}`));
    const word = pick(roll, ANSWER_WORDS) ?? 'KATA';
    if (word !== avoid) return word;
  }
  return pick(seededRandom(seed + 17), ANSWER_WORDS) ?? 'KATA';
}

// Statistik hanya dihitung sekali per ronde yang baru selesai.
export function nextStats(stats: Stats, status: GameStatus): Stats {
  if (status === 'playing') return stats;
  const won = status === 'won';
  const streak = won ? stats.streak + 1 : 0;
  return {
    played: stats.played + 1,
    won: stats.won + (won ? 1 : 0),
    streak,
    best: Math.max(stats.best, streak),
  };
}

/* ---------- Simpan dan muat ---------- */

const SAVE_KEY = 'game.kata-lima-huruf.v1';
const SAVE_VERSION = 1;

function isStats(value: unknown): value is Stats {
  return (
    isRecord(value) &&
    typeof value.played === 'number' &&
    typeof value.won === 'number' &&
    typeof value.streak === 'number' &&
    typeof value.best === 'number'
  );
}

function isKataSave(value: unknown): value is KataSave {
  if (!isRecord(value)) return false;
  if (typeof value.answer !== 'string' || !isValidWord(value.answer)) return false;
  if (!isStringArray(value.guesses, MAX_GUESSES)) return false;
  if (!value.guesses.every((guess) => isValidWord(guess))) return false;
  if (typeof value.current !== 'string' || !/^[A-Z]{0,5}$/.test(value.current)) return false;
  if (value.status !== 'playing' && value.status !== 'won' && value.status !== 'lost') return false;
  return isStats(value.stats);
}

function readRawStats(): Stats | null {
  const raw = readStorageRaw(SAVE_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isRecord(parsed) && isRecord(parsed.data) && isStats(parsed.data.stats)) {
      const s = parsed.data.stats;
      return {
        played: clampInt(s.played, 0, 1_000_000, 0),
        won: clampInt(s.won, 0, 1_000_000, 0),
        streak: clampInt(s.streak, 0, 1_000_000, 0),
        best: clampInt(s.best, 0, 1_000_000, 0),
      };
    }
  } catch {
    // Data rusak diperlakukan seperti belum pernah bermain.
  }
  return null;
}

export function loadStats(): Stats {
  return readRawStats() ?? { ...EMPTY_STATS };
}

// Refresh saat bermain melanjutkan ronde yang sama; ronde korup dimulai ulang, statistik tetap.
export function loadGame(): KataSave {
  const data = unpackSave<KataSave>(readStorageRaw(SAVE_KEY), SAVE_VERSION, isKataSave);
  if (!data) return { answer: dailyAnswer(), guesses: [], current: '', status: 'playing', stats: loadStats() };
  const guesses = data.guesses.slice(0, MAX_GUESSES);
  const solved = guesses[guesses.length - 1] === data.answer;
  const status: GameStatus = solved ? 'won' : guesses.length >= MAX_GUESSES ? 'lost' : data.status === 'lost' ? 'lost' : 'playing';
  const current = status === 'playing' ? data.current.slice(0, WORD_LENGTH) : '';
  const safeStats: Stats = {
    played: clampInt(data.stats.played, 0, 1_000_000, 0),
    won: clampInt(data.stats.won, 0, 1_000_000, 0),
    streak: clampInt(data.stats.streak, 0, 1_000_000, 0),
    best: clampInt(data.stats.best, 0, 1_000_000, 0),
  };
  return { answer: data.answer, guesses, current, status, stats: safeStats };
}

export function saveGame(state: KataSave): void {
  writeStorageRaw(SAVE_KEY, packSave(state, SAVE_VERSION));
}
