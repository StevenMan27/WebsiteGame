// Denyut: mesin waktu, penilaian ketukan, skor, dan simpan skor terbaik.
import { clampFinite, clampInt, isRecord, packSave, unpackSave } from '../../engine/save';
import { readStorageRaw, writeStorageRaw } from '../../engine/storage';
import {
  APPROACH_MS,
  COUNTDOWN_MS,
  GOOD_MS,
  GOOD_WEIGHT,
  HITSTOP_MS,
  LOSE_ACCURACY,
  PERFECT_MS,
  WIN_ACCURACY,
} from './types';
import type { BestMap, BestRecord, Grade, HitCounts, Judgement, Lane, ResultSummary, Runtime, Song, SongId } from './types';

export interface HitResult {
  judgement: Judgement;
  lane: Lane;
  noteTime: number;
  offsetMs: number;
  combo: number;
  score: number;
}

export function createRuntime(song: Song): Runtime {
  return {
    notes: song.notes.map((note) => ({ timeMs: note.timeMs, lane: note.lane, state: 0 })),
    totalNotes: song.notes.length,
    durationMs: song.durationMs,
    startAt: 0,
    fromMs: 0,
    pausedAtMs: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    counts: { perfect: 0, good: 0, miss: 0 },
    missCursor: 0,
    hitStopMs: 0,
  };
}

// Waktu lagu yang terlihat: berhenti sejenak saat perfect agar ketukan terasa empuk.
export function songTime(runtime: Runtime, nowMs: number): number {
  return runtime.fromMs + nowMs - runtime.startAt - runtime.hitStopMs;
}

// Nota muncul di atas layar selama APPROACH_MS sebelum mencapai garis.
export function appearMs(noteTimeMs: number): number {
  return noteTimeMs - APPROACH_MS;
}

export function startRun(runtime: Runtime, nowMs: number, leadMs: number): void {
  runtime.startAt = nowMs + leadMs;
  runtime.fromMs = 0;
  runtime.pausedAtMs = 0;
  runtime.hitStopMs = 0;
}

export function pauseRun(runtime: Runtime, nowMs: number): void {
  runtime.pausedAtMs = Math.max(runtime.fromMs, songTime(runtime, nowMs));
}

// Lanjut setelah jeda: hitung mundur tiga detik, lalu lagu menerus dari posisi beku.
export function resumeRun(runtime: Runtime, nowMs: number): void {
  runtime.startAt = nowMs + COUNTDOWN_MS;
  runtime.fromMs = runtime.pausedAtMs;
  runtime.hitStopMs = 0;
}

export function resolvedCount(runtime: Runtime): number {
  const { perfect, good, miss } = runtime.counts;
  return perfect + good + miss;
}

export function accuracyOf(counts: HitCounts, total: number): number {
  if (total <= 0) return 0;
  return Math.min(1, (counts.perfect + counts.good * GOOD_WEIGHT) / total);
}

export function gradeOf(accuracy: number): Grade {
  if (accuracy >= WIN_ACCURACY) return 'lulus';
  if (accuracy >= LOSE_ACCURACY) return 'cukup';
  return 'gagal';
}

// Semua nota yang sudah lewat jendela good tanpa diketuk dihitung meleset.
export function advanceMisses(runtime: Runtime, nowMs: number): HitResult[] {
  const misses: HitResult[] = [];
  const time = songTime(runtime, nowMs);
  let cursor = runtime.missCursor;
  while (cursor < runtime.notes.length) {
    const note = runtime.notes[cursor];
    if (!note) break;
    if (note.timeMs > time - GOOD_MS) break;
    if (note.state === 0) {
      note.state = 2;
      runtime.counts.miss += 1;
      runtime.combo = 0;
      misses.push({ judgement: 'miss', lane: note.lane, noteTime: note.timeMs, offsetMs: 0, combo: 0, score: runtime.score });
    }
    cursor += 1;
  }
  runtime.missCursor = cursor;
  return misses;
}

// Pengali kombo naik 1% per ketukan hingga dua kali lipat di kombo 100.
function pointsFor(judgement: 'perfect' | 'good', comboAfter: number): number {
  const base = judgement === 'perfect' ? 1000 : 600;
  const multiplier = 1 + Math.min(comboAfter, 100) / 100;
  return Math.round(base * multiplier);
}

