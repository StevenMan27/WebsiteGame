export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;

export type LetterState = 'correct' | 'present' | 'absent';

export interface Stats {
  played: number;
  won: number;
  streak: number;
  best: number;
}

export interface KataSave {
  answer: string;
  guesses: string[];
  current: string;
  status: GameStatus;
  stats: Stats;
}

export type GameStatus = 'playing' | 'won' | 'lost';

// Satu baris petunjuk: huruf dan statusnya, sudah dinilai untuk jawaban ini.
export type Row = readonly { readonly letter: string; readonly state: LetterState }[];

export const EMPTY_STATS: Stats = { played: 0, won: 0, streak: 0, best: 0 };
