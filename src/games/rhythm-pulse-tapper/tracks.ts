export interface BeatNote {
  id: number;
  timeSec: number;
  lane: 0 | 1 | 2 | 3; // D, F, J, K
}

export interface RhythmTrack {
  id: string;
  label: string;
  bpm: number;
  durationSec: number;
  notes: BeatNote[];
  baseFreq: number;
}

export const LANE_KEYS: readonly string[] = ['D', 'F', 'J', 'K'];
export const LANE_COLORS: readonly string[] = ['#38BDF8', '#4ADE80', '#FACC15', '#F472B6'];
const LANES: readonly (0 | 1 | 2 | 3)[] = [0, 1, 2, 3];

function laneAt(index: number): 0 | 1 | 2 | 3 {
  const wrapped = ((index % 4) + 4) % 4;
  return LANES[wrapped] ?? 0;
}

function buildBeatmap(bpm: number, beats: number, seed: number): BeatNote[] {
  const beatDur = 60 / bpm;
  const notes: BeatNote[] = [];
  let id = 1;
  for (let i = 4; i < beats; i++) {
    const lane = laneAt(i * 3 + seed + (i % 4 === 0 ? 0 : 1));
    notes.push({ id: id++, timeSec: i * beatDur, lane });
    // Occasional syncopated half-beat note on faster tracks
    if (bpm >= 110 && i % 4 === 2 && i < beats - 2) {
      const offLane = laneAt(lane + 2);
      notes.push({ id: id++, timeSec: (i + 0.5) * beatDur, lane: offLane });
    }
  }
  return notes;
}

export const RHYTHM_TRACKS: readonly RhythmTrack[] = [
  { id: 'chill', label: '90 BPM Chill', bpm: 90, durationSec: 26, notes: buildBeatmap(90, 36, 1), baseFreq: 261.6 },
  { id: 'groove', label: '110 BPM Groove', bpm: 110, durationSec: 26, notes: buildBeatmap(110, 44, 2), baseFreq: 293.7 },
  { id: 'pulse', label: '130 BPM Pulse', bpm: 130, durationSec: 26, notes: buildBeatmap(130, 52, 3), baseFreq: 329.6 },
  { id: 'overdrive', label: '150 BPM Overdrive', bpm: 150, durationSec: 26, notes: buildBeatmap(150, 60, 4), baseFreq: 392.0 },
];

export function gradeForAccuracy(acc: number): 'S' | 'A' | 'B' | 'C' {
  if (acc >= 92) return 'S';
  if (acc >= 80) return 'A';
  if (acc >= 65) return 'B';
  return 'C';
}
