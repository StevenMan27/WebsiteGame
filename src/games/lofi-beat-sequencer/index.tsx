import { useCallback, useEffect, useRef, useState } from 'react';
import { ResetIcon } from '../../app/components/Icons';
import { updateBestScore } from '../../engine/useStorage';
import { BEAT_PRESETS, INSTRUMENTS, STEPS, emptyGrid } from './presets';
import type { BeatGrid, BeatPreset, InstrumentId } from './presets';
import { BeatSequencerEngine } from './synthEngine';

const SLUG = 'lofi-beat-sequencer';

function cloneGrid(g: BeatGrid): BeatGrid {
  return {
    kick: [...g.kick], snare: [...g.snare], hihat: [...g.hihat],
    clap: [...g.clap], bass: [...g.bass], chord: [...g.chord],
  };
}

export default function LofiBeatSequencer() {
  const engineRef = useRef<BeatSequencerEngine | null>(null);
  const [grid, setGrid] = useState<BeatGrid>(() => cloneGrid(BEAT_PRESETS[0]!.grid));
  const [bpm, setBpm] = useState<number>(BEAT_PRESETS[0]!.bpm);
  const [swing, setSwing] = useState<number>(BEAT_PRESETS[0]!.swing);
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
    return () => {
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
    for (let i = 0; i < STEPS; i++) {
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
      <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-[var(--border)] bg-[var(--surface)] p-3 shadow-[4px_4px_0px_var(--shadow)]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            className={`border-2 border-[var(--border)] px-5 py-2 font-mono text-sm font-extrabold shadow-[3px_3px_0px_var(--shadow)] ${
              playing ? 'bg-[#DC2626] text-white' : 'bg-[var(--accent)] text-[var(--accent-ink)]'
            }`}
          >
            {playing ? 'Stop (Space)' : 'Play (Space)'}
          </button>
          <button type="button" onClick={randomize} className="border-2 border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold text-[var(--ink)]">
            Randomize
          </button>
          <button type="button" onClick={() => setGrid(emptyGrid())} className="flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold text-[var(--ink)]">
            <ResetIcon className="h-3.5 w-3.5" /> Clear
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-[var(--ink)]">
          <label className="flex items-center gap-2">
            <span>BPM <strong>{bpm}</strong></span>
            <input type="range" min={60} max={150} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="w-24 accent-[#2563EB]" />
          </label>
          <label className="flex items-center gap-2">
            <span>Swing <strong>{swing}%</strong></span>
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
            className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--ink)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="min-w-[680px] space-y-2 border-2 border-[var(--border)] bg-[#0B1120] p-4 shadow-[4px_4px_0px_var(--shadow)]">
          {INSTRUMENTS.map((inst) => (
            <div key={inst.id} className="flex items-center gap-2">
              <div className="flex w-36 shrink-0 items-center justify-between gap-1 text-white">
                <span className="font-mono text-xs font-bold">{inst.label}</span>
                <button
                  type="button"
                  aria-pressed={mutes[inst.id]}
                  onClick={() => setMutes((m) => ({ ...m, [inst.id]: !m[inst.id] }))}
                  className={`border px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    mutes[inst.id] ? 'border-[#EF4444] bg-[#DC2626] text-white' : 'border-white/30 bg-[#1E293B] text-[#CBD5E1]'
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
                  className="w-10 accent-[#38BDF8]"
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
                      aria-label={`${inst.label} langkah ${i + 1}`}
                      onClick={() => toggleCell(inst.id, i)}
                      style={active ? { backgroundColor: inst.color } : undefined}
                      className={`h-9 rounded-[3px] border transition-transform ${beatBreak} ${
                        isPlayhead ? 'scale-105 border-white ring-1 ring-white' : 'border-[#334155]'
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
