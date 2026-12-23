import { isRecord } from '../../engine/security';

export type StroopMode = 'sprint' | 'survival';

export const SPRINT_DURATION_SEC = 45;
export const SURVIVAL_LIVES = 3;
export const UNLOCK_SIX_COLORS_SCORE = 12;
export const BEST_STROOP_KEY = 'best_modes_stroop-color-clash';

export interface ColorOption {
  id: string;
  label: string;
  hex: string;
  inkOnBg: string;
  key: string;
}

export const STROOP_COLORS: readonly ColorOption[] = [
  { id: 'red', label: 'MERAH', hex: '#DC2626', inkOnBg: '#FFFFFF', key: '1' },
  { id: 'blue', label: 'BIRU', hex: '#2563EB', inkOnBg: '#FFFFFF', key: '2' },
  { id: 'green', label: 'HIJAU', hex: '#15803D', inkOnBg: '#FFFFFF', key: '3' },
  { id: 'yellow', label: 'KUNING', hex: '#A16207', inkOnBg: '#FFFFFF', key: '4' },
  { id: 'purple', label: 'UNGU', hex: '#7C3AED', inkOnBg: '#FFFFFF', key: '5' },
  { id: 'orange', label: 'ORANYE', hex: '#C2410C', inkOnBg: '#FFFFFF', key: '6' },
];

export interface StroopPrompt {
  wordColor: ColorOption;
  inkColor: ColorOption;
  isIncongruent: boolean;
}

export type StroopBestMap = Partial<Record<StroopMode, number>>;

function pickColor(pool: readonly ColorOption[], index: number): ColorOption {
  const direct = pool[index];
  if (direct) return direct;
  const first = pool[0];
  if (first) return first;
  return {
    id: 'red',
    label: 'MERAH',
    hex: '#DC2626',
    inkOnBg: '#FFFFFF',
    key: '1',
  };
}

export function getActiveColors(correctCount: number): readonly ColorOption[] {
  return correctCount >= UNLOCK_SIX_COLORS_SCORE ? STROOP_COLORS : STROOP_COLORS.slice(0, 4);
}

export function multiplierForCombo(combo: number): number {
  if (combo >= 12) return 5;
  if (combo >= 8) return 4;
  if (combo >= 5) return 3;
  if (combo >= 2) return 2;
  return 1;
}

export function generateStroopPrompt(
  correctCount: number,
  prev?: StroopPrompt | null
): StroopPrompt {
  const pool = getActiveColors(correctCount);
  let candidate: StroopPrompt | null = null;

  for (let attempt = 0; attempt < 10; attempt++) {
    const wordIdx = Math.floor(Math.random() * pool.length);
    const wordColor = pickColor(pool, wordIdx);
    // 80% incongruent prompts (>= 75% requirement).
    const wantIncongruent = Math.random() < 0.8;
    let inkColor = wordColor;

    if (wantIncongruent && pool.length > 1) {
      const other = pool.filter((c) => c.id !== wordColor.id);
      inkColor = pickColor(other, Math.floor(Math.random() * other.length));
    }

    const next: StroopPrompt = {
      wordColor,
      inkColor,
      isIncongruent: wordColor.id !== inkColor.id,
    };

    const isRepeat =
      prev !== null &&
      prev !== undefined &&
      prev.wordColor.id === next.wordColor.id &&
      prev.inkColor.id === next.inkColor.id;
    if (!isRepeat) {
      candidate = next;
      break;
    }
  }

  if (candidate) return candidate;
  return {
    wordColor: pickColor(pool, 0),
    inkColor: pickColor(pool, 1),
    isIncongruent: true,
  };
}

function readBestValue(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null;
  return Math.round(value);
}

export function validateStroopBestMap(raw: unknown): StroopBestMap | null {
  if (!isRecord(raw)) return null;
  const out: StroopBestMap = {};
  const sprint = readBestValue(raw['sprint']);
  if (sprint !== null) out.sprint = sprint;
  const survival = readBestValue(raw['survival']);
  if (survival !== null) out.survival = survival;
  return out;
}
