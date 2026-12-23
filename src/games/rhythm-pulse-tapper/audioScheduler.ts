import type { RhythmTrack } from './tracks';

const SCHEDULE_AHEAD_SEC = 0.12;
const TIMER_INTERVAL_MS = 25;
const MASTER_LEVEL = 0.28;
const MUTE_RAMP_SEC = 0.015;
const ATTACK_TC = 0.004;
const RELEASE_TC = 0.05;
const SILENCE = 0.0001;

/**
 * Lookahead Web Audio Scheduler dengan jam utama AudioContext.currentTime
 * sehingga timing ketukan bebas drift / jitter.
 */
export class RhythmAudioScheduler {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private startTime = 0;
  private nextBeat = 0;
  private timerId: number | null = null;
  private track: RhythmTrack | null = null;
  private muted = false;
  private onBeatPulse: (() => void) | null = null;
  private pulseTimers = new Set<number>();
  private visibilityHandler: (() => void) | null = null;

  start(track: RhythmTrack, muted: boolean, onBeatPulse?: () => void): void {
    this.stop();
    this.track = track;
    this.muted = muted;
    this.onBeatPulse = onBeatPulse ?? null;
    const AudioCtor =
      typeof window === 'undefined' ? undefined : window.AudioContext;
    if (!AudioCtor) return;

    const ctx = new AudioCtor();
    this.ctx = ctx;
    const master = ctx.createGain();
    master.gain.setTargetAtTime(muted ? SILENCE : MASTER_LEVEL, ctx.currentTime, MUTE_RAMP_SEC);
    master.connect(ctx.destination);
    this.master = master;
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
    this.startTime = ctx.currentTime + 0.08;
    this.nextBeat = 0;

    if (typeof document !== 'undefined') {
      const onVisibility = (): void => {
        const active = this.ctx;
        if (!active) return;
        if (document.hidden) {
          void active.suspend().catch(() => {});
        } else {
          void active.resume().catch(() => {});
        }
      };
      this.visibilityHandler = onVisibility;
      document.addEventListener('visibilitychange', onVisibility);
      if (document.hidden) void ctx.suspend().catch(() => {});
    }

    this.timerId = window.setInterval(() => this.schedule(), TIMER_INTERVAL_MS);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(muted ? SILENCE : MASTER_LEVEL, this.ctx.currentTime, MUTE_RAMP_SEC);
    }
  }

  getSongTime(): number {
    if (!this.ctx) return 0;
    return this.ctx.currentTime - this.startTime;
  }

  private schedule(): void {
    const ctx = this.ctx;
    const track = this.track;
    if (!ctx || !track || ctx.state !== 'running') return;
    const beatDur = 60 / track.bpm;
    while (this.startTime + this.nextBeat * beatDur < ctx.currentTime + SCHEDULE_AHEAD_SEC) {
      const when = this.startTime + this.nextBeat * beatDur;
      if (this.nextBeat * beatDur <= track.durationSec + 1) {
        this.scheduleDrum(ctx, when, this.nextBeat, track.baseFreq);
      }
      this.nextBeat += 1;
    }
  }

  private routeGain(ctx: AudioContext, peak: number, when: number, holdSec: number): GainNode {
    const gain = ctx.createGain();
    gain.gain.setTargetAtTime(peak, when, ATTACK_TC);
    gain.gain.setTargetAtTime(SILENCE, when + holdSec, RELEASE_TC);
    gain.connect(this.master ?? ctx.destination);
    return gain;
  }

  private scheduleDrum(ctx: AudioContext, when: number, beatIdx: number, baseFreq: number): void {
    if (this.muted) return;
    // Kick on every beat
    const kick = ctx.createOscillator();
    const kGain = this.routeGain(ctx, 0.6, when, 0.02);
    kick.type = 'sine';
    kick.frequency.setTargetAtTime(140, when, 0.004);
    kick.frequency.setTargetAtTime(42, when + 0.02, 0.04);
    kick.connect(kGain);
    kick.start(when);
    kick.stop(when + 0.36);

    // Light melodic pulse on alternating beats
    const chord = [1, 1.25, 1.5, 1.125];
    const osc = ctx.createOscillator();
    const oGain = this.routeGain(ctx, 0.16, when, 0.02);
    osc.type = 'triangle';
    osc.frequency.setTargetAtTime(baseFreq * (chord[beatIdx % chord.length] ?? 1), when, 0.004);
    osc.connect(oGain);
    osc.start(when);
    osc.stop(when + 0.4);

    if (beatIdx % 2 === 1) {
      const hat = ctx.createOscillator();
      const hGain = this.routeGain(ctx, 0.08, when, 0.005);
      hat.type = 'square';
      hat.frequency.setTargetAtTime(2400, when, 0.004);
      hat.connect(hGain);
      hat.start(when);
      hat.stop(when + 0.12);
    }

    if (this.onBeatPulse && when >= ctx.currentTime) {
      const delayMs = Math.max(0, (when - ctx.currentTime) * 1000);
      const timerId = window.setTimeout(() => {
        this.pulseTimers.delete(timerId);
        if (this.ctx === ctx) this.onBeatPulse?.();
      }, delayMs);
      this.pulseTimers.add(timerId);
    }
  }

  playHit(kind: 'perfect' | 'good'): void {
    const ctx = this.ctx;
    if (!ctx || this.muted || !this.master) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = this.routeGain(ctx, 0.26, now, 0.01);
    osc.type = 'sine';
    osc.frequency.setTargetAtTime(kind === 'perfect' ? 880 : 620, now, 0.004);
    osc.connect(g);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  stop(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    for (const timerId of this.pulseTimers) {
      window.clearTimeout(timerId);
    }
    this.pulseTimers.clear();
    this.onBeatPulse = null;
    if (this.visibilityHandler && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.visibilityHandler);
      this.visibilityHandler = null;
    }
    const ctx = this.ctx;
    const master = this.master;
    this.master = null;
    if (master) {
      try {
        master.disconnect();
      } catch {
        // Already disconnected.
      }
    }
    if (ctx) {
      void ctx.suspend().catch(() => {});
      void ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.track = null;
  }
}
