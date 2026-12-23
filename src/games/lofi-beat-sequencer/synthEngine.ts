import { clampFinite } from '../../engine/security';
import { STEPS } from './presets';
import type { BeatGrid, InstrumentId } from './presets';

const LOOKAHEAD_SEC = 0.1;
const TIMER_MS = 25;
const MASTER_GAIN = 0.7;
const BASS_NOTES = [65.41, 65.41, 73.42, 82.41, 55.0, 55.0, 61.74, 65.41];
const CHORDS = [
  [261.63, 311.13, 392.0, 466.16],
  [220.0, 261.63, 329.63, 392.0],
];

/**
 * Lookahead Web Audio Beat Scheduler bebas jitter dengan sintesis 6 instrumen murni.
 */
export class BeatSequencerEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private timerId: number | null = null;
  private stepTimers = new Set<number>();
  private nextNoteTime = 0;
  private currentStep = 0;
  private playing = false;
  private bpm = 82;
  private swing = 18;
  private grid: BeatGrid | null = null;
  private mutes: Record<InstrumentId, boolean> = {
    kick: false, snare: false, hihat: false, clap: false, bass: false, chord: false,
  };
  private volumes: Record<InstrumentId, number> = {
    kick: 0.9, snare: 0.7, hihat: 0.55, clap: 0.65, bass: 0.75, chord: 0.5,
  };
  private onStep: ((step: number) => void) | null = null;

  private ensureInit(): void {
    if (this.ctx || typeof window === 'undefined' || !window.AudioContext) return;
    const ctx = new window.AudioContext();
    const len = Math.floor(ctx.sampleRate * 0.4);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const master = ctx.createGain();
    master.gain.setValueAtTime(MASTER_GAIN, ctx.currentTime);
    master.connect(ctx.destination);
    this.ctx = ctx;
    this.master = master;
    this.noiseBuf = buf;
  }

  private clearStepTimers(): void {
    this.stepTimers.forEach((id) => window.clearTimeout(id));
    this.stepTimers.clear();
  }

  configure(opts: {
    bpm: number;
    swing: number;
    grid: BeatGrid;
    mutes: Record<InstrumentId, boolean>;
    volumes: Record<InstrumentId, number>;
  }): void {
    this.bpm = clampFinite(opts.bpm, 60, 180, 82);
    this.swing = clampFinite(opts.swing, 0, 35, 18);
    this.grid = opts.grid;
    this.mutes = opts.mutes;
    this.volumes = opts.volumes;
  }

  start(onStep: (step: number) => void): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    this.onStep = onStep;
    this.currentStep = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.playing = true;
    if (this.timerId !== null) window.clearInterval(this.timerId);
    this.timerId = window.setInterval(() => this.scheduler(), TIMER_MS);
  }

  stop(): void {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.clearStepTimers();
    this.onStep?.(-1);
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend().catch(() => {});
    }
  }

  private scheduleStepCallback(step: number, delayMs: number): void {
    const id = window.setTimeout(() => {
      this.stepTimers.delete(id);
      if (this.playing) this.onStep?.(step);
    }, delayMs);
    this.stepTimers.add(id);
  }

  private scheduler(): void {
    const ctx = this.ctx;
    if (!ctx || !this.playing || !this.grid) return;
    while (this.nextNoteTime < ctx.currentTime + LOOKAHEAD_SEC) {
      const step = this.currentStep;
      const swingOffset = step % 2 === 1 ? ((this.swing / 100) * (60 / this.bpm)) / 4 : 0;
      const when = this.nextNoteTime + swingOffset;
      this.triggerStep(ctx, step, when);
      const delayMs = Math.max(0, (when - ctx.currentTime) * 1000);
      this.scheduleStepCallback(step, delayMs);
      this.nextNoteTime += (60 / this.bpm) / 4;
      this.currentStep = (this.currentStep + 1) % STEPS;
    }
  }

  private out(ctx: AudioContext): AudioNode {
    return this.master ?? ctx.destination;
  }

  private triggerStep(ctx: AudioContext, step: number, when: number): void {
    const grid = this.grid;
    if (!grid) return;
    if (grid.kick[step] && !this.mutes.kick) this.playKick(ctx, when, this.volumes.kick);
    if (grid.snare[step] && !this.mutes.snare) this.playSnare(ctx, when, this.volumes.snare);
    if (grid.hihat[step] && !this.mutes.hihat) this.playHiHat(ctx, when, this.volumes.hihat);
    if (grid.clap[step] && !this.mutes.clap) this.playClap(ctx, when, this.volumes.clap);
    if (grid.bass[step] && !this.mutes.bass) this.playBass(ctx, when, step, this.volumes.bass);
    if (grid.chord[step] && !this.mutes.chord) this.playChord(ctx, when, step, this.volumes.chord);
  }

  private playKick(ctx: AudioContext, t: number, vol: number): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.45 * vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(g); g.connect(this.out(ctx));
    osc.start(t); osc.stop(t + 0.2);
  }

  private playSnare(ctx: AudioContext, t: number, vol: number): void {
    if (this.noiseBuf) {
      const src = ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.25 * vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      src.connect(f); f.connect(g); g.connect(this.out(ctx));
      src.start(t); src.stop(t + 0.15);
    }
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle'; osc.frequency.setValueAtTime(190, t);
    og.gain.setValueAtTime(0.18 * vol, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(og); og.connect(this.out(ctx));
    osc.start(t); osc.stop(t + 0.09);
  }

  private playHiHat(ctx: AudioContext, t: number, vol: number): void {
    if (!this.noiseBuf) return;
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.12 * vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    src.connect(f); f.connect(g); g.connect(this.out(ctx));
    src.start(t); src.stop(t + 0.05);
  }

  private playClap(ctx: AudioContext, t: number, vol: number): void {
    if (!this.noiseBuf) return;
    [0, 0.012, 0.024].forEach((offset) => {
      const src = ctx.createBufferSource(); src.buffer = this.noiseBuf!;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1350;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.16 * vol, t + offset);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.09);
      src.connect(f); f.connect(g); g.connect(this.out(ctx));
      src.start(t + offset); src.stop(t + offset + 0.1);
    });
  }

  private playBass(ctx: AudioContext, t: number, step: number, vol: number): void {
    const osc = ctx.createOscillator();
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(BASS_NOTES[Math.floor(step / 2) % BASS_NOTES.length] ?? 65.4, t);
    g.gain.setValueAtTime(0.28 * vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(f); f.connect(g); g.connect(this.out(ctx));
    osc.start(t); osc.stop(t + 0.24);
  }

  private playChord(ctx: AudioContext, t: number, step: number, vol: number): void {
    const freqs = CHORDS[Math.floor(step / 8) % CHORDS.length] ?? CHORDS[0]!;
    freqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.07 * vol, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      osc.connect(f); f.connect(g); g.connect(this.out(ctx));
      osc.start(t); osc.stop(t + 0.68);
    });
  }

  dispose(): void {
    this.stop();
    this.clearStepTimers();
    if (this.master) {
      this.master.disconnect();
      this.master = null;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.noiseBuf = null;
  }
}