// Ketukan pemain: cari nota terdekat di lajur itu di dalam jendela +-80 ms.
export function hitLane(runtime: Runtime, lane: Lane, nowMs: number): HitResult | null {
  const time = songTime(runtime, nowMs);
  let target = -1;
  let bestAbs = Number.POSITIVE_INFINITY;
  for (let i = runtime.missCursor; i < runtime.notes.length; i += 1) {
    const note = runtime.notes[i];
    if (!note) break;
    const delta = time - note.timeMs;
    if (delta < -GOOD_MS) break;
    if (note.state !== 0 || note.lane !== lane) continue;
    const abs = Math.abs(delta);
    if (abs <= GOOD_MS && abs < bestAbs) {
      bestAbs = abs;
      target = i;
    }
  }
  if (target < 0) return null;
  const note = runtime.notes[target];
  if (!note) return null;
  const offsetMs = time - note.timeMs;
  const judgement: 'perfect' | 'good' = bestAbs <= PERFECT_MS ? 'perfect' : 'good';
  note.state = 1;
  runtime.combo += 1;
  runtime.maxCombo = Math.max(runtime.maxCombo, runtime.combo);
  runtime.counts[judgement] += 1;
  const points = pointsFor(judgement, runtime.combo);
  runtime.score += points;
  // Hit-stop 30 ms per perfect agar ketukan terasa empuk, tanpa membuat waktu mundur.
  if (judgement === 'perfect') {
    const elapsedNow = Math.max(0, nowMs - runtime.startAt);
    runtime.hitStopMs = Math.min(runtime.hitStopMs + HITSTOP_MS, Math.max(0, elapsedNow - 1));
  }
  return { judgement, lane, noteTime: note.timeMs, offsetMs, combo: runtime.combo, score: runtime.score };
}

export function isFinished(runtime: Runtime): boolean {
  return resolvedCount(runtime) >= runtime.totalNotes;
}

export function summarize(runtime: Runtime, songId: SongId): ResultSummary {
  return {
    songId,
    score: Math.round(runtime.score),
    accuracy: accuracyOf(runtime.counts, runtime.totalNotes),
    maxCombo: runtime.maxCombo,
    counts: { ...runtime.counts },
    totalNotes: runtime.totalNotes,
  };
}

export function betterRecord(previous: BestRecord | undefined, summary: ResultSummary): BestRecord {
  const accuracy = Math.round(summary.accuracy * 10_000) / 10_000;
  if (!previous) return { score: summary.score, accuracy, maxCombo: summary.maxCombo };
  return {
    score: Math.max(previous.score, summary.score),
    accuracy: Math.max(previous.accuracy, accuracy),
    maxCombo: Math.max(previous.maxCombo, summary.maxCombo),
  };
}

export function isNewBest(previous: BestRecord | undefined, summary: ResultSummary): boolean {
  if (!previous) return summary.score > 0;
  return summary.score > previous.score;
}

/* ---------- Simpan skor terbaik per lagu ---------- */

const SAVE_KEY = 'game.rhythm-pulse-tapper.v1';
const SAVE_VERSION = 1;
const SONG_KEYS = ['fajar', 'kota', 'pesta'] as const;

function readRecord(value: unknown): BestRecord | null {
  if (!isRecord(value)) return null;
  return {
    score: clampInt(value.score, 0, 10_000_000, 0),
    accuracy: clampFinite(value.accuracy, 0, 1, 0),
    maxCombo: clampInt(value.maxCombo, 0, 100_000, 0),
  };
}

export function loadBest(): BestMap {
  const data = unpackSave<Record<string, unknown>>(readStorageRaw(SAVE_KEY), SAVE_VERSION, isRecord);
  const out: BestMap = {};
  if (!data) return out;
  for (const id of SONG_KEYS) {
    const record = readRecord(data[id]);
    if (record) out[id] = record;
  }
  return out;
}

export function saveBest(map: BestMap): void {
  writeStorageRaw(SAVE_KEY, packSave(map, SAVE_VERSION));
}
