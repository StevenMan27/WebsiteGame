import { useCallback, useEffect, useRef, useState } from 'react';
import { updateBestScore } from '../../engine/useStorage';
import { OscilloscopeCanvas } from './OscilloscopeCanvas';
import { PIANO_KEYS, SynthLabEngine } from './synthLab';
import type { WaveShape } from './synthLab';

const SLUG = 'sound-wave-lab';
const WAVES: readonly { id: WaveShape; label: string }[] = [
  { id: 'sine', label: 'Sine' },
  { id: 'square', label: 'Square' },
  { id: 'sawtooth', label: 'Sawtooth' },
  { id: 'triangle', label: 'Triangle' },
];

export default function SoundWaveLab() {
  const engineRef = useRef<SynthLabEngine | null>(null);
  const [wave, setWave] = useState<WaveShape>('sine');
  const [octave, setOctave] = useState<number>(4);
  const [detune, setDetune] = useState<number>(0);
  const [cutoff, setCutoff] = useState<number>(3200);
  const [pressed, setPressed] = useState<Set<string>>(new Set());
  const [notesPlayed, setNotesPlayed] = useState<number>(0);
  const notesPlayedRef = useRef<number>(0);

  useEffect(() => {
    const engine = new SynthLabEngine();
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setParams({ wave, octave, detune, cutoffHz: cutoff });
  }, [wave, octave, detune, cutoff]);

  const releaseAllNotes = useCallback(() => {
    engineRef.current?.releaseAll();
    setPressed((prev) => (prev.size === 0 ? prev : new Set()));
  }, []);

  useEffect(() => {
    const onVisibility = (): void => {
      const hidden = document.hidden;
      engineRef.current?.setHidden(hidden);
      if (hidden) setPressed((prev) => (prev.size === 0 ? prev : new Set()));
    };
    const onBlur = (): void => releaseAllNotes();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
    };
  }, [releaseAllNotes]);

  const startNote = useCallback((noteId: string, semitone: number) => {
    if (document.hidden) return;
    const started = engineRef.current?.noteOn(noteId, semitone) ?? false;
    if (!started) return;
    notesPlayedRef.current += 1;
    updateBestScore(SLUG, notesPlayedRef.current);
    setNotesPlayed(notesPlayedRef.current);
    setPressed((prev) => {
      if (prev.has(noteId)) return prev;
      const next = new Set(prev);
      next.add(noteId);
      return next;
    });
  }, []);

  const stopNote = useCallback((noteId: string) => {
    engineRef.current?.noteOff(noteId);
    setPressed((prev) => {
      if (!prev.has(noteId)) return prev;
      const next = new Set(prev);
      next.delete(noteId);
      return next;
    });
  }, []);

  useEffect(() => {
    const keyMap = new Map(PIANO_KEYS.map((k) => [k.keyChar, k]));
    const onDown = (e: KeyboardEvent): void => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const def = keyMap.get(e.key.toLowerCase());
      if (!def) return;
      startNote(def.note, def.semitone);
    };
    const onUp = (e: KeyboardEvent): void => {
      const def = keyMap.get(e.key.toLowerCase());
      if (!def) return;
      stopNote(def.note);
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [startNote, stopNote]);

  const getAnalyser = useCallback(() => engineRef.current?.getAnalyser() ?? null, []);
  const whites = PIANO_KEYS.filter((k) => !k.isBlack);
  const blacks = PIANO_KEYS.filter((k) => k.isBlack);

  // Black key left% offsets across 8 white keys
  const blackOffsetPct: Record<string, number> = {
    'C#': 8.5, 'D#': 21.0, 'F#': 46.0, 'G#': 58.5, 'A#': 71.0,
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <OscilloscopeCanvas getAnalyser={getAnalyser} />

      <section className="grid grid-cols-1 gap-4 border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)] md:grid-cols-2">
        <div className="space-y-2">
          <p className="font-mono text-xs font-bold uppercase text-[var(--muted)]">Bentuk Gelombang</p>
          <div className="grid grid-cols-2 gap-2">
            {WAVES.map((w) => (
              <button
                key={w.id}
                type="button"
                aria-pressed={wave === w.id}
                onClick={() => setWave(w.id)}
                className={`min-h-[44px] touch-manipulation cursor-pointer border border-[var(--border)] py-2 font-mono text-xs font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent)] ${
                  wave === w.id ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--bg)] text-[var(--ink)]'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 font-mono text-xs text-[var(--ink)]">
          <label className="block">
            <div className="flex justify-between"><span>Oktaf</span><strong>C{octave}</strong></div>
            <input type="range" min={2} max={6} value={octave} aria-label="Oktaf" onChange={(e) => setOctave(Number(e.target.value))} className="min-h-[44px] w-full cursor-pointer touch-manipulation accent-[#2563EB]" />
          </label>
          <label className="block">
            <div className="flex justify-between"><span>Detune</span><strong>{detune} cent</strong></div>
            <input type="range" min={-50} max={50} value={detune} aria-label="Detune dalam cent" onChange={(e) => setDetune(Number(e.target.value))} className="min-h-[44px] w-full cursor-pointer touch-manipulation accent-[#2563EB]" />
          </label>
          <label className="block">
            <div className="flex justify-between"><span>Low-Pass Filter</span><strong>{cutoff} Hz</strong></div>
            <input type="range" min={200} max={8000} step={50} value={cutoff} aria-label="Frekuensi low-pass filter" onChange={(e) => setCutoff(Number(e.target.value))} className="min-h-[44px] w-full cursor-pointer touch-manipulation accent-[#2563EB]" />
          </label>
        </div>
      </section>

      <div className="relative h-44 w-full select-none overflow-hidden border border-[var(--border)] bg-[#0F172A] shadow-[var(--shadow-md)]">
        <div className="flex h-full w-full">
          {whites.map((k) => {
            const on = pressed.has(k.note);
            return (
              <button
                key={k.note}
                type="button"
                aria-label={`Tuts ${k.note}`}
                aria-pressed={on}
                onPointerDown={() => startNote(k.note, k.semitone)}
                onPointerUp={() => stopNote(k.note)}
                onPointerLeave={() => stopNote(k.note)}
                onPointerCancel={() => stopNote(k.note)}
                className={`flex min-h-[44px] flex-1 flex-col items-center justify-end border-r border-[#0F172A] pb-3 font-mono text-xs font-bold touch-none last:border-r-0 ${
                  on ? 'bg-[#93C5FD] text-[#0F172A]' : 'bg-white text-[#334155]'
                }`}
              >
                <span>{k.note.replace('+', '')}</span>
                <span className="text-[10px] opacity-60">{k.keyChar.toUpperCase()}</span>
              </button>
            );
          })}
        </div>
        {blacks.map((k) => {
          const on = pressed.has(k.note);
          return (
            <button
              key={k.note}
              type="button"
              aria-label={`Tuts ${k.note}`}
              aria-pressed={on}
              onPointerDown={(e) => { e.stopPropagation(); startNote(k.note, k.semitone); }}
              onPointerUp={() => stopNote(k.note)}
              onPointerLeave={() => stopNote(k.note)}
              onPointerCancel={() => stopNote(k.note)}
              style={{ left: `${blackOffsetPct[k.note] ?? 0}%`, width: '8.5%' }}
              className={`absolute top-0 z-10 flex h-[58%] min-h-[44px] flex-col items-center justify-end border border-[#0F172A] pb-2 font-mono text-[10px] font-bold touch-none ${
                on ? 'bg-[#2563EB] text-white' : 'bg-[#0F172A] text-[#94A3B8]'
              }`}
            >
              {k.keyChar.toUpperCase()}
            </button>
          );
        })}
      </div>
      <p className="text-center font-mono text-xs text-[var(--muted)]">
        Keyboard: A W S E D F T G Y H U J K (C{octave}:C{octave + 1}).
      </p>
      <p className="sr-only" aria-live="polite">
        {pressed.size > 0 ? `Nada aktif: ${Array.from(pressed).join(', ')}` : `Nada dimainkan: ${notesPlayed}`}
      </p>
    </div>
  );
}
