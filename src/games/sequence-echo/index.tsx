import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import {
  type EchoPhase,
  type PadCountMode,
  appendRandomStep,
  getPadsForMode,
  getStepDurationMs,
  mapKeyToPadId,
} from './logic';

const SLUG = 'sequence-echo';

export default function SequenceEcho() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const spring = resolveTransition(SPRING_SNAPPY, reducedMotion);

  const [mode, setMode] = useState<PadCountMode>(4);
  const [phase, setPhase] = useState<EchoPhase>('idle');
  const [sequence, setSequence] = useState<number[]>([]);
  const [inputIndex, setInputIndex] = useState<number>(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [wrongPad, setWrongPad] = useState<number | null>(null);
  const [expectedPad, setExpectedPad] = useState<number | null>(null);
  const [bestSeq, setBestSeq] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);
  const pads = useMemo(() => getPadsForMode(mode), [mode]);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, delayMs);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const playPadTone = useCallback(
    (padId: number, durationMs: number) => {
      const pad = pads[padId];
      if (!pad) return;
      sound.tone({
        frequency: pad.frequency,
        durationSec: Math.max(0.1, durationMs / 1000),
        volume: 0.16,
        type: 'triangle',
      });
    },
    [pads, sound],
  );

  const playSequence = useCallback(
    (seq: readonly number[]) => {
      clearAllTimers();
      setPhase('playing');
      setInputIndex(0);
      setActivePad(null);
      setWrongPad(null);
      setExpectedPad(null);

      const stepMs = getStepDurationMs(seq.length);
      const litMs = Math.round(stepMs * 0.68);

      seq.forEach((padId, idx) => {
        const startAt = 280 + idx * stepMs;
        schedule(() => {
          setActivePad(padId);
          playPadTone(padId, litMs);
        }, startAt);
        schedule(() => {
          setActivePad((curr) => (curr === padId ? null : curr));
        }, startAt + litMs);
      });

      const doneAt = 280 + seq.length * stepMs + 80;
      schedule(() => {
        setActivePad(null);
        setPhase('input');
      }, doneAt);
    },
    [clearAllTimers, playPadTone, schedule],
  );

  const startGame = useCallback(
    (targetMode: PadCountMode = mode) => {
      clearAllTimers();
      setMode(targetMode);
      setIsNewBest(false);
      setWrongPad(null);
      setExpectedPad(null);
      const firstSeq = appendRandomStep([], targetMode);
      setSequence(firstSeq);
      playSequence(firstSeq);
    },
    [clearAllTimers, mode, playSequence],
  );

  const handlePadPress = useCallback(
    (padId: number) => {
      if (phase !== 'input') return;
      if (padId < 0 || padId >= mode) return;

      const target = sequence[inputIndex];
      setActivePad(padId);
      schedule(() => {
        setActivePad((curr) => (curr === padId ? null : curr));
      }, 170);

      if (padId !== target) {
        clearAllTimers();
        sound.tone({ frequency: 145, endFrequency: 98, durationSec: 0.35, volume: 0.16, type: 'sawtooth' });
        setWrongPad(padId);
        setExpectedPad(target ?? null);
        const completed = Math.max(0, sequence.length - 1);
        const saved = updateBestScore(SLUG, completed, {
          mode: 'higher',
          label: `${completed} langkah`,
        });
        setBestSeq(readBestScore(SLUG)?.value ?? completed);
        setIsNewBest(saved && completed > 0);
        setPhase('gameover');
        return;
      }

      playPadTone(padId, 180);

      if (inputIndex + 1 === sequence.length) {
        setPhase('round-clear');
        const nextSeq = appendRandomStep(sequence, mode);
        setSequence(nextSeq);
        schedule(() => {
          playSequence(nextSeq);
        }, 560);
      } else {
        setInputIndex(inputIndex + 1);
      }
    },
    [clearAllTimers, inputIndex, mode, phase, playPadTone, playSequence, schedule, sequence, sound],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      const mapped = mapKeyToPadId(event.key, mode);
      if (mapped !== null && phase === 'input') {
        event.preventDefault();
        handlePadPress(mapped);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePadPress, mode, phase]);

  const completedSteps = phase === 'gameover' ? Math.max(0, sequence.length - 1) : sequence.length;
  const tempoMs = getStepDurationMs(Math.max(1, sequence.length));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[4px_4px_0px_var(--shadow)]">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">Urutan</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink)]">{sequence.length}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">Tempo</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--accent)]">{tempoMs}ms</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">Terbaik</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink)]">{bestSeq > 0 ? bestSeq : '-'}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border-2 border-[var(--border)] bg-[var(--bg)] p-0.5">
            {([4, 6] as const).map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => {
                  sound.click();
                  clearAllTimers();
                  setMode(count);
                  setSequence([]);
                  setPhase('idle');
                  setWrongPad(null);
                  setExpectedPad(null);
                }}
                className={`min-h-[34px] cursor-pointer rounded-md px-3 text-xs font-bold transition-colors ${
                  mode === count ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'text-[var(--ink)] hover:bg-[var(--surface)]'
                }`}
              >
                {count} Pad
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => startGame(mode)}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border-2 border-[var(--border)] bg-[var(--accent)] px-4 py-1.5 text-sm font-bold text-[var(--accent-ink)] shadow-[3px_3px_0px_var(--shadow)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-hover)] active:translate-x-0.5 active:translate-y-0.5"
          >
            <ResetIcon className="h-4 w-4" />
            {phase === 'idle' ? 'Mulai' : 'Ulangi'}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 shadow-[4px_4px_0px_var(--shadow)] sm:p-6">
        <div className="mb-4 flex items-center justify-between text-xs font-semibold text-[var(--muted)]">
          <span>
            {phase === 'idle' && 'Tekan Mulai untuk mendengarkan urutan nada pertama.'}
            {phase === 'playing' && 'Perhatikan & dengarkan urutan... (input terkunci)'}
            {phase === 'input' && `Giliran Anda: langkah ${inputIndex + 1} dari ${sequence.length}.`}
            {phase === 'round-clear' && 'Benar! Menyiapkan nada berikutnya...'}
            {phase === 'gameover' && 'Urutan salah — pad bergaris putih adalah yang seharusnya.'}
          </span>
          {phase === 'input' && (
            <span className="font-mono tabular-nums text-[var(--accent)]">
              {inputIndex}/{sequence.length}
            </span>
          )}
        </div>

        <div className={`mx-auto grid max-w-[520px] gap-3 sm:gap-4 ${mode === 4 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
          {pads.map((pad) => {
            const isLit = activePad === pad.id;
            const isWrong = wrongPad === pad.id;
            const isExpected = expectedPad === pad.id;
            return (
              <motion.button
                key={pad.id}
                type="button"
                disabled={phase !== 'input'}
                onClick={() => handlePadPress(pad.id)}
                whileTap={phase === 'input' && !reducedMotion ? { scale: 0.95 } : undefined}
                transition={spring}
                style={{
                  backgroundColor: isLit || isExpected ? pad.glowHex : pad.baseHex,
                }}
                aria-label={`Pad ${pad.label} nada ${pad.note}`}
                className={`relative flex min-h-[112px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 text-white transition-all sm:min-h-[136px] ${
                  isExpected
                    ? 'border-white ring-4 ring-[#10B981]'
                    : isWrong
                      ? 'border-[#0F172A] opacity-65 ring-4 ring-[#EF4444]'
                      : isLit
                        ? 'scale-[1.03] border-[#0F172A] shadow-[0_0_24px_rgba(255,255,255,0.55),4px_4px_0px_var(--shadow)]'
                        : 'border-[#0F172A] opacity-90 shadow-[4px_4px_0px_var(--shadow)] hover:opacity-100'
                } disabled:cursor-default`}
              >
                <span className="font-display text-xl font-bold drop-shadow-sm">{pad.note}</span>
                <span className="mt-1 rounded bg-black/25 px-2 py-0.5 font-mono text-xs font-semibold">
                  {pad.keyHint}
                  {mode === 4 && pad.altKey ? ` / ${pad.altKey.toUpperCase()}` : ''}
                </span>
              </motion.button>
            );
          })}
        </div>

        {phase === 'gameover' && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={spring}
            className="mx-auto mt-6 max-w-md rounded-xl border-2 border-[var(--border)] bg-[var(--bg)] p-4 text-center"
          >
            <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--ink)]">
              <TrophyIcon className="h-5 w-5 text-[var(--accent)]" />
              {isNewBest ? 'Rekor Urutan Baru!' : 'Permainan Selesai'}
            </div>
            <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[var(--accent)]">
              {completedSteps} langkah benar
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Mode {mode} Pad · Rekor tersimpan: <strong className="font-mono">{bestSeq}</strong>
            </p>
            <button
              type="button"
              onClick={() => startGame(mode)}
              className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border-2 border-[var(--border)] bg-[var(--accent)] px-5 py-2 text-sm font-bold text-[var(--accent-ink)] shadow-[3px_3px_0px_var(--shadow)] hover:bg-[var(--accent-hover)]"
            >
              <ResetIcon className="h-4 w-4" />
              Coba Lagi
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
