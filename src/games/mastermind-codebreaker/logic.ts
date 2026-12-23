export type MastermindMode = 'classic' | 'expert';
export type MastermindPhase = 'playing' | 'won' | 'lost';

export interface PegColor {
  readonly id: number;
  readonly name: string;
  readonly hex: string;
  readonly textHex: string;
}

export interface FeedbackResult {
  readonly black: number;
  readonly white: number;
}

export interface GuessRow {
  readonly guess: readonly number[];
  readonly feedback: FeedbackResult;
}

export const MAX_ATTEMPTS = 10;

export const PEG_COLORS: readonly PegColor[] = [
  { id: 0, name: 'Merah', hex: '#EF4444', textHex: '#0F172A' },
  { id: 1, name: 'Biru', hex: '#2563EB', textHex: '#FFFFFF' },
  { id: 2, name: 'Hijau', hex: '#10B981', textHex: '#0F172A' },
  { id: 3, name: 'Kuning', hex: '#F59E0B', textHex: '#0F172A' },
  { id: 4, name: 'Ungu', hex: '#7C3AED', textHex: '#FFFFFF' },
  { id: 5, name: 'Sian', hex: '#06B6D4', textHex: '#0F172A' },
  { id: 6, name: 'Oranye', hex: '#EA580C', textHex: '#0F172A' },
  { id: 7, name: 'Abu', hex: '#475569', textHex: '#FFFFFF' },
];

export function getModeConfig(mode: MastermindMode): { slots: number; colorCount: number } {
  return mode === 'expert' ? { slots: 5, colorCount: 8 } : { slots: 4, colorCount: 6 };
}

export function generateSecret(mode: MastermindMode, allowDuplicates: boolean): number[] {
  const { slots, colorCount } = getModeConfig(mode);
  if (allowDuplicates) {
    return Array.from({ length: slots }, () => Math.floor(Math.random() * colorCount));
  }
  const pool = Array.from({ length: colorCount }, (_, idx) => idx);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = pool[i];
    const b = pool[j];
    if (a === undefined || b === undefined) continue;
    pool[i] = b;
    pool[j] = a;
  }
  return pool.slice(0, slots);
}

/**
 * Mandatory 2-pass Mastermind evaluation so duplicate colors are counted accurately.
 */
export function evaluateGuess(secret: readonly number[], guess: readonly number[]): FeedbackResult {
  const len = secret.length;
  let black = 0;
  const secretRem = new Map<number, number>();
  const guessRem = new Map<number, number>();

  for (let i = 0; i < len; i++) {
    const s = secret[i];
    const g = guess[i];
    if (s === undefined || g === undefined) continue;
    if (s === g) {
      black += 1;
    } else {
      secretRem.set(s, (secretRem.get(s) ?? 0) + 1);
      guessRem.set(g, (guessRem.get(g) ?? 0) + 1);
    }
  }

  let white = 0;
  for (const [colorId, countInGuess] of guessRem.entries()) {
    const countInSecret = secretRem.get(colorId) ?? 0;
    white += Math.min(countInGuess, countInSecret);
  }

  return { black, white };
}
