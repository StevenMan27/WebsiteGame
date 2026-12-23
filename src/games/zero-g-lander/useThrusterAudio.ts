import { useCallback, useEffect, useRef } from 'react';

const NOISE_GAIN = 0.055;

export function useThrusterAudio(soundMuted: boolean) {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseGainRef = useRef<GainNode | null>(null);
  const noiseSrcRef = useRef<AudioBufferSourceNode | null>(null);

  const stopThrusterAudio = useCallback(() => {
    try {
      if (noiseGainRef.current && audioCtxRef.current) {
        noiseGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.02);
      }
    } catch { /* noop */ }
  }, []);

  const setThrusterAudio = useCallback((on: boolean) => {
    if (!on || soundMuted || typeof window === 'undefined') {
      stopThrusterAudio();
      return;
    }
    const AudioCtor = window.AudioContext;
    if (!AudioCtor) return;
    try {
      if (!audioCtxRef.current) {
        const ctx = new AudioCtor();
        const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 340;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start();
        audioCtxRef.current = ctx;
        noiseSrcRef.current = src;
        noiseGainRef.current = gain;
      }
      if (audioCtxRef.current.state === 'suspended') void audioCtxRef.current.resume();
      noiseGainRef.current?.gain.setTargetAtTime(NOISE_GAIN, audioCtxRef.current.currentTime, 0.03);
    } catch { /* noop */ }
  }, [soundMuted, stopThrusterAudio]);

  useEffect(() => {
    const onVisibility = (): void => {
      if (!document.hidden) return;
      stopThrusterAudio();
      void audioCtxRef.current?.suspend().catch(() => undefined);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      try { noiseSrcRef.current?.stop(); } catch { /* noop */ }
      try { noiseSrcRef.current?.disconnect(); } catch { /* noop */ }
      try { noiseGainRef.current?.disconnect(); } catch { /* noop */ }
      if (audioCtxRef.current) void audioCtxRef.current.close().catch(() => {});
    };
  }, [stopThrusterAudio]);

  return { stopThrusterAudio, setThrusterAudio };
}
