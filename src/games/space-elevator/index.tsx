import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { useGameLoop } from '../../engine/useGameLoop';
import { updateBestScore } from '../../engine/useStorage';
import { CabinSvg } from './CabinSvg';
import { ALTITUDE_STOPS } from './data';
import { formatAltitude, kmToSlider, nearestStop, skyBgForKm, sliderToKm, windVolumeForKm } from './logic';

const SLUG = 'space-elevator';

type SpeedOption = { label: string; rate: number };
const SPEEDS: readonly SpeedOption[] = [
  { label: 'Turun', rate: -0.06 },
  { label: 'Pause', rate: 0 },
  { label: '1x', rate: 0.015 },
  { label: '10x', rate: 0.055 },
  { label: '100x', rate: 0.14 },
];

export default function SpaceElevator() {
  const { reducedMotion, soundMuted } = useAppContext();
  const [progress, setProgress] = useState<number>(0);
  const [rate, setRate] = useState<number>(0);
  const progRef = useRef<number>(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const windGainRef = useRef<GainNode | null>(null);
  const noiseSrcRef = useRef<AudioBufferSourceNode | null>(null);

  const km = sliderToKm(progress);
  const stop = nearestStop(km);
  const moving = rate !== 0;

  const ensureWindAudio = useCallback(() => {
    if (soundMuted || audioCtxRef.current || typeof window === 'undefined') return;
    const AudioCtor = window.AudioContext;
    if (!AudioCtor) return;
    try {
      const ctx = new AudioCtor();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 340;
      f.Q.value = 1.6;
      const g = ctx.createGain();
      g.gain.value = 0;
      src.connect(f); f.connect(g); g.connect(ctx.destination);
      src.start();
      audioCtxRef.current = ctx;
      noiseSrcRef.current = src;
      windGainRef.current = g;
    } catch { /* noop */ }
  }, [soundMuted]);

  useEffect(() => {
    return () => {
      try { noiseSrcRef.current?.stop(); noiseSrcRef.current?.disconnect(); } catch { /* noop */ }
      try { windGainRef.current?.disconnect(); } catch { /* noop */ }
      if (audioCtxRef.current) void audioCtxRef.current.close().catch(() => {});
    };
  }, []);

  useEffect(() => {
    const gain = windGainRef.current;
    const ctx = audioCtxRef.current;
    if (!gain || !ctx) return;
    const target = soundMuted || !moving ? 0 : windVolumeForKm(km) * 0.08;
    gain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
  }, [km, moving, soundMuted]);

  useGameLoop((dt) => {
    if (rate === 0) return;
    const next = Math.max(0, Math.min(1, progRef.current + rate * dt));
    progRef.current = next;
    setProgress(next);
    const nextKm = sliderToKm(next);
    if (nextKm > 0) updateBestScore(SLUG, Math.round(nextKm));
    if (next === 0 || next === 1) setRate(0);
  });

  const setSpeed = (nextRate: number): void => {
    ensureWindAudio();
    if (audioCtxRef.current?.state === 'suspended') void audioCtxRef.current.resume();
    setRate(nextRate);
  };

  const onSlider = (val: number): void => {
    progRef.current = val;
    setProgress(val);
    const nextKm = sliderToKm(val);
    if (nextKm > 0) updateBestScore(SLUG, Math.round(nextKm));
  };

  const earthScale = km < 1 ? 1.8 : Math.max(0.45, 1.8 - Math.log10(km + 1) * 0.28);
  const starOpacity = Math.max(0, Math.min(1, (km - 25) / 75));
  const auroraOpacity = km >= 85 && km <= 260 ? 0.5 : 0;

  return (
    <div
      className="relative flex h-screen w-full flex-col justify-between overflow-hidden text-white transition-colors duration-500"
      style={{ backgroundColor: skyBgForKm(km) }}
    >
      {/* Stars layer */}
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ opacity: starOpacity }}>
        {Array.from({ length: 42 }, (_, i) => (
          <span
            key={i}
            className="absolute h-1 w-1 rounded-full bg-white"
            style={{ left: `${(i * 73 + 11) % 100}%`, top: `${(i * 41 + 7) % 85}%`, opacity: 0.4 + (i % 5) * 0.14 }}
          />
        ))}
      </div>

      {/* Aurora band */}
      {auroraOpacity > 0 && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-1/4 h-28"
          style={{
            opacity: auroraOpacity,
            background: 'linear-gradient(90deg, rgba(74,222,128,0), rgba(74,222,128,0.45), rgba(56,189,248,0.45), rgba(74,222,128,0))',
          }}
        />
      )}

      {/* Curvature of Earth below */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-56 left-1/2 h-96 w-[180vw] -translate-x-1/2 rounded-t-[100%] border-t-4 border-[#93C5FD]/60 bg-gradient-to-b from-[#2563EB] to-[#0F172A] transition-transform duration-300"
        style={{ transform: `translateX(-50%) scaleY(${earthScale}) translateY(${Math.min(180, progress * 150)}px)` }}
      />

      {/* Top HUD */}
      <div className="relative z-10 mx-auto mt-4 flex w-full max-w-4xl flex-wrap items-center justify-between gap-2 px-4 pl-28 sm:pl-4">
        <div className="border border-white/25 bg-[#020617]/70 px-4 py-2 font-mono backdrop-blur-sm">
          <div className="text-[10px] uppercase tracking-widest text-[#94A3B8]">{stop.layer}</div>
          <div className="text-2xl font-extrabold tabular-nums text-[#FACC15]">{formatAltitude(km)}</div>
        </div>
        <div className="flex flex-wrap gap-1">
          {[0, 8.85, 100, 408, 35786, 100000].map((targetKm) => (
            <button
              key={targetKm}
              type="button"
              onClick={() => onSlider(kmToSlider(targetKm))}
              className="border border-white/25 bg-[#020617]/70 px-2 py-1 font-mono text-[10px] font-bold text-[#CBD5E1] hover:bg-[#2563EB] hover:text-white"
            >
              {targetKm === 0 ? '0 km' : targetKm === 8.85 ? 'Everest' : targetKm === 100 ? 'Karman' : targetKm === 408 ? 'ISS' : targetKm === 35786 ? 'GEO' : '100K'}
            </button>
          ))}
        </div>
      </div>

      {/* Center Stage: Cabin + Current Landmark Card */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center justify-center gap-6 px-4 sm:flex-row">
        <CabinSvg moving={moving} km={km} reducedMotion={reducedMotion} />
        <div className="max-w-md space-y-2 border-2 border-white/30 bg-[#020617]/75 p-5 backdrop-blur-sm">
          <p className="font-mono text-xs font-bold text-[#38BDF8]">
            {formatAltitude(stop.km)} • {ALTITUDE_STOPS.indexOf(stop) + 1}/{ALTITUDE_STOPS.length}
          </p>
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{stop.name}</h2>
          <p className="text-sm leading-relaxed text-[#E2E8F0]">{stop.fact}</p>
          {km >= 100 && (
            <p className="inline-block border border-[#4ADE80]/50 bg-[#052E16]/80 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#4ADE80]">
              RUANG HAMPA — ANGIN HENING
            </p>
          )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="relative z-10 mx-auto mb-5 w-full max-w-3xl space-y-2 px-4">
        <input
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={progress}
          aria-label="Ketinggian lift"
          onChange={(e) => onSlider(Number(e.target.value))}
          className="w-full accent-[#FACC15]"
        />
        <div className="flex flex-wrap justify-center gap-2">
          {SPEEDS.map((sp) => (
            <button
              key={sp.label}
              type="button"
              aria-pressed={rate === sp.rate}
              onClick={() => setSpeed(sp.rate)}
              className={`border-2 px-4 py-1.5 font-mono text-xs font-bold ${
                rate === sp.rate ? 'border-[#FACC15] bg-[#FACC15] text-[#0F172A]' : 'border-white/40 bg-[#020617]/75 text-white'
              }`}
            >
              {sp.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
