import { useCallback, useEffect, useRef, useState } from 'react';
import { ResetIcon } from '../../app/components/Icons';
import { clampFinite } from '../../engine/security';
import { updateBestScore } from '../../engine/useStorage';
import { BEAT_PRESETS, INSTRUMENTS, STEPS, emptyGrid } from './presets';
import type { BeatGrid, BeatPreset, InstrumentId } from './presets';
import { SequencerRow } from './SequencerRow';
import { BeatSequencerEngine } from './synthEngine';

const SLUG = 'lofi-beat-sequencer';
const DEFAULT_PRESET: BeatPreset = BEAT_PRESETS[0] ?? {
  id: 'default',
  label: 'Lo-Fi',
  bpm: 90,
  swing: 12,
  grid: emptyGrid(),
};

function cloneGrid(g: BeatGrid): BeatGrid {
  return {
    kick: [...g.kick], snare: [...g.snare], hihat: [...g.hihat],
    clap: [...g.clap], bass: [...g.bass], chord: [...g.chord],
  };
}

export default function LofiBeatSequencer() {
  const engineRef = useRef<BeatSequencerEngine | null>(null);
  const [grid, setGrid] = useState<BeatGrid>(() => cloneGrid(DEFAULT_PRESET.grid));
  const [bpm, setBpm] = useState<number>(DEFAULT_PRESET.bpm);
  const [swing, setSwing] = useState<number>(DEFAULT_PRESET.swing);
  const [playing, setPlaying] = useState<boolean>(false);
  const [step, setStep] = useState<number>(-1);
  const [mutes, setMutes] = useState<Record<InstrumentId, boolean>>({
    kick: false, snare: false, hihat: false, clap: false, bass: false, chord: false,
  });
  const [volumes, setVolumes] = useState<Record<InstrumentId, number>>({
    kick: 0.9, snare: 0.7, hihat: 0.55, clap: 0.65, bass: 0.75, chord: 0.5,
  });
  const [announcement, setAnnouncement] = useState<string>('');

  const toggleMute = useCallback((id: InstrumentId): void => {
    setMutes((m) => ({ ...m, [id]: !m[id] }));
  }, []);

  const setVolume = useCallback((id: InstrumentId, value: number): void => {
    setVolumes((v) => ({ ...v, [id]: clampFinite(value, 0, 1, v[id] ?? 0.5) }));
  }, []);

  useEffect(() => {
    const engine = new BeatSequencerEngine();
    engineRef.current = engine;
    const onVis = () => {
      if (document.hidden) {
        engine.stop();
        setPlaying(false);
        setStep(-1);
        setAnnouncement('Pemutar berhenti.');
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.configure({ bpm, swing, grid, mutes, volumes });
  }, [bpm, swing, grid, mutes, volumes]);

  const togglePlay = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (playing) {
      engine.stop();
      setPlaying(false);
      setStep(-1);
      setAnnouncement('Pemutar berhenti.');
    } else {
      engine.configure({ bpm, swing, grid, mutes, volumes });
      engine.start((s) => setStep(s));
      setPlaying(true);
      setAnnouncement('Pemutar berjalan.');
    }
  }, [bpm, grid, mutes, playing, swing, volumes]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.code !== 'Space' || e.repeat) return;
      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLButtonElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      togglePlay();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePlay]);

  const toggleCell = (inst: InstrumentId, idx: number): void => {
    setGrid((prev) => {
      const next = cloneGrid(prev);
      next[inst][idx] = !next[inst][idx];
      const activeTotal = Object.values(next).reduce((sum, r) => sum + r.filter(Boolean).length, 0);
      updateBestScore(SLUG, activeTotal);
      return next;
    });
  };

  const applyPreset = (p: BeatPreset): void => {
    setGrid(cloneGrid(p.grid));
    setBpm(clampFinite(p.bpm, 60, 180, 82));
    setSwing(clampFinite(p.swing, 0, 35, 0));
    setAnnouncement(`Preset ${p.label} diterapkan.`);
  };

  const randomize = (): void => {
    const next = emptyGrid();
    for (let i = 0; i < STEPS; i += 1) {
      next.kick[i] = i % 4 === 0 || Math.random() < 0.16;
      next.snare[i] = i === 4 || i === 12 || Math.random() < 0.08;
      next.hihat[i] = i % 2 === 0 || Math.random() < 0.25;
      next.clap[i] = i === 12 || Math.random() < 0.08;
      next.bass[i] = Math.random() < 0.24;
      next.chord[i] = i === 0 || i === 8;
    }
    setGrid(next);
  };

  const safeBpm = clampFinite(bpm, 60, 180, DEFAULT_PRESET.bpm);
  const safeSwing = clampFinite(swing, 0, 35, DEFAULT_PRESET.swing);

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4">
      <div role="status" aria-live="polite" className="sr-only">{announcement}</div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-xl px-5 py-2 font-mono text-sm font-bold shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none active:scale-[0.97] ${
              playing
                ? 'bg-[#B91C1C] text-white [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#991B1B]'
                : 'bg-[var(--accent)] text-[var(--accent-ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]'
            }`}
          >
            {playing ? 'Stop (Space)' : 'Play (Space)'}
          </button>
          <button
            type="button"
            onClick={randomize}
            className="min-h-[44px] min-w-[44px] touch-manipulation rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]"
          >
            Randomize
          </button>
          <button
            type="button"
            onClick={() => setGrid(emptyGrid())}
            className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]"
          >
            <ResetIcon aria-hidden="true" className="h-3.5 w-3.5" /> Clear
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-[var(--text-primary)]">
          <label className="flex min-h-[44px] items-center gap-2">
            <span>BPM <strong className="tabular-nums">{safeBpm}</strong></span>
            <input
              type="range"
              min={60}
              max={180}
              value={safeBpm}
              aria-label="Tempo BPM"
              aria-valuetext={`${safeBpm} BPM`}
              onChange={(e) => setBpm(clampFinite(Number(e.target.value), 60, 180, safeBpm))}
              className="min-h-[44px] w-24 touch-manipulation accent-[#2563EB]"
            />
          </label>
          <label className="flex min-h-[44px] items-center gap-2">
            <span>Swing <strong className="tabular-nums">{safeSwing}%</strong></span>
            <input
              type="range"
              min={0}
              max={35}
              value={safeSwing}
              aria-label="Swing"
              aria-valuetext={`${safeSwing} persen`}
              onChange={(e) => setSwing(clampFinite(Number(e.target.value), 0, 35, safeSwing))}
              className="min-h-[44px] w-20 touch-manipulation accent-[#2563EB]"
            />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {BEAT_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p)}
            className="min-h-[44px] min-w-[44px] touch-manipulation rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent-ink)]"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="min-w-[800px] space-y-2 rounded-2xl border border-[#2C3A52] bg-[#0B1120] p-4 shadow-[var(--shadow-md)]">
          {INSTRUMENTS.map((inst) => (
            <SequencerRow
              key={inst.id}
              inst={inst}
              cells={grid[inst.id]}
              step={step}
              muted={mutes[inst.id]}
              volume={volumes[inst.id]}
              onToggleMute={toggleMute}
              onVolume={setVolume}
              onToggleCell={toggleCell}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
