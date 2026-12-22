export type MathMode = 'sprint' | 'endless';
export type MathPhase = 'idle' | 'playing' | 'gameover';

export interface MathQuestion {
  readonly prompt: string;
  readonly answer: number;
  readonly tier: number;
  readonly operatorLabel: string;
}

export const SPRINT_DURATION_SEC = 60;
export const ENDLESS_MAX_LIVES = 3;
export const STREAK_BONUS_INTERVAL = 5;
export const STREAK_BONUS_SEC = 3;

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function getTierFromSolved(solved: number): number {
  if (solved < 5) return 1;
  if (solved < 12) return 2;
  if (solved < 20) return 3;
  if (solved < 30) return 4;
  return 5;
}

export function getTierLabel(tier: number): string {
  switch (tier) {
    case 1:
      return 'Tier 1 · Dasar (+ −)';
    case 2:
      return 'Tier 2 · Puluhan (+ −)';
    case 3:
      return 'Tier 3 · Perkalian (×)';
    case 4:
      return 'Tier 4 · Pembagian (÷)';
    default:
      return 'Tier 5 · Aljabar (?)';
  }
}

export function generateQuestion(tier: number): MathQuestion {
  const safeTier = Math.max(1, Math.min(5, Math.round(tier)));

  if (safeTier === 1) {
    if (Math.random() < 0.5) {
      const a = randInt(2, 20);
      const b = randInt(2, 20);
      return { prompt: `${a} + ${b} = ?`, answer: a + b, tier: 1, operatorLabel: '+' };
    }
    const a = randInt(8, 20);
    const b = randInt(1, a - 1);
    return { prompt: `${a} − ${b} = ?`, answer: a - b, tier: 1, operatorLabel: '−' };
  }

  if (safeTier === 2) {
    if (Math.random() < 0.5) {
      const a = randInt(12, 89);
      const b = randInt(10, 99 - a > 10 ? 99 - a : 45);
      return { prompt: `${a} + ${b} = ?`, answer: a + b, tier: 2, operatorLabel: '+' };
    }
    const a = randInt(25, 99);
    const b = randInt(10, a - 5);
    return { prompt: `${a} − ${b} = ?`, answer: a - b, tier: 2, operatorLabel: '−' };
  }

  if (safeTier === 3) {
    const a = randInt(2, 12);
    const b = randInt(2, 12);
    return { prompt: `${a} × ${b} = ?`, answer: a * b, tier: 3, operatorLabel: '×' };
  }

  if (safeTier === 4) {
    const b = randInt(2, 12);
    const ans = randInt(2, 15);
    const a = b * ans;
    return { prompt: `${a} ÷ ${b} = ?`, answer: ans, tier: 4, operatorLabel: '÷' };
  }

  const variant = randInt(0, 2);
  if (variant === 0) {
    const factor = randInt(3, 12);
    const unknown = randInt(2, 12);
    return { prompt: `? × ${factor} = ${factor * unknown}`, answer: unknown, tier: 5, operatorLabel: '?' };
  }
  if (variant === 1) {
    const unknown = randInt(6, 38);
    const result = randInt(8, 45);
    const total = unknown + result;
    return { prompt: `${total} − ? = ${result}`, answer: unknown, tier: 5, operatorLabel: '?' };
  }
  const left = randInt(11, 54);
  const unknown = randInt(7, 45);
  return { prompt: `${left} + ? = ${left + unknown}`, answer: unknown, tier: 5, operatorLabel: '?' };
}
