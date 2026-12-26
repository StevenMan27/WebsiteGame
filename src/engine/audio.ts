import { clamp } from './math';

let sharedCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let globalMuted = false;
let globalVolume = 0.5;
const activeSources = new Set<AudioScheduledSourceNode>();

type Ctor = typeof AudioContext;

function getCtor(): Ctor | null {
  if (typeof window === 'undefined') return null;
  const w = window as Window & { webkitAudioContext?: Ctor };
  return window.AudioContext ?? w.webkitAudioContext ?? null;
}

export function getAudioContext(): AudioContext | null {
  if (sharedCtx) return sharedCtx;
  const Ctor = getCtor();
  if (!Ctor) return null;
  try {
    sharedCtx = new Ctor();
    masterGain = sharedCtx.createGain();
    masterGain.gain.value = globalMuted ? 0 : globalVolume;
    masterGain.connect(sharedCtx.destination);
    return sharedCtx;
  } catch {
    sharedCtx = null;
    return null;
  }
}

export async function unlockAudio(): Promise<void> {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      // Resume can be rejected before a user gesture; next gesture retries.
    }
  }
}

export function setMuted(muted: boolean): void {
  globalMuted = muted;
  if (masterGain && sharedCtx) {
    masterGain.gain.setTargetAtTime(muted ? 0 : globalVolume, sharedCtx.currentTime, 0.02);
  }
}

export function setVolume(volume: number): void {
  globalVolume = clamp(volume, 0, 1);
  if (masterGain && sharedCtx && !globalMuted) {
    masterGain.gain.setTargetAtTime(globalVolume, sharedCtx.currentTime, 0.02);
  }
}

export function isMuted(): boolean {
  return globalMuted;
}

export function getVolume(): number {
  return globalVolume;
}

function destination(): GainNode | null {
  return masterGain;
}

export interface ToneOptions {
  freq: number;
  duration?: number;
  type?: OscillatorType;
  gain?: number;
  attack?: number;
  delay?: number;
  slideTo?: number;
}

export function playTone(options: ToneOptions): void {
  if (globalMuted) return;
  const ctx = getAudioContext();
  const out = destination();
  if (!ctx || !out) return;
  const now = ctx.currentTime + (options.delay ?? 0);
  const duration = clamp(options.duration ?? 0.18, 0.02, 4);
  const peak = clamp(options.gain ?? 0.18, 0, 1);
  const attack = clamp(options.attack ?? 0.008, 0, duration / 2);
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = options.type ?? 'sine';
  osc.frequency.setValueAtTime(clamp(options.freq, 20, 16000), now);
  if (options.slideTo !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(clamp(options.slideTo, 20, 16000), now + duration);
  }
  env.gain.setValueAtTime(0.0001, now);
  env.gain.exponentialRampToValueAtTime(peak, now + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(env);
  env.connect(out);
  osc.start(now);
  osc.stop(now + duration + 0.02);
  activeSources.add(osc);
  osc.onended = () => {
    activeSources.delete(osc);
    env.disconnect();
    osc.disconnect();
  };
}

export function playSequence(notes: readonly number[], options: Omit<ToneOptions, 'freq' | 'delay'> & { gap?: number } = {}): void {
  const gap = options.gap ?? 0.09;
  notes.forEach((freq, index) => {
    playTone({ ...options, freq, delay: index * gap });
  });
}

export function playNoise(options: { duration?: number; gain?: number; filterFreq?: number } = {}): void {
  if (globalMuted) return;
  const ctx = getAudioContext();
  const out = destination();
  if (!ctx || !out) return;
  const duration = clamp(options.duration ?? 0.25, 0.02, 2);
  const peak = clamp(options.gain ?? 0.12, 0, 1);
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = clamp(options.filterFreq ?? 1200, 80, 12000);
  const env = ctx.createGain();
  env.gain.value = peak;
  source.connect(filter);
  filter.connect(env);
  env.connect(out);
  source.start();
  activeSources.add(source);
  source.onended = () => {
    activeSources.delete(source);
    env.disconnect();
    filter.disconnect();
    source.disconnect();
  };
}

export function stopAll(): void {
  activeSources.forEach((node) => {
    try {
      node.stop();
    } catch {
      // Already stopped.
    }
  });
  activeSources.clear();
}

export function suspendAudio(): void {
  if (sharedCtx && sharedCtx.state === 'running') {
    void sharedCtx.suspend();
  }
}

export function resumeAudio(): void {
  if (sharedCtx && sharedCtx.state === 'suspended') {
    void sharedCtx.resume();
  }
}

export function disposeAudio(): void {
  stopAll();
  if (sharedCtx) {
    void sharedCtx.close();
    sharedCtx = null;
    masterGain = null;
  }
}
