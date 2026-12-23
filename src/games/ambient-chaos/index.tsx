import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, VolumeOffIcon, VolumeOnIcon } from '../../app/components/Icons';
import { updateBestScore } from '../../engine/useStorage';
import { VisualizerCanvas } from './VisualizerCanvas';
import { AMBIENT_PRESETS, AmbientMixerEngine, SOUND_CHANNELS } from './audioEngine';
import type { AmbientPreset, SoundChannelId } from './audioEngine';

const SLUG = 'ambient-chaos';
const CONTROL_BASE =
  'min-h-[44px] touch-manipulation cursor-pointer transition-colors duration-200 ease-[var(--ease-out-expo)]';
const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:hover:';

function emptyLevels(): Record<SoundChannelId, number> {
  return {
    rain: 0, thunder: 0, wind: 0, fire: 0, waves: 0, clock: 0,
    crickets: 0, cafe: 0, typewriter: 0, white: 0, pink: 0, drone: 0,
  };
}

export default function AmbientChaos() {
  const engineRef = useRef<AmbientMixerEngine | null>(null);
  const [levels, setLevels] = useState<Record<SoundChannelId, number>>(() => emptyLevels());
  const [master, setMaster] = useState<number>(0.75);
  const [muted, setMuted] = useState<boolean>(false);
  const { reducedMotion } = useAppContext();

  useEffect(() => {
    const engine = new AmbientMixerEngine();
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const activeCount = useMemo(() => Object.values(levels).filter((v) => v > 0).length, [levels]);

  const setChannelLevel = useCallback((id: SoundChannelId, val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    setLevels((prev) => {
      const next = { ...prev, [id]: clamped };
      const count = Object.values(next).filter((v) => v > 0).length;
      if (count > 0) updateBestScore(SLUG, count);
      return next;
    });
    engineRef.current?.setChannel(id, clamped);
    engineRef.current?.setMaster(muted ? 0 : master);
  }, [master, muted]);

  const applyPreset = useCallback((preset: AmbientPreset) => {
    const next = emptyLevels();
    for (const ch of SOUND_CHANNELS) {
      const v = preset.levels[ch.id] ?? 0;
      next[ch.id] = v;
      engineRef.current?.setChannel(ch.id, v);
    }
    engineRef.current?.setMaster(muted ? 0 : master);
    setLevels(next);
    const count = Object.values(next).filter((v) => v > 0).length;
    updateBestScore(SLUG, count);
  }, [master, muted]);

  const stopAll = useCallback(() => {
    const next = emptyLevels();
    for (const ch of SOUND_CHANNELS) engineRef.current?.setChannel(ch.id, 0);
    setLevels(next);
  }, []);

  const onMasterChange = (val: number): void => {
    setMaster(val);
    setMuted(false);
    engineRef.current?.setMaster(val);
  };

  const toggleMuteAll = (): void => {
    setMuted((m) => {
      const next = !m;
      engineRef.current?.setMaster(next ? 0 : master);
      return next;
    });
  };

  const getAnalyser = useCallback(() => engineRef.current?.getAnalyser() ?? null, []);

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4">
      <VisualizerCanvas
        getAnalyser={getAnalyser}
        activeCount={muted ? 0 : activeCount}
        reducedMotion={reducedMotion}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-md)]">
        <div className="flex flex-wrap gap-2">
          {AMBIENT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`${CONTROL_BASE} border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] ${HOVER}bg-[var(--accent)] ${HOVER}text-[var(--accent-ink)]`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-pressed={muted}
            onClick={toggleMuteAll}
            className={`${CONTROL_BASE} flex items-center gap-1 border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] ${HOVER}bg-[var(--bg)]`}
          >
            {muted ? <VolumeOffIcon className="h-4 w-4" /> : <VolumeOnIcon className="h-4 w-4" />}
            {muted ? 'Buka Suara' : 'Mute'}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : master}
            onChange={(e) => onMasterChange(Number(e.target.value))}
            aria-label="Volume Utama"
            className="min-h-[44px] w-24 cursor-pointer touch-manipulation accent-[#2563EB]"
          />
          <button
            type="button"
            onClick={stopAll}
            className={`${CONTROL_BASE} flex items-center gap-1 border border-[var(--border)] bg-[#FEE2E2] px-3 py-1.5 text-xs font-bold text-[#991B1B] ${HOVER}bg-[#FECACA]`}
          >
            <ResetIcon className="h-3.5 w-3.5" /> Hentikan
          </button>
          <span
            aria-live="polite"
            className="font-mono text-[11px] font-bold text-[var(--muted)]"
          >
            {muted ? 'Bisu: 0 kanal aktif' : `${activeCount} kanal aktif`}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SOUND_CHANNELS.map((ch) => {
          const val = levels[ch.id];
          const on = val > 0;
          return (
            <div
              key={ch.id}
              className={`space-y-2 border border-[var(--border)] p-3 shadow-[var(--shadow-sm)] ${
                on ? 'bg-[var(--surface)]' : 'bg-[var(--bg)] opacity-85'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 border border-[#0F172A]" style={{ backgroundColor: ch.color }} />
                    <span className="font-display text-sm font-bold text-[var(--ink)]">{ch.label}</span>
                  </div>
                  <p className="text-[11px] text-[var(--muted)]">{ch.desc}</p>
                </div>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setChannelLevel(ch.id, on ? 0 : 0.5)}
                  className={`${CONTROL_BASE} min-w-[52px] border border-[var(--border)] px-2.5 py-1 font-mono text-[11px] font-bold ${
                    on ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--surface)] text-[var(--ink)]'
                  } ${HOVER}bg-[var(--accent)] ${HOVER}text-[var(--accent-ink)]`}
                >
                  {on ? 'ON' : 'OFF'}
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={val}
                aria-label={`Volume ${ch.label}`}
                onChange={(e) => setChannelLevel(ch.id, Number(e.target.value))}
                className="min-h-[44px] w-full cursor-pointer touch-manipulation accent-[#2563EB]"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
