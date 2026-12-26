// Denyut: tipe, konstanta, dan palet lajur untuk permainan irama empat lajur.

export type Lane = 0 | 1 | 2 | 3;

export const LANE_COUNT = 4;
export const LANE_COLORS = ['#fb923c', '#818cf8', '#38bdf8', '#4ade80'] as const;

export interface LaneDef {
  readonly lane: Lane;
  readonly key: string;
  readonly color: string;
}

// Label huruf dan warna tiap lajur: dipakai tombol lajur, kanvas, dan teks bantuan.
export const LANES: readonly LaneDef[] = [
  { lane: 0, key: 'D', color: '#fb923c' },
  { lane: 1, key: 'F', color: '#818cf8' },
  { lane: 2, key: 'J', color: '#38bdf8' },
  { lane: 3, key: 'K', color: '#4ade80' },
];
export const KEY_TO_LANE: Readonly<Record<string, Lane>> = { l1: 0, l2: 1, l3: 2, l4: 3 };
export const KEY_MAP: Readonly<Record<string, string>> = {
  KeyD: 'l1',
  KeyF: 'l2',
  KeyJ: 'l3',
  KeyK: 'l4',
  Escape: 'pause',
  KeyP: 'pause',
  KeyR: 'restart',
  Enter: 'start',
};

export const PERFECT_MS = 35;
export const GOOD_MS = 80;
export const HITSTOP_MS = 30;
// Nada mulai turun lebih lama dari jendela ketuk, sehingga nada pertama pun terlihat turun.
export const APPROACH_MS = 2200;
export const COUNTDOWN_MS = 3000;
export const WIN_ACCURACY = 0.8;
export const LOSE_ACCURACY = 0.4;
export const GOOD_WEIGHT = 0.6;

export const SONG_IDS = ['fajar', 'kota', 'pesta'] as const;
export type SongId = (typeof SONG_IDS)[number];

export type Phase = 'idle' | 'countdown' | 'playing' | 'paused' | 'done';
export type Grade = 'lulus' | 'cukup' | 'gagal';
export const GRADE_LABEL: Readonly<Record<Grade, string>> = { lulus: 'Lulus', cukup: 'Cukup', gagal: 'Gagal' };
export type Judgement = 'perfect' | 'good' | 'miss';
export type EventKind = 'kick' | 'snare' | 'hat' | 'bass' | 'lead';

export interface MusicEvent {
  timeMs: number;
  kind: EventKind;
  freq: number;
  durMs: number;
  gain: number;
}

export interface ChartNote {
  timeMs: number;
  lane: Lane;
}

export interface Song {
  id: SongId;
  title: string;
  mood: string;
  rank: string;
  level: 1 | 2 | 3;
  bpm: number;
  bars: number;
  barMs: number;
  durationMs: number;
  notes: readonly ChartNote[];
  track: readonly MusicEvent[];
}

export const HELP_LINE = 'Empat lajur, satu garis. Ketuk lajur saat nada putih menyentuh garis di bawah. Jendela sempurna plus minus 35 milidetik, bagus plus minus 80 milidetik.';

export const HELP_TIPS: readonly string[] = [
  'D, F, J, K untuk lajur satu sampai empat. Bisa juga ketuk atau klik lajurnya.',
  'Esc atau P untuk jeda, R untuk mengulang lagu.',
  'Kombo menaikkan pengali skor sampai dua kali lipat. Meleset mereset kombo.',
  'Lagu lulus di akurasi 80 persen. Tanpa suara pun nada tetap terlihat, jadi tetap bisa dimainkan.',
  'Pindah tab otomatis menjeda lagu. Kembali berarti hitung mundur tiga detik.',
];

// state 0 = belum dinilai, 1 = kena, 2 = terlewat
export interface LiveNote {
  timeMs: number;
  lane: Lane;
  state: 0 | 1 | 2;
}

export interface HitCounts {
  perfect: number;
  good: number;
  miss: number;
}

export interface Runtime {
  notes: LiveNote[];
  totalNotes: number;
  durationMs: number;
  startAt: number;
  fromMs: number;
  pausedAtMs: number;
  score: number;
  combo: number;
  maxCombo: number;
  counts: HitCounts;
  missCursor: number;
  hitStopMs: number;
}

export interface Hud {
  score: number;
  combo: number;
  acc: number;
  progress: number;
}

export const EMPTY_HUD: Hud = { score: 0, combo: 0, acc: 0, progress: 0 };

export interface ResultSummary {
  songId: SongId;
  score: number;
  accuracy: number;
  maxCombo: number;
  counts: HitCounts;
  totalNotes: number;
}

export interface BestRecord {
  score: number;
  accuracy: number;
  maxCombo: number;
}

export type BestMap = Partial<Record<SongId, BestRecord>>;
