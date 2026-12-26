// Denyut: tiga lagu synth. Nota dibuat dari pola 16 langkah, audio dari pola yang sama.
import { hashString, seededRandom } from '../../engine/random';
import type { ChartNote, Lane, MusicEvent, Song, SongId } from './types';

interface SongSpec {
  id: SongId;
  title: string;
  mood: string;
  rank: string;
  level: 1 | 2 | 3;
  bpm: number;
  bars: number;
  rush: boolean;
  fillChance: number;
  minGapMs: number;
  kick: readonly string[];
  snare: readonly string[];
  hat: readonly string[];
  bass: readonly number[];
  lead: readonly number[];
}

const SPECS: readonly SongSpec[] = [
  {
    id: 'fajar',
    title: 'Fajar',
    mood: 'Hangat dan perlahan, seperti hari yang baru terbuka.',
    rank: 'Mudah',
    level: 1,
    bpm: 96,
    bars: 24,
    rush: false,
    fillChance: 0.3,
    minGapMs: 300,
    kick: ['x', '.', '.', '.', 'x', '.', '.', '.', 'x', '.', '.', '.', 'x', '.', '.', '.'],
    snare: ['.', '.', '.', '.', 'x', '.', '.', '.', '.', '.', '.', '.', 'x', '.', '.', '.'],
    hat: ['x', '.', 'x', '.', 'x', '.', 'x', '.', 'x', '.', 'x', '.', 'x', '.', 'x', '.'],
    bass: [110, 0, 0, 0, 0, 0, 0, 0, 87.31, 0, 0, 0, 0, 0, 0, 0],
    lead: [440, 0, 0, 0, 493.88, 0, 0, 0, 587.33, 0, 0, 0, 659.25, 0, 0, 0],
  },
  {
    id: 'kota',
    title: 'Kota',
    mood: 'Malam di jalanan basah, lampu lalu lintas dan ketukan stabil.',
    rank: 'Sedang',
    level: 2,
    bpm: 116,
    bars: 30,
    rush: false,
    fillChance: 0.42,
    minGapMs: 240,
    kick: ['x', '.', '.', '.', 'x', '.', '.', '.', 'x', '.', 'x', '.', '.', '.', 'x', '.'],
    snare: ['.', '.', '.', '.', 'x', '.', '.', '.', '.', '.', '.', '.', 'x', '.', '.', '.'],
    hat: ['x', '.', 'x', '.', 'x', '.', 'x', '.', 'x', '.', 'x', '.', 'x', '.', 'x', '.'],
    bass: [98, 0, 0, 0, 0, 0, 0, 0, 110, 0, 0, 0, 0, 0, 0, 0],
    lead: [0, 0, 392, 0, 0, 0, 440, 0, 0, 0, 392, 0, 0, 0, 466.16, 0],
  },
  {
    id: 'pesta',
    title: 'Pesta',
    mood: 'Tempo tinggi, sorak, dan tangan yang tidak mau diam.',
    rank: 'Sulit',
    level: 3,
    bpm: 140,
    bars: 36,
    rush: true,
    fillChance: 0.5,
    minGapMs: 205,
    kick: ['x', '.', '.', '.', 'x', '.', 'x', '.', '.', '.', 'x', '.', 'x', '.', '.', '.'],
    snare: ['.', '.', '.', '.', 'x', '.', '.', '.', '.', '.', 'x', '.', '.', '.', 'x', '.'],
    hat: ['x', '.', 'x', '.', 'x', '.', 'x', '.', 'x', '.', 'x', '.', 'x', '.', 'x', '.'],
    bass: [82.41, 0, 0, 0, 82.41, 0, 0, 0, 98, 0, 0, 0, 98, 0, 0, 0],
    lead: [329.63, 0, 392, 0, 440, 0, 0, 0, 493.88, 0, 440, 0, 392, 0, 0, 0],
  },
];

const FIRST_SPEC = SPECS[0];
// Nada melodi bergiliran antar lajur agar tiap lajur kebagian dan terasa seperti lagu.
const LEAD_SEQ: readonly Lane[] = [1, 2, 3, 2, 1, 0, 2, 3];
// Jeda diam sebelum lagu mulai, cukup untuk nada pertama turun dari atas layar.
const LEAD_IN_MS = 1800;

interface Candidate {
  timeMs: number;
  lane: Lane;
  lead: boolean;
}

function hasAnySound(spec: SongSpec, step: number): boolean {
  return spec.kick[step] === 'x' || spec.snare[step] === 'x' || spec.hat[step] === 'x' || (spec.bass[step] ?? 0) > 0 || (spec.lead[step] ?? 0) > 0;
}

function fillOptions(spec: SongSpec, step: number): readonly Lane[] {
  if (spec.snare[step] === 'x') return [0, 3];
  if (spec.kick[step] === 'x') return [1, 2];
  return [0, 1, 2, 3];
}

