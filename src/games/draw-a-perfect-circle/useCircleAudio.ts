import { useCallback, useEffect, useRef } from 'react';

interface CircleAudio {
  start: () => void;
  stop: () => void;
  setTone: (live: number) => void;
}

export function useCircleAudio(soundMuted: boolean): CircleAudio {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const mutedRef = useRef<boolean>(soundMuted);

  useEffect(() => {
    mutedRef.current = soundMuted;
    if (soundMuted && gainRef.current && audioCtxRef.current) {
      gainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.02);
    }
  }, [soundMuted]);

  const stop = useCallback(() => {
    try {
      if (gainRef.current && audioCtxRef.current) {
        gainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.02);
      }
      if (oscRef.current) {
        oscRef.current.stop();
        oscRef.current.disconnect();
        oscRef.current = null;
      }
      if (gainRef.current) {
        gainRef.current.disconnect();
        gainRef.current = null;
      }
    } catch {
      // Ignore audio stop race on unmount.
    }
  }, []);

  const start = useCallback(() => {
    if (mutedRef.current || typeof window === 'undefined') return;
    stop();
    const AudioCtor = window.AudioContext;
    if (!AudioCtor) return;
    try {
      const ctx = audioCtxRef.current ?? new AudioCtor();
      audioCtxRef.current = ctx;
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 440;
      gain.gain.value = 0.025;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      oscRef.current = osc;
      gainRef.current = gain;
    } catch {
      // Ignore Web Audio init errors in restricted browsers.
    }
  }, [stop]);

  const setTone = useCallback((live: number) => {
    if (oscRef.current && audioCtxRef.current && !mutedRef.current) {
      const freq = 220 + (live / 100) * 440;
      oscRef.current.frequency.setTargetAtTime(freq, audioCtxRef.current.currentTime, 0.03);
    }
  }, []);

  useEffect(() => {
    return () => {
      stop();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [stop]);

  return { start, stop, setTone };
}
