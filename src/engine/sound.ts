import { useEffect, useSyncExternalStore } from 'react';
import {
  isMuted,
  playNoise,
  playSequence,
  playTone,
  resumeAudio,
  setMuted,
  setVolume,
  suspendAudio,
  unlockAudio,
} from './audio';
import type { ToneOptions } from './audio';

const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export interface SoundApi {
  muted: boolean;
  toggleMute: () => void;
  setMuted: (muted: boolean) => void;
  setVolume: (volume: number) => void;
  tone: (options: ToneOptions) => void;
  sequence: typeof playSequence;
  noise: typeof playNoise;
  unlock: () => void;
}

// React-facing wrapper around the shared synth; suspend/resume follows tab visibility.
export function useSound(): SoundApi {
  const muted = useSyncExternalStore(subscribe, isMuted, isMuted);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) suspendAudio();
      else resumeAudio();
    };
    const onGesture = () => {
      void unlockAudio();
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('keydown', onGesture);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
  }, []);

  return {
    muted,
    toggleMute: () => {
      setMuted(!isMuted());
      notify();
    },
    setMuted: (next: boolean) => {
      setMuted(next);
      notify();
    },
    setVolume,
    tone: playTone,
    sequence: playSequence,
    noise: playNoise,
    unlock: () => {
      void unlockAudio();
    },
  };
}
