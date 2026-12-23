export type WaveShape = 'sine' | 'square' | 'sawtooth' | 'triangle';

export interface PianoKeyDef {
  note: string;
  keyChar: string;
  semitone: number; // relative to C4
  isBlack: boolean;
}

export const PIANO_KEYS: readonly PianoKeyDef[] = [
  { note: 'C', keyChar: 'a', semitone: 0, isBlack: false },
  { note: 'C#', keyChar: 'w', semitone: 1, isBlack: true },
  { note: 'D', keyChar: 's', semitone: 2, isBlack: false },
  { note: 'D#', keyChar: 'e', semitone: 3, isBlack: true },
  { note: 'E', keyChar: 'd', semitone: 4, isBlack: false },
  { note: 'F', keyChar: 'f', semitone: 5, isBlack: false },
  { note: 'F#', keyChar: 't', semitone: 6, isBlack: true },
  { note: 'G', keyChar: 'g', semitone: 7, isBlack: false },
  { note: 'G#', keyChar: 'y', semitone: 8, isBlack: true },
  { note: 'A', keyChar: 'h', semitone: 9, isBlack: false },
  { note: 'A#', keyChar: 'u', semitone: 10, isBlack: true },
  { note: 'B', keyChar: 'j', semitone: 11, isBlack: false },
  { note: 'C+', keyChar: 'k', semitone: 12, isBlack: false },
];

interface ActiveVoice {
  osc: OscillatorNode;
  gain: GainNode;
}

export interface SynthParams {
  wave: WaveShape;
  octave: number;
  detune: number;
  cutoffHz: number;
}

export class SynthLabEngine {
  private ctx: AudioContext | null = null;
  private filter: BiquadFilterNode | null = null;
  private master: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private voices = new Map<string, ActiveVoice>();
  private params: SynthParams = { wave: 'sine', octave: 4, detune: 0, cutoffHz: 3200 };
  private disposed = false;
  private hidden = false;
  private releaseTimers = new Set<number>();

  private ensureInit(): void {
    if (this.ctx || this.disposed || typeof window === 'undefined') return;
    const AudioCtor = window.AudioContext;
    if (!AudioCtor) return;
    const ctx = new AudioCtor();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = this.params.cutoffHz;
    const master = ctx.createGain();
    master.gain.value = 0.35;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    filter.connect(master);
    master.connect(analyser);
    analyser.connect(ctx.destination);
    this.ctx = ctx;
    this.filter = filter;
    this.master = master;
    this.analyser = analyser;
  }

  setParams(next: Partial<SynthParams>): void {
    this.params = { ...this.params, ...next };
    if (this.filter && this.ctx) {
      this.filter.frequency.setTargetAtTime(this.params.cutoffHz, this.ctx.currentTime, 0.02);
    }
    this.voices.forEach((v) => {
      v.osc.type = this.params.wave;
      v.osc.detune.value = Math.max(-50, Math.min(50, this.params.detune));
    });
  }

  noteOn(noteId: string, semitoneFromC: number): boolean {
    if (this.voices.has(noteId) || this.hidden) return false;
    this.ensureInit();
    const ctx = this.ctx;
    const filter = this.filter;
    if (!ctx || !filter) return false;
    if (ctx.state === 'suspended') void ctx.resume();

    // Cap pitch offset at +12 semitones (one octave) above the selected octave root.
    const safeSemitone = Math.max(0, Math.min(12, semitoneFromC));
    const safeOctave = Math.max(2, Math.min(6, this.params.octave));
    const midi = (safeOctave + 1) * 12 + safeSemitone;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = this.params.wave;
    osc.frequency.value = freq;
    osc.detune.value = Math.max(-50, Math.min(50, this.params.detune));
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.setTargetAtTime(0.45, ctx.currentTime, 0.008);
    osc.connect(gain);
    gain.connect(filter);
    osc.start();
    this.voices.set(noteId, { osc, gain });
    return true;
  }

  noteOff(noteId: string): void {
    const voice = this.voices.get(noteId);
    if (!voice || !this.ctx) return;
    this.voices.delete(noteId);
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = voice.osc;
    const gain = voice.gain;
    try {
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
      gain.gain.setTargetAtTime(0.0001, now, 0.012);
      osc.stop(now + 0.08);
      const timer = window.setTimeout(() => {
        this.releaseTimers.delete(timer);
        try {
          osc.disconnect();
          gain.disconnect();
        } catch { /* noop */ }
      }, 120);
      this.releaseTimers.add(timer);
    } catch { /* noop */ }
  }

  /** Stops every sounding voice immediately (used on tab hide and unmount). */
  releaseAll(): void {
    this.voices.forEach((v) => {
      try {
        v.osc.stop();
        v.osc.disconnect();
        v.gain.disconnect();
      } catch { /* noop */ }
    });
    this.voices.clear();
  }

  /** Suspends audio while the document is hidden and resumes when visible again. */
  setHidden(hidden: boolean): void {
    this.hidden = hidden;
    if (hidden) {
      this.releaseAll();
      if (this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => {});
      }
      return;
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  dispose(): void {
    this.disposed = true;
    this.releaseTimers.forEach((timer) => window.clearTimeout(timer));
    this.releaseTimers.clear();
    this.releaseAll();
    try { this.filter?.disconnect(); } catch { /* noop */ }
    try { this.master?.disconnect(); } catch { /* noop */ }
    try { this.analyser?.disconnect(); } catch { /* noop */ }
    if (this.ctx) {
      const ctx = this.ctx;
      this.ctx = null;
      if (ctx.state !== 'closed') {
        void ctx.close().catch(() => {});
      }
    }
    this.filter = null;
    this.master = null;
    this.analyser = null;
  }
}
