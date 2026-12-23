import { useCallback } from 'react';
import { readStorageRaw, writeStorageRaw } from './useStorage';

const SOUND_MUTED_KEY = 'pg70_sound_muted';

let sharedAudioCtx: AudioContext | null = null;
let cachedMuted: boolean | null = null;

function isSoundMuted(): boolean {
  if (cachedMuted !== null) return cachedMuted;
  cachedMuted = readStorageRaw(SOUND_MUTED_KEY) === '1';
  return cachedMuted;
}

export function setGlobalSoundMuted(muted: boolean): void {
  cachedMuted = muted;
  writeStorageRaw(SOUND_MUTED_KEY, muted ? '1' : '0');
}

export function getGlobalSoundMuted(): boolean {
  return isSoundMuted();
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      sharedAudioCtx = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {
      // Ignore autoplay errors until a user gesture arrives.
    });
  }
  return sharedAudioCtx;
}

export function harmonicFrequency(baseHz: number, step: number): number {
  const safeBase = Number.isFinite(baseHz) && baseHz > 0 ? baseHz : 330;
  const clampedStep = Math.max(-12, Math.min(12, Math.round(Number.isFinite(step) ? step : 0)));
  return safeBase * Math.pow(2, clampedStep / 12);
}

interface ToneOptions {
  frequency: number;
  endFrequency?: number;
  durationSec?: number;
  volume?: number;
  type?: OscillatorType;
  delaySec?: number;
}

let audioLifecycleInstalled = false;

function installAudioLifecycle(): void {
  if (audioLifecycleInstalled || typeof window === 'undefined' || typeof document === 'undefined') return;
  audioLifecycleInstalled = true;
  const unlock = (): void => {
    if (isSoundMuted()) return;
    getAudioContext();
  };
  window.addEventListener('pointerdown', unlock, { passive: true, once: true });
  window.addEventListener('keydown', unlock, { once: true });
  window.addEventListener('touchstart', unlock, { passive: true, once: true });
  document.addEventListener('visibilitychange', () => {
    if (!sharedAudioCtx) return;
    if (document.hidden) {
      void sharedAudioCtx.suspend().catch(() => undefined);
    } else if (!isSoundMuted()) {
      void sharedAudioCtx.resume().catch(() => undefined);
    }
  });
}

installAudioLifecycle();

function scheduleTone(opts: ToneOptions): void {
  if (isSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const {
    frequency,
    endFrequency,
    durationSec = 0.09,
    volume = 0.14,
    type = 'triangle',
    delaySec = 0,
  } = opts;

  const safeFreq = Number.isFinite(frequency) ? Math.max(40, frequency) : 440;
  const safeEnd = endFrequency !== undefined && Number.isFinite(endFrequency) && endFrequency > 20 ? endFrequency : undefined;
  const safeDur = Number.isFinite(durationSec) ? Math.max(0.01, Math.min(2, durationSec)) : 0.09;
  const safeDelay = Number.isFinite(delaySec) ? Math.max(0, delaySec) : 0;
  const safeVol = Number.isFinite(volume) ? Math.max(0.001, Math.min(0.4, volume)) : 0.14;

  const now = ctx.currentTime + safeDelay;
  const attack = 0.006;
  const release = Math.max(0.02, safeDur);
  const stopAt = now + attack + release + 0.01;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(safeFreq, now);
  if (safeEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(safeEnd, now + attack + release);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(safeVol, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + attack + release);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
  osc.start(now);
  osc.stop(stopAt);
}

export function playClick(): void {
  scheduleTone({ frequency: 520, endFrequency: 390, durationSec: 0.04, volume: 0.09, type: 'triangle' });
}

export function playSuccess(): void {
  scheduleTone({ frequency: 523.25, durationSec: 0.09, volume: 0.12, type: 'triangle', delaySec: 0 });
  scheduleTone({ frequency: 659.25, durationSec: 0.12, volume: 0.12, type: 'triangle', delaySec: 0.06 });
  scheduleTone({ frequency: 783.99, durationSec: 0.18, volume: 0.11, type: 'sine', delaySec: 0.12 });
}

export function playError(): void {
  scheduleTone({ frequency: 190, endFrequency: 135, durationSec: 0.14, volume: 0.14, type: 'sawtooth' });
}

export function playCombo(step: number, baseHz = 330): void {
  const freq = harmonicFrequency(baseHz, step);
  scheduleTone({ frequency: freq, endFrequency: freq * 1.03, durationSec: 0.11, volume: 0.12, type: 'sine' });
}

export function playMilestone(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((hz, index) => {
    scheduleTone({
      frequency: hz,
      durationSec: index === notes.length - 1 ? 0.28 : 0.11,
      volume: 0.11,
      type: 'triangle',
      delaySec: index * 0.055,
    });
  });
}

export function playExplosion(): void {
  if (isSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const duration = 0.26;
  const sampleCount = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(520, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + duration);

  const gain = ctx.createGain();
  const startAt = ctx.currentTime;
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.linearRampToValueAtTime(0.22, startAt + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.onended = () => {
    source.disconnect();
    filter.disconnect();
    gain.disconnect();
  };
  source.start(ctx.currentTime);
}

export function useSound() {
  const click = useCallback(() => playClick(), []);
  const success = useCallback(() => playSuccess(), []);
  const error = useCallback(() => playError(), []);
  const combo = useCallback((step: number, baseHz?: number) => playCombo(step, baseHz), []);
  const milestone = useCallback(() => playMilestone(), []);
  const explosion = useCallback(() => playExplosion(), []);
  const tone = useCallback((opts: ToneOptions) => scheduleTone(opts), []);

  return { click, success, error, combo, milestone, explosion, tone };
}