// Pilih lajur yang paling jarang dipakai agar sebaran tetap seimbang.
function pickLane(usage: readonly number[], options: readonly Lane[], rng: () => number): Lane {
  let best: Lane = options[0] ?? 0;
  let bestUse = Number.POSITIVE_INFINITY;
  for (const lane of options) {
    const use = usage[lane] ?? 0;
    if (use < bestUse) {
      bestUse = use;
      best = lane;
    } else if (use === bestUse && rng() < 0.5) {
      best = lane;
    }
  }
  return best;
}

function candidatesFor(spec: SongSpec): Candidate[] {
  const barMs = (60_000 / spec.bpm) * 4;
  const stepMs = barMs / 16;
  const usage: number[] = [0, 0, 0, 0];
  const out: Candidate[] = [];
  let leadIndex = 0;
  for (let bar = 0; bar < spec.bars; bar += 1) {
    for (let step = 0; step < 16; step += 1) {
      const timeMs = bar * barMs + step * stepMs;
      if ((spec.lead[step] ?? 0) > 0) {
        const lane = LEAD_SEQ[leadIndex % LEAD_SEQ.length] ?? 1;
        leadIndex += 1;
        usage[lane] = (usage[lane] ?? 0) + 1;
        out.push({ timeMs, lane, lead: true });
        continue;
      }
      if (!hasAnySound(spec, step)) continue;
      const rng = seededRandom(hashString(`denyut-${spec.id}-${bar}-${step}`));
      if (rng() >= spec.fillChance) continue;
      const lane = pickLane(usage, fillOptions(spec, step), rng);
      usage[lane] = (usage[lane] ?? 0) + 1;
      out.push({ timeMs, lane, lead: false });
    }
  }
  return out;
}

// Saring kandidat agar tidak ada dua ketukan yang terlalu berdekatan untuk dimainkan.
function keepPlayable(cands: readonly Candidate[], minGapMs: number): Candidate[] {
  const out: Candidate[] = [];
  for (const cand of cands) {
    if (cand.lead) {
      while (out.length > 0) {
        const prev = out[out.length - 1];
        if (!prev || prev.lead || cand.timeMs - prev.timeMs >= minGapMs) break;
        out.pop();
      }
      const prev = out[out.length - 1];
      if (prev && cand.timeMs - prev.timeMs < minGapMs) continue;
      out.push(cand);
    } else {
      const prev = out[out.length - 1];
      if (!prev || cand.timeMs - prev.timeMs >= minGapMs) out.push(cand);
    }
  }
  return out;
}

function chartFor(spec: SongSpec): ChartNote[] {
  return keepPlayable(candidatesFor(spec), spec.minGapMs)
    .map((cand) => ({ timeMs: Math.round(cand.timeMs), lane: cand.lane }))
    .sort((a, b) => a.timeMs - b.timeMs || a.lane - b.lane);
}

function trackFor(spec: SongSpec): MusicEvent[] {
  const barMs = (60_000 / spec.bpm) * 4;
  const stepMs = barMs / 16;
  const track: MusicEvent[] = [];
  for (let bar = 0; bar < spec.bars; bar += 1) {
    for (let step = 0; step < 16; step += 1) {
      const timeMs = bar * barMs + step * stepMs;
      if (spec.kick[step] === 'x') track.push({ timeMs, kind: 'kick', freq: 54, durMs: 120, gain: 0.16 });
      if (spec.snare[step] === 'x') track.push({ timeMs, kind: 'snare', freq: 1900, durMs: 70, gain: 0.1 });
      if (spec.hat[step] === 'x') track.push({ timeMs, kind: 'hat', freq: 7200, durMs: 24, gain: 0.05 });
      const bass = spec.bass[step] ?? 0;
      if (bass > 0) track.push({ timeMs, kind: 'bass', freq: bass, durMs: stepMs * 0.9, gain: 0.07 });
      const lead = spec.lead[step] ?? 0;
      if (lead > 0) track.push({ timeMs, kind: 'lead', freq: lead, durMs: stepMs * 1.2, gain: 0.09 });
    }
  }
  return track;
}

function buildSong(spec: SongSpec): Song {
  const barMs = (60_000 / spec.bpm) * 4;
  const notes = chartFor(spec).map((note) => ({ timeMs: note.timeMs + LEAD_IN_MS, lane: note.lane }));
  const track = trackFor(spec).map((event) => ({ ...event, timeMs: event.timeMs + LEAD_IN_MS }));
  return {
    id: spec.id,
    title: spec.title,
    mood: spec.mood,
    rank: spec.rank,
    level: spec.level,
    bpm: spec.bpm,
    bars: spec.bars,
    barMs,
    durationMs: Math.ceil(spec.bars * barMs + LEAD_IN_MS + 500),
    notes,
    track,
  };
}

export const SONGS: readonly Song[] = SPECS.map(buildSong);

const FALLBACK_SONG: Song = FIRST_SPEC ? buildSong(FIRST_SPEC) : {
  id: 'fajar',
  title: 'Fajar',
  mood: 'Hangat dan perlahan.',
  rank: 'Mudah',
  level: 1,
  bpm: 96,
  bars: 8,
  barMs: 2500,
  durationMs: 22_000,
  notes: [],
  track: [],
};

export function getSong(id: SongId): Song {
  return SONGS.find((song) => song.id === id) ?? FALLBACK_SONG;
}
