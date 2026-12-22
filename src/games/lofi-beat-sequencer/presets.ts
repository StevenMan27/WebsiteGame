export type InstrumentId = 'kick' | 'snare' | 'hihat' | 'clap' | 'bass' | 'chord';

export interface InstrumentDef {
  id: InstrumentId;
  label: string;
  color: string;
}

export const STEPS = 16;

export const INSTRUMENTS: readonly InstrumentDef[] = [
  { id: 'kick', label: 'Kick', color: '#2563EB' },
  { id: 'snare', label: 'Snare', color: '#FACC15' },
  { id: 'hihat', label: 'Hi-Hat', color: '#4ADE80' },
  { id: 'clap', label: 'Clap', color: '#F97316' },
  { id: 'bass', label: 'Bass', color: '#38BDF8' },
  { id: 'chord', label: 'Chord', color: '#A855F7' },
];

export type BeatGrid = Record<InstrumentId, boolean[]>;

export interface BeatPreset {
  id: string;
  label: string;
  bpm: number;
  swing: number;
  grid: BeatGrid;
}

const row = (bits: string): boolean[] => Array.from(bits).map((ch) => ch === '1');

export function emptyGrid(): BeatGrid {
  return {
    kick: new Array<boolean>(STEPS).fill(false),
    snare: new Array<boolean>(STEPS).fill(false),
    hihat: new Array<boolean>(STEPS).fill(false),
    clap: new Array<boolean>(STEPS).fill(false),
    bass: new Array<boolean>(STEPS).fill(false),
    chord: new Array<boolean>(STEPS).fill(false),
  };
}

export const BEAT_PRESETS: readonly BeatPreset[] = [
  {
    id: 'lofi',
    label: 'Lo-Fi Chill',
    bpm: 82,
    swing: 18,
    grid: {
      kick:  row('1000000100100000'),
      snare: row('0000100000001000'),
      hihat: row('1010101010101011'),
      clap:  row('0000000000001000'),
      bass:  row('1000001000100000'),
      chord: row('1000000010000000'),
    },
  },
  {
    id: 'boombap',
    label: 'Boom Bap',
    bpm: 94,
    swing: 12,
    grid: {
      kick:  row('1000000010100000'),
      snare: row('0000100000001000'),
      hihat: row('1010101010101010'),
      clap:  row('0000100000001001'),
      bass:  row('1001000010000010'),
      chord: row('1000000000000000'),
    },
  },
  {
    id: 'synthwave',
    label: 'Synthwave',
    bpm: 112,
    swing: 0,
    grid: {
      kick:  row('1000100010001000'),
      snare: row('0000100000001000'),
      hihat: row('0010001000100010'),
      clap:  row('0000100000001010'),
      bass:  row('1110111011101110'),
      chord: row('1000000010000000'),
    },
  },
  {
    id: 'house',
    label: 'Minimal House',
    bpm: 124,
    swing: 8,
    grid: {
      kick:  row('1000100010001000'),
      snare: row('0000000000000000'),
      hihat: row('0010001000100011'),
      clap:  row('0000100000001000'),
      bass:  row('0010010000100100'),
      chord: row('1000001000001000'),
    },
  },
];
