import { useCallback, useEffect, useRef, useState } from 'react';
import { ResetIcon } from '../../app/components/Icons';
import { updateBestScore } from '../../engine/useStorage';
import { BEAT_PRESETS, INSTRUMENTS, STEPS, emptyGrid } from './presets';
import type { BeatGrid, BeatPreset, InstrumentId } from './presets';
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

  useEffect(() => {
    const engine = new BeatSequencerEngine();
    engineRef.current = engine;
    const onVis = () => {
      if (document.hidden) {
        engine.stop();
        setPlaying(false);
        setStep(-1);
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
    } else {
      engine.configure({ bpm, swing, grid, mutes, volumes });
      engine.start((s) => setStep(s));
      setPlaying(true);
    }
  }, [bpm, grid, mutes, playing, swing, volumes]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.code === 'Space' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        togglePlay();
      }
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
    setBpm(p.bpm);
    setSwing(p.swing);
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

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            className={`min-h-[44px] touch-manipulation rounded-xl px-5 py-2 font-mono text-sm font-bold shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-150 active:scale-[0.97] ${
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
            className="min-h-[44px] touch-manipulation rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]"
          >
            Randomize
          </button>
          <button
            type="button"
            onClick={() => setGrid(emptyGrid())}
            className="inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]"
          >
            <ResetIcon className="h-3.5 w-3.5" /> Clear
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-[var(--text-primary)]">
          <label className="flex min-h-[44px] items-center gap-2">
            <span>BPM <strong className="tabular-nums">{bpm}</strong></span>
            <input type="range" min={60} max={180} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="w-24 accent-[#2563EB]" />
          </label>
          <label className="flex min-h-[44px] items-center gap-2">
            <span>Swing <strong className="tabular-nums">{swing}%</strong></span>
            <input type="range" min={0} max={35} value={swing} onChange={(e) => setSwing(Number(e.target.value))} className="w-20 accent-[#2563EB]" />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {BEAT_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p)}
            className="min-h-[44px] touch-manipulation rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent-ink)]"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="min-w-[680px] space-y-2 rounded-2xl border border-[#2C3A52] bg-[#0B1120] p-4 shadow-[var(--shadow-md)]">
          {INSTRUMENTS.map((inst) => (
            <div key={inst.id} className="flex items-center gap-2">
              <div className="flex w-44 shrink-0 items-center justify-between gap-2 text-white">
                <span className="font-mono text-xs font-bold">{inst.label}</span>
                <button
                  type="button"
                  aria-pressed={mutes[inst.id]}
                  aria-label={mutes[inst.id] ? `Aktifkan ${inst.label}` : `Bisukan ${inst.label}`}
                  onClick={() => setMutes((m) => ({ ...m, [inst.id]: !m[inst.id] }))}
                  className={`min-h-[32px] min-w-[36px] touch-manipulation rounded-lg border px-1.5 font-mono text-[10px] font-bold transition-colors ${
                    mutes[inst.id] ? 'border-[#EF4444] bg-[#B91C1C] text-white' : 'border-white/25 bg-[#1E293B] text-[#E2E8F0]'
                  }`}
                >
                  {mutes[inst.id] ? 'M' : 'ON'}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={volumes[inst.id]}
                  aria-label={`Volume ${inst.label}`}
                  onChange={(e) => setVolumes((v) => ({ ...v, [inst.id]: Number(e.target.value) }))}
                  className="w-12 accent-[#38BDF8]"
                />
              </div>

              <div className="grid flex-1 grid-cols-16 gap-1">
                {Array.from({ length: STEPS }, (_, i) => {
                  const active = grid[inst.id][i] ?? false;
                  const isPlayhead = step === i;
                  const beatBreak = i % 4 === 0 && i > 0 ? 'ml-1' : '';
                  return (
                    <button
                      key={i}
                      type="button"
                      aria-label={`${inst.label} langkah ${i + 1}${active ? ' aktif' : ''}`}
                      aria-pressed={active}
                      onClick={() => toggleCell(inst.id, i)}
                      style={active ? { backgroundColor: inst.color } : undefined}
                      className={`h-10 touch-manipulation rounded-md border transition-[transform,opacity,border-color] duration-100 ${beatBreak} ${
                        isPlayhead ? 'scale-[1.06] border-white ring-1 ring-white/80' : 'border-[#334155]'
                      } ${active ? 'opacity-100' : i % 4 === 0 ? 'bg-[#1E293B]' : 'bg-[#0F172A]'}`}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
