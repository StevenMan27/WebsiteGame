// Denyut: pemutar trek lagu dan efek suara lewat synth bersama di src/engine/audio.ts.
import { getAudioContext, playNoise, playSequence, playTone } from '../../engine/audio';
import type { Judgement, MusicEvent, Song } from './types';

export interface TrackState {
  index: number;
  lastMs: number;
}

export function createTrackState(): TrackState {
  return { index: 0, lastMs: -1 };
}

// Setelah jeda, lanjutkan pemutaran trek dari posisi lagu saat ini.
export function seekTrack(state: TrackState, song: Song, songNowMs: number): void {
  state.index = lowerBound(song.track, songNowMs + 30);
  state.lastMs = songNowMs;
}

function lowerBound(track: readonly MusicEvent[], timeMs: number): number {
  let lo = 0;
  let hi = track.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const event = track[mid];
    if (event && event.timeMs < timeMs) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function seconds(ms: number): number {
  return Math.max(0.02, ms / 1000);
}

function voiceFor(event: MusicEvent, delay: number): void {
  const duration = seconds(event.durMs);
  if (event.kind === 'kick') {
    playTone({ freq: event.freq, slideTo: 38, duration, type: 'sine', gain: event.gain, delay, attack: 0.004 });
    return;
  }
  if (event.kind === 'snare') {
    playNoise({ duration: 0.08, gain: event.gain, filterFreq: 2600 });
    playTone({ freq: event.freq, slideTo: 140, duration: 0.05, type: 'triangle', gain: event.gain * 0.5, delay });
    return;
  }
  if (event.kind === 'hat') {
    playNoise({ duration: 0.03, gain: event.gain, filterFreq: 9000 });
    return;
  }
  if (event.kind === 'bass') {
    playTone({ freq: event.freq, duration, type: 'triangle', gain: event.gain, delay, attack: 0.01 });
    return;
  }
  playTone({ freq: event.freq, duration, type: 'square', gain: event.gain, delay, attack: 0.01 });
}
// Dipanggil tiap frame: semua suara dijadwalkan dengan delay ke waktu nyata lagu.
export function pumpTrack(song: Song, state: TrackState, songNowMs: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (songNowMs < state.lastMs - 120) state.index = lowerBound(song.track, songNowMs + 40);
  state.lastMs = songNowMs;
  const horizon = songNowMs + 70;
  while (state.index < song.track.length) {
    const event = song.track[state.index];
    if (!event || event.timeMs > horizon) break;
    state.index += 1;
    if (event.timeMs < songNowMs - 90) continue;
    voiceFor(event, Math.max(0, (event.timeMs - songNowMs) / 1000));
  }
}

export function playHitSound(judgement: Judgement): void {
  if (judgement === 'perfect') {
    playTone({ freq: 880, duration: 0.09, type: 'sine', gain: 0.14 });
    playTone({ freq: 1320, duration: 0.06, type: 'triangle', gain: 0.06 });
    return;
  }
  if (judgement === 'good') {
    playTone({ freq: 660, duration: 0.09, type: 'sine', gain: 0.12 });
    return;
  }
  playNoise({ duration: 0.12, gain: 0.1, filterFreq: 320 });
  playTone({ freq: 200, duration: 0.12, type: 'sawtooth', gain: 0.05, slideTo: 140 });
}

export function playCountdownTick(final: boolean): void {
  playTone({ freq: final ? 880 : 520, duration: final ? 0.16 : 0.09, type: 'triangle', gain: 0.12 });
}

export function playFinishSound(passed: boolean): void {
  if (passed) playSequence([523.25, 659.25, 783.99, 1046.5], { duration: 0.22, type: 'triangle', gain: 0.13, gap: 0.1 });
  else playSequence([392, 311.13, 233.08], { duration: 0.24, type: 'sine', gain: 0.12, gap: 0.14 });
}

export function playUiClick(): void {
  playTone({ freq: 720, duration: 0.04, type: 'square', gain: 0.05 });
}
