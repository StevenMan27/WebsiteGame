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
      v.osc.detune.value = this.params.detune;
    });
  }

  noteOn(noteId: string, semitoneFromC: number): void {
    if (this.voices.has(noteId)) return;
    this.ensureInit();
    const ctx = this.ctx;
    const filter = this.filter;
    if (!ctx || !filter) return;
    if (ctx.state === 'suspended') void ctx.resume();

    const midi = (this.params.octave + 1) * 12 + semitoneFromC;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = this.params.wave;
    osc.frequency.value = freq;
    osc.detune.value = this.params.detune;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.45, ctx.currentTime + 0.015);
    osc.connect(gain);
    gain.connect(filter);
    osc.start();
    this.voices.set(noteId, { osc, gain });
  }

  noteOff(noteId: string): void {
    const voice = this.voices.get(noteId);
    if (!voice || !this.ctx) return;
    this.voices.delete(noteId);
    const now = this.ctx.currentTime;
    try {
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setValueAtTime(Math.max(0.0001, voice.gain.gain.value), now);
      voice.gain.gain.linearRampToValueAtTime(0.0001, now + 0.04);
      voice.osc.stop(now + 0.05);
      window.setTimeout(() => {
        try {
          voice.osc.disconnect();
          voice.gain.disconnect();
        } catch { /* noop */ }
      }, 80);
    } catch { /* noop */ }
  }

  getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  dispose(): void {
    this.disposed = true;
    this.voices.forEach((v) => {
      try {
        v.osc.stop();
        v.osc.disconnect();
        v.gain.disconnect();
      } catch { /* noop */ }
    });
    this.voices.clear();
    try { this.filter?.disconnect(); } catch { /* noop */ }
    try { this.master?.disconnect(); } catch { /* noop */ }
    try { this.analyser?.disconnect(); } catch { /* noop */ }
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.filter = null;
    this.master = null;
    this.analyser = null;
  }
}
