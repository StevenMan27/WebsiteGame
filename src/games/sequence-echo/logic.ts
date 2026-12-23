export type PadCountMode = 4 | 6;
export type EchoPhase = 'idle' | 'playing' | 'input' | 'round-clear' | 'gameover';

export interface EchoPadConfig {
  readonly id: number;
  readonly label: string;
  readonly note: string;
  readonly frequency: number;
  readonly baseHex: string;
  readonly glowHex: string;
  readonly keyHint: string;
  readonly altKey?: string;
}

export const ECHO_PADS: readonly EchoPadConfig[] = [
  { id: 0, label: 'Biru', note: 'C4', frequency: 261.63, baseHex: '#2563EB', glowHex: '#60A5FA', keyHint: '1', altKey: 'q' },
  { id: 1, label: 'Hijau', note: 'D4', frequency: 293.66, baseHex: '#10B981', glowHex: '#34D399', keyHint: '2', altKey: 'w' },
  { id: 2, label: 'Amber', note: 'E4', frequency: 329.63, baseHex: '#F59E0B', glowHex: '#FCD34D', keyHint: '3', altKey: 'a' },
  { id: 3, label: 'Merah', note: 'G4', frequency: 392.0, baseHex: '#EF4444', glowHex: '#F87171', keyHint: '4', altKey: 's' },
  { id: 4, label: 'Teal', note: 'A4', frequency: 440.0, baseHex: '#0D9488', glowHex: '#2DD4BF', keyHint: '5' },
  { id: 5, label: 'Indigo', note: 'C5', frequency: 523.25, baseHex: '#4F46E5', glowHex: '#818CF8', keyHint: '6' },
];

export const BASE_STEP_MS = 560;
export const MIN_STEP_MS = 240;
export const STEP_DECAY_MS = 26;

export function getPadsForMode(mode: PadCountMode): readonly EchoPadConfig[] {
  return ECHO_PADS.slice(0, mode);
}

export function getStepDurationMs(sequenceLength: number): number {
  const reduction = Math.max(0, sequenceLength - 1) * STEP_DECAY_MS;
  return Math.max(MIN_STEP_MS, BASE_STEP_MS - reduction);
}

export function appendRandomStep(current: readonly number[], mode: PadCountMode): number[] {
  const next = Math.floor(Math.random() * mode);
  return [...current, next];
}

export function mapKeyToPadId(key: string, mode: PadCountMode): number | null {
  const k = key.toLowerCase();
  const pads = getPadsForMode(mode);
  for (const pad of pads) {
    if (k === pad.keyHint) return pad.id;
    if (mode === 4 && pad.altKey && k === pad.altKey) return pad.id;
  }
  return null;
}

export function getStatusText(phase: EchoPhase, idx: number, total: number, paused: boolean): string {
  if (paused) return 'Urutan dijeda karena tab tidak aktif. Tekan Lanjutkan untuk memutar ulang.';
  if (phase === 'idle') return 'Tekan Mulai untuk mendengarkan urutan nada pertama.';
  if (phase === 'playing') return 'Perhatikan dan dengarkan urutan. Input dikunci sementara.';
  if (phase === 'input') return `Giliran Anda: langkah ${idx + 1} dari ${total}.`;
  if (phase === 'round-clear') return 'Tepat. Bersiap ke urutan berikutnya.';
  return 'Urutan salah. Pad bertanda Benar adalah langkah yang seharusnya.';
}
