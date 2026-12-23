import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { clampFinite } from '../../engine/security';
import { useGameLoop } from '../../engine/useGameLoop';
import { updateBestScore } from '../../engine/useStorage';
import { CabinSvg } from './CabinSvg';
import { ALTITUDE_STOPS } from './data';
import { formatAltitude, kmToSlider, nearestStop, skyBgForKm, sliderToKm, windVolumeForKm } from './logic';

const SLUG = 'space-elevator';
const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:';
const STOP_TARGETS: readonly { km: number; label: string }[] = [
  { km: 0, label: '0 km' },
  { km: 8.85, label: 'Everest' },
  { km: 100, label: 'Karman' },
  { km: 408, label: 'ISS' },
  { km: 35786, label: 'GEO' },
  { km: 100000, label: '100K' },
];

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
  const lastFlushRef = useRef<number>(0);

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
    const onVis = (): void => {
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      if (document.hidden && ctx.state === 'running') void ctx.suspend().catch(() => {});
      else if (!document.hidden && moving && !soundMuted && ctx.state === 'suspended') void ctx.resume().catch(() => {});
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [moving, soundMuted]);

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

  useGameLoop(
    (dt) => {
      if (rate === 0) return;
      const next = Math.max(0, Math.min(1, progRef.current + rate * dt));
      progRef.current = next;
      const now = typeof performance !== 'undefined' ? performance.now() : 0;
      if (now - lastFlushRef.current >= 80 || next === 0 || next === 1) {
        lastFlushRef.current = now;
        setProgress(next);
      }
      const nextKm = sliderToKm(next);
      if (nextKm > 0) updateBestScore(SLUG, Math.round(nextKm));
      if (next === 0 || next === 1) setRate(0);
    },
    { paused: rate === 0 }
  );

  const setSpeed = (nextRate: number): void => {
    ensureWindAudio();
    if (audioCtxRef.current?.state === 'suspended') void audioCtxRef.current.resume();
    lastFlushRef.current = 0;
    setRate(nextRate);
  };

  const onSlider = (val: number): void => {
    const safe = clampFinite(val, 0, 1, progRef.current);
    progRef.current = safe;
    setProgress(safe);
    const nextKm = sliderToKm(safe);
    if (nextKm > 0) updateBestScore(SLUG, Math.round(nextKm));
  };

  const earthScale = km < 1 ? 1.8 : Math.max(0.45, 1.8 - Math.log10(km + 1) * 0.28);
  const starOpacity = Math.max(0, Math.min(1, (km - 25) / 75));
  const auroraOpacity = km >= 85 && km <= 260 ? 0.5 : 0;

  return (
    <div
      className="relative flex h-[100dvh] w-full flex-col justify-between overflow-hidden text-white transition-colors duration-500 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
      style={{ backgroundColor: skyBgForKm(km) }}
    >
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {`Ketinggian ${formatAltitude(km)}, lapisan ${stop.layer}, ${stop.name}. ${moving ? 'Kabin bergerak' : 'Kabin berhenti'}.`}
      </div>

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

      {/* Real Earth photo curving below as elevator ascends */}
      <img
        src="./images/space/earth.jpg"
        alt=""
        aria-hidden="true"
        width={560}
        height={560}
        decoding="async"
        className="pointer-events-none absolute -bottom-[68vh] left-1/2 w-[115vmin] min-w-[680px] aspect-square -translate-x-1/2 rounded-full object-cover mix-blend-screen transition-transform duration-300 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
        style={{
          maskImage: 'radial-gradient(circle, #000 66%, transparent 99%)',
          WebkitMaskImage: 'radial-gradient(circle, #000 66%, transparent 99%)',
          transform: `translateX(-50%) scale(${Math.max(0.55, earthScale * 0.85)}) translateY(${Math.min(180, progress * 160)}px)`,
        }}
      />

      {/* Real ISS photo gliding by near orbital altitude */}
      {km >= 280 && km <= 620 && (
        <img
          src="./images/space/iss.jpg"
          alt="Stasiun Antariksa Internasional"
          width={560}
          height={373}
          decoding="async"
          className="pointer-events-none absolute right-6 top-24 w-36 sm:w-52 rounded-2xl border border-white/25 object-cover opacity-85 shadow-[var(--shadow-md)]"
        />
      )}

      {/* Real Moon photo emerging far above geostationary orbit */}
      {km >= 18000 && (
        <img
          src="./images/space/moon.jpg"
          alt=""
          aria-hidden="true"
          width={560}
          height={532}
          decoding="async"
          className="pointer-events-none absolute right-10 top-20 w-24 sm:w-32 aspect-square rounded-full object-cover mix-blend-screen opacity-80"
          style={{
            maskImage: 'radial-gradient(circle, #000 66%, transparent 99%)',
            WebkitMaskImage: 'radial-gradient(circle, #000 66%, transparent 99%)',
          }}
        />
      )}

      {/* Top HUD */}
      <div className="relative z-10 mx-auto mt-4 flex w-full max-w-4xl flex-wrap items-center justify-between gap-2 px-4 pl-28 sm:pl-4">
        <div className="rounded-2xl border border-white/20 bg-[#020617]/70 px-4 py-2 font-mono backdrop-blur-md">
          <div className="text-[10px] uppercase tracking-widest text-[#94A3B8]">{stop.layer}</div>
          <div className="text-2xl font-extrabold tabular-nums text-[#FACC15]">{formatAltitude(km)}</div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STOP_TARGETS.map(({ km: targetKm, label }) => (
            <button
              key={targetKm}
              type="button"
              onClick={() => onSlider(kmToSlider(targetKm))}
              className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-full border border-white/20 bg-[#020617]/82 px-3 py-1 font-mono text-[11px] font-bold text-[#E2E8F0] ${HOVER}hover:bg-[#2563EB] ${HOVER}hover:text-white cursor-pointer transition-colors duration-200 ease-[var(--ease-out-expo)] motion-reduce:transition-none`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Center Stage: Cabin + Current Landmark Card */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center justify-center gap-6 px-4 sm:flex-row">
        <CabinSvg moving={moving} km={km} reducedMotion={reducedMotion} />
        <div className="max-w-md space-y-2 rounded-3xl border border-white/20 bg-[#020617]/85 p-5 shadow-[var(--shadow-md)]">
          <p className="font-mono text-xs font-bold text-[#7DD3FC]">
            <span aria-hidden="true">▲ </span>{formatAltitude(stop.km)} <span aria-hidden="true">·</span>{' '}
            <span className="sr-only">, </span>{ALTITUDE_STOPS.indexOf(stop) + 1}/{ALTITUDE_STOPS.length} posisi
          </p>
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{stop.name}</h2>
          <p className="text-sm leading-relaxed text-[#E2E8F0]">{stop.fact}</p>
          {km >= 100 && (
            <p className="inline-block rounded-full border border-[#4ADE80]/50 bg-[#052E16]/80 px-3 py-0.5 font-mono text-[10px] font-bold text-[#4ADE80]">
              RUANG HAMPA · ANGIN HENING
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
          aria-valuetext={`${formatAltitude(km)}, ${stop.layer}`}
          onChange={(e) => onSlider(Number(e.target.value))}
          className="w-full min-h-[44px] touch-manipulation cursor-pointer accent-[#FACC15]"
        />
        <div className="flex flex-wrap justify-center gap-2">
          {SPEEDS.map((sp) => (
            <button
              key={sp.label}
              type="button"
              aria-pressed={rate === sp.rate}
              onClick={() => setSpeed(sp.rate)}
              className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-full border px-4 py-1.5 font-mono text-xs font-bold cursor-pointer transition-[background-color,color,border-color] duration-200 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${
                rate === sp.rate
                  ? 'border-[#FACC15] bg-[#FACC15] text-[#0F172A]'
                  : `border-white/25 bg-[#020617]/82 text-white ${HOVER}hover:border-white/60 ${HOVER}hover:bg-[#020617]`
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
