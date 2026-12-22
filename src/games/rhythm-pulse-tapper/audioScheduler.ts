import type { RhythmTrack } from './tracks';

const SCHEDULE_AHEAD_SEC = 0.12;
const TIMER_INTERVAL_MS = 25;

/**
 * Lookahead Web Audio Scheduler dengan jam utama AudioContext.currentTime
 * sehingga timing ketukan bebas drift / jitter.
 */
export class RhythmAudioScheduler {
  private ctx: AudioContext | null = null;
  private startTime = 0;
  private nextBeat = 0;
  private timerId: number | null = null;
  private track: RhythmTrack | null = null;
  private muted = false;
  private onBeatPulse: (() => void) | null = null;

  start(track: RhythmTrack, muted: boolean, onBeatPulse?: () => void): void {
    this.stop();
    this.track = track;
    this.muted = muted;
    this.onBeatPulse = onBeatPulse ?? null;
    if (typeof window === 'undefined' || !window.AudioContext) return;

    const ctx = new window.AudioContext();
    this.ctx = ctx;
    if (ctx.state === 'suspended') void ctx.resume();
    this.startTime = ctx.currentTime + 0.08;
    this.nextBeat = 0;

    this.timerId = window.setInterval(() => this.schedule(), TIMER_INTERVAL_MS);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  getSongTime(): number {
    if (!this.ctx) return 0;
    return this.ctx.currentTime - this.startTime;
  }

  private schedule(): void {
    const ctx = this.ctx;
    const track = this.track;
    if (!ctx || !track) return;
    const beatDur = 60 / track.bpm;
    while (this.startTime + this.nextBeat * beatDur < ctx.currentTime + SCHEDULE_AHEAD_SEC) {
      const when = this.startTime + this.nextBeat * beatDur;
      if (this.nextBeat * beatDur <= track.durationSec + 1) {
        this.scheduleDrum(ctx, when, this.nextBeat, track.baseFreq);
      }
      this.nextBeat += 1;
    }
  }

  private scheduleDrum(ctx: AudioContext, when: number, beatIdx: number, baseFreq: number): void {
    if (this.muted) return;
    // Kick on every beat
    const kick = ctx.createOscillator();
    const kGain = ctx.createGain();
    kick.type = 'sine';
    kick.frequency.setValueAtTime(140, when);
    kick.frequency.exponentialRampToValueAtTime(42, when + 0.14);
    kGain.gain.setValueAtTime(0.28, when);
    kGain.gain.exponentialRampToValueAtTime(0.001, when + 0.16);
    kick.connect(kGain);
    kGain.connect(ctx.destination);
    kick.start(when);
    kick.stop(when + 0.18);

    // Light melodic pulse on alternating beats
    const chord = [1, 1.25, 1.5, 1.125];
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq * (chord[beatIdx % chord.length] ?? 1), when);
    oGain.gain.setValueAtTime(0.055, when);
    oGain.gain.exponentialRampToValueAtTime(0.001, when + 0.22);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(when);
    osc.stop(when + 0.24);

    if (beatIdx % 2 === 1) {
      const hat = ctx.createOscillator();
      const hGain = ctx.createGain();
      hat.type = 'square';
      hat.frequency.setValueAtTime(2400, when);
      hGain.gain.setValueAtTime(0.025, when);
      hGain.gain.exponentialRampToValueAtTime(0.001, when + 0.04);
      hat.connect(hGain);
      hGain.connect(ctx.destination);
      hat.start(when);
      hat.stop(when + 0.05);
    }

    if (this.onBeatPulse && when >= ctx.currentTime) {
      const delayMs = Math.max(0, (when - ctx.currentTime) * 1000);
      window.setTimeout(() => this.onBeatPulse?.(), delayMs);
    }
  }

  playHit(kind: 'perfect' | 'good'): void {
    const ctx = this.ctx;
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(kind === 'perfect' ? 880 : 620, now);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.1);
  }

  stop(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.onBeatPulse = null;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.track = null;
  }
}
