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
  { id: 'yellow', label: 'KUNING', hex: '#EAB308', inkOnBg: '#0F172A', key: '4' },
  { id: 'purple', label: 'UNGU', hex: '#7C3AED', inkOnBg: '#FFFFFF', key: '5' },
  { id: 'orange', label: 'ORANYE', hex: '#EA580C', inkOnBg: '#FFFFFF', key: '6' },
];

export interface StroopPrompt {
  wordColor: ColorOption;
  inkColor: ColorOption;
  isIncongruent: boolean;
}

export type StroopBestMap = Partial<Record<StroopMode, number>>;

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
    const wordColor = pool[wordIdx] as ColorOption;
    // 80% incongruent prompts (>= 75% requirement).
    const wantIncongruent = Math.random() < 0.8;
    let inkColor = wordColor;

    if (wantIncongruent && pool.length > 1) {
      const other = pool.filter((c) => c.id !== wordColor.id);
      inkColor = other[Math.floor(Math.random() * other.length)] as ColorOption;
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

  return (
    candidate ?? {
      wordColor: pool[0] as ColorOption,
      inkColor: pool[1] as ColorOption,
      isIncongruent: true,
    }
  );
}

export function validateStroopBestMap(raw: unknown): StroopBestMap | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const rec = raw as Record<string, unknown>;
  const out: StroopBestMap = {};
  if (typeof rec['sprint'] === 'number' && Number.isFinite(rec['sprint']) && rec['sprint'] >= 0) {
    out.sprint = Math.round(rec['sprint']);
  }
  if (typeof rec['survival'] === 'number' && Number.isFinite(rec['survival']) && rec['survival'] >= 0) {
    out.survival = Math.round(rec['survival']);
  }
  return out;
}
