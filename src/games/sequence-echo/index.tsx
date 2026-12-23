import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
const EASE_OUT: readonly [number, number, number, number] = [0.22, 1, 0.36, 1];
const PAD_SPRING = { type: 'spring', stiffness: 540, damping: 28, mass: 0.65 } as const;
const PAD_GRADIENT =
  'linear-gradient(162deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.04) 44%, rgba(2,6,23,0.26) 100%)';
const DECK_SHADOW =
  'inset 0 2px 8px rgba(15,23,42,0.12), inset 0 -1px 0 rgba(255,255,255,0.08)';
const PAD_REST_SHADOW =
  'inset 0 1px 0 rgba(255,255,255,0.38), inset 0 -4px 0 rgba(2,6,23,0.3), 0 8px 18px rgba(15,23,42,0.2)';
const PRIMARY_BTN =
  'inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-xl border border-transparent bg-[var(--accent)] text-sm font-semibold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-px [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[var(--shadow-md)]';
const PAD_CLS =
  'relative flex min-h-[118px] select-none touch-manipulation flex-col items-center justify-center overflow-hidden rounded-2xl border text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed sm:min-h-[140px]';

interface PadPulse {
  padId: number;
  seq: number;
  color: string;
}

function getStatusText(phase: EchoPhase, idx: number, total: number, paused: boolean): string {
  if (paused) return 'Urutan dijeda karena tab tidak aktif. Tekan Lanjutkan untuk memutar ulang.';
  if (phase === 'idle') return 'Tekan Mulai untuk mendengarkan urutan nada pertama.';
  if (phase === 'playing') return 'Perhatikan dan dengarkan urutan. Input dikunci sementara.';
  if (phase === 'input') return `Giliran Anda: langkah ${idx + 1} dari ${total}.`;
  if (phase === 'round-clear') return 'Tepat. Bersiap ke urutan berikutnya.';
  return 'Urutan salah. Pad bertanda Benar adalah langkah yang seharusnya.';
}

export default function SequenceEcho() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const panelSpring = resolveTransition(SPRING_SNAPPY, reducedMotion);
  const padSpring = reducedMotion ? { duration: 0.01 } : PAD_SPRING;

  const [mode, setMode] = useState<PadCountMode>(4);
  const [phase, setPhase] = useState<EchoPhase>('idle');
  const [sequence, setSequence] = useState<number[]>([]);
  const [inputIndex, setInputIndex] = useState(0);
  const [playbackStep, setPlaybackStep] = useState(-1);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [wrongPad, setWrongPad] = useState<number | null>(null);
  const [expectedPad, setExpectedPad] = useState<number | null>(null);
  const [bestSeq, setBestSeq] = useState(() => readBestScore(SLUG)?.value ?? 0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [pulses, setPulses] = useState<PadPulse[]>([]);
  const [shakeSeq, setShakeSeq] = useState(0);
  const [clearBurst, setClearBurst] = useState(0);
  const [pausedByHidden, setPausedByHidden] = useState(false);

  const timersRef = useRef<number[]>([]);
  const pulseSeqRef = useRef(0);
  const activeTokenRef = useRef(0);
  const pads = useMemo(() => getPadsForMode(mode), [mode]);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
    activeTokenRef.current += 1;
  }, []);

  const schedule = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, delayMs);
    timersRef.current.push(id);
  }, []);

  useEffect(() => () => clearAllTimers(), [clearAllTimers]);

  const resetVisuals = useCallback(() => {
    setPlaybackStep(-1);
    setActivePad(null);
    setWrongPad(null);
    setExpectedPad(null);
    setPausedByHidden(false);
    setClearBurst(0);
    setPulses([]);
  }, []);

  const spawnPulse = useCallback((padId: number, color: string) => {
    pulseSeqRef.current += 1;
    const seq = pulseSeqRef.current;
    setPulses((curr) => [...curr.slice(-3), { padId, seq, color }]);
    schedule(() => setPulses((curr) => curr.filter((p) => p.seq !== seq)), 440);
  }, [schedule]);

  const firePad = useCallback((padId: number, durationMs: number) => {
    const pad = pads[padId];
    if (!pad) return;
    // Token prevents an earlier timer from dimming a rapid re-press on the same pad.
    activeTokenRef.current += 1;
    const token = activeTokenRef.current;
    const dur = Math.max(0.11, durationMs / 1000);
    setActivePad(padId);
    spawnPulse(padId, pad.glowHex);
    sound.tone({ frequency: pad.frequency, durationSec: dur, volume: 0.16, type: 'triangle' });
    sound.tone({ frequency: pad.frequency * 2, durationSec: dur * 0.72, volume: 0.045, type: 'sine' });
    schedule(() => {
      if (activeTokenRef.current === token) setActivePad(null);
    }, durationMs);
  }, [pads, schedule, sound, spawnPulse]);

  const playSequence = useCallback((seq: readonly number[]) => {
    clearAllTimers();
    resetVisuals();
    setPhase('playing');
    setInputIndex(0);
    const stepMs = getStepDurationMs(seq.length);
    // Keep at least 55ms dark gap so repeated steps on the same pad stay legible.
    const litMs = Math.min(Math.round(stepMs * 0.62), Math.max(80, stepMs - 55));
    seq.forEach((padId, idx) => schedule(() => {
      setPlaybackStep(idx);
      firePad(padId, litMs);
    }, 260 + idx * stepMs));
    schedule(() => {
      setActivePad(null);
      setPlaybackStep(-1);
      setPhase('input');
    }, 260 + seq.length * stepMs + 90);
  }, [clearAllTimers, firePad, resetVisuals, schedule]);

  useEffect(() => {
    const onVisibility = () => {
      if (!document.hidden || (phase !== 'playing' && phase !== 'round-clear')) return;
      clearAllTimers();
      setActivePad(null);
      setPlaybackStep(-1);
      setClearBurst(0);
      setPausedByHidden(true);
      setPhase('idle');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [clearAllTimers, phase]);

  const startGame = useCallback((targetMode: PadCountMode = mode) => {
    clearAllTimers();
    resetVisuals();
    setMode(targetMode);
    setIsNewBest(false);
    const firstSeq = appendRandomStep([], targetMode);
    setSequence(firstSeq);
    playSequence(firstSeq);
  }, [clearAllTimers, mode, playSequence, resetVisuals]);

  const switchMode = useCallback((count: PadCountMode) => {
    sound.click();
    clearAllTimers();
    resetVisuals();
    setMode(count);
    setSequence([]);
    setPhase('idle');
  }, [clearAllTimers, resetVisuals, sound]);

  const handlePadPress = useCallback((padId: number) => {
    if (phase !== 'input' || padId < 0 || padId >= mode) return;
    const target = sequence[inputIndex];
    if (padId !== target) {
      clearAllTimers();
      const token = activeTokenRef.current;
      setActivePad(padId);
      setWrongPad(padId);
      setExpectedPad(target ?? null);
      setShakeSeq((n) => n + 1);
      spawnPulse(padId, '#EF4444');
      sound.tone({ frequency: 148, endFrequency: 92, durationSec: 0.34, volume: 0.16, type: 'sawtooth' });
      schedule(() => {
        if (activeTokenRef.current === token) setActivePad(null);
      }, 210);
      const completed = Math.max(0, sequence.length - 1);
      const saved = updateBestScore(SLUG, completed, { mode: 'higher', label: `${completed} langkah` });
      setBestSeq(readBestScore(SLUG)?.value ?? completed);
      setIsNewBest(saved && completed > 0);
      setPhase('gameover');
      return;
    }
    firePad(padId, 175);
    if (inputIndex + 1 === sequence.length) {
      const clearedLen = sequence.length;
      const nextSeq = appendRandomStep(sequence, mode);
      setPhase('round-clear');
      setInputIndex(clearedLen);
      setClearBurst(clearedLen);
      setSequence(nextSeq);
      schedule(() => sound.tone({ frequency: 523.25, durationSec: 0.14, volume: 0.08, type: 'triangle' }), 150);
      schedule(() => sound.tone({ frequency: 659.25, durationSec: 0.16, volume: 0.09, type: 'triangle' }), 220);
      schedule(() => sound.tone({ frequency: 783.99, durationSec: 0.24, volume: 0.09, type: 'sine' }), 290);
      schedule(() => { setClearBurst(0); playSequence(nextSeq); }, 720);
    } else {
      setInputIndex(inputIndex + 1);
    }
  }, [clearAllTimers, firePad, inputIndex, mode, phase, playSequence, schedule, sequence, sound, spawnPulse]);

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

  const shownSteps = phase === 'round-clear' ? clearBurst : sequence.length;
  const completedSteps = phase === 'gameover' ? Math.max(0, sequence.length - 1) : shownSteps;
  const tempoMs = getStepDurationMs(Math.max(1, sequence.length));
  const statusText = getStatusText(phase, inputIndex, sequence.length, pausedByHidden);
  const metrics = [
    { label: 'Urutan', value: String(shownSteps), accent: false },
    { label: 'Tempo', value: `${tempoMs}ms`, accent: true },
    { label: 'Terbaik', value: bestSeq > 0 ? String(bestSeq) : '-', accent: false },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center gap-5">
          {metrics.map((item) => (
            <div key={item.label}>
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">{item.label}</span>
              <span className={`font-mono text-xl font-bold tabular-nums ${item.accent ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'}`}>{item.value}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Pilih jumlah pad" className="inline-flex rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-1">
            {([4, 6] as const).map((count) => (
              <button
                key={count}
                type="button"
                aria-pressed={mode === count}
                onClick={() => switchMode(count)}
                className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-lg px-3.5 text-xs font-semibold transition-[background-color,color,box-shadow] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${
                  mode === count ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-sm)]' : 'text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]'
                }`}
              >{count} Pad</button>
            ))}
          </div>
          <button type="button" onClick={() => (pausedByHidden && sequence.length > 0 ? playSequence(sequence) : startGame(mode))} className={`${PRIMARY_BTN} px-4 py-2`}>
            <ResetIcon className="h-4 w-4" />{pausedByHidden ? 'Lanjutkan' : phase === 'idle' ? 'Mulai' : 'Ulangi'}
          </button>
        </div>
      </div>

      <motion.div
        key={shakeSeq}
        initial={false}
        animate={shakeSeq > 0 && !reducedMotion ? { x: [0, -7, 6, -4, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.28, ease: EASE_OUT }}
        className="relative rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-md)] sm:p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--text-secondary)]">
          <span aria-live="polite">{statusText}</span>
          <div className="flex items-center gap-2">
            {shownSteps > 0 && (
              <div aria-hidden="true" className="flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2 py-1.5">
                {Array.from({ length: Math.min(shownSteps, 12) }).map((_, i) => {
                  const done = phase === 'round-clear' || ((phase === 'input' || phase === 'gameover') && i < inputIndex);
                  const active = (phase === 'playing' && i === playbackStep) || (phase === 'input' && i === inputIndex);
                  const missed = phase === 'gameover' && i === inputIndex;
                  const ledCls = missed ? 'bg-[#B91C1C]' : done ? 'bg-[#047857]' : active ? 'bg-[var(--accent)]' : 'bg-[var(--text-muted)]/55';
                  return <motion.span key={i} animate={!reducedMotion && active ? { scale: 1.24 } : { scale: 1 }} transition={padSpring} className={`h-2 w-2.5 rounded-full transition-colors duration-150 ${ledCls}`} />;
                })}
                {shownSteps > 12 && <span className="ml-1 font-mono text-[10px] font-semibold tabular-nums text-[var(--text-primary)]">+{shownSteps - 12}</span>}
              </div>
            )}
            {(phase === 'input' || phase === 'round-clear') && (
              <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-[var(--accent-soft-ink)]">{inputIndex}/{shownSteps}</span>
            )}
          </div>
        </div>

        <AnimatePresence>
          {clearBurst > 0 && (
            <motion.div
              key={`burst-${clearBurst}`}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
              className="pointer-events-none mx-auto mb-3 w-fit rounded-full bg-[#065F46] px-3.5 py-1 text-xs font-semibold text-[#ECFDF5] shadow-[var(--shadow-sm)]"
            >Ronde {clearBurst} selesai</motion.div>
          )}
        </AnimatePresence>

        <div style={{ boxShadow: DECK_SHADOW }} className={`mx-auto grid max-w-[560px] gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-3 sm:gap-4 sm:p-4 ${mode === 4 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
          {pads.map((pad) => {
            const isLit = activePad === pad.id;
            const isWrong = wrongPad === pad.id;
            const isExpected = expectedPad === pad.id;
            const isWave = clearBurst > 0;
            const padShadow = isLit
              ? `inset 0 1px 0 rgba(255,255,255,0.52), inset 0 -1px 0 rgba(2,6,23,0.22), 0 0 0 2px rgba(255,255,255,0.9), 0 0 28px ${pad.glowHex}, 0 3px 10px rgba(15,23,42,0.2)`
              : PAD_REST_SHADOW;
            const ringCls = isExpected
              ? 'border-white ring-2 ring-[#047857] ring-offset-2 ring-offset-[var(--bg-subtle)]'
              : isWrong
                ? 'border-dashed border-white opacity-80 ring-2 ring-[#B91C1C] ring-offset-2 ring-offset-[var(--bg-subtle)]'
                : isLit || isWave ? 'border-white/85' : 'border-white/25 opacity-95 [@media(hover:hover)_and_(pointer:fine)]:enabled:hover:opacity-100';
            const padPulses = reducedMotion ? [] : pulses.filter((p) => p.padId === pad.id);
            return (
              <motion.button
                key={pad.id}
                type="button"
                disabled={phase !== 'input'}
                onPointerDown={(e) => { if (e.pointerType !== 'mouse' || e.button === 0) handlePadPress(pad.id); }}
                onClick={(e) => { if (e.detail === 0) handlePadPress(pad.id); }}
                animate={reducedMotion ? undefined : { y: isLit ? 3 : 0, scale: isLit ? 0.965 : isWave ? 1.02 : 1 }}
                transition={padSpring}
                style={{ backgroundColor: isLit || isExpected || isWave ? pad.glowHex : pad.baseHex, backgroundImage: PAD_GRADIENT, boxShadow: padShadow }}
                aria-label={`Pad ${pad.label} nada ${pad.note}${isExpected ? ', langkah yang benar' : isWrong ? ', langkah yang salah' : ''}`}
                className={`${PAD_CLS} ${ringCls}`}
              >
                {padPulses.map((p) => (
                  <motion.span key={p.seq} aria-hidden="true" initial={{ scale: 0.55, opacity: 0.72 }} animate={{ scale: 1.9, opacity: 0 }} transition={{ duration: 0.42, ease: EASE_OUT }} style={{ boxShadow: `0 0 0 2px ${p.color}` }} className="pointer-events-none absolute h-20 w-20 rounded-full" />
                ))}
                {(isExpected || isWrong) && <span className={`absolute right-2.5 top-2.5 z-10 rounded-md px-2 py-0.5 text-[11px] font-semibold text-white ${isExpected ? 'bg-[#047857]' : 'bg-[#B91C1C]'}`}>{isExpected ? 'Benar' : 'Salah'}</span>}
                {/* Scrim keeps text contrast >= 8.5:1 across all pad hues */}
                <span className="relative z-10 rounded-lg bg-slate-950/72 px-3 py-1 font-display text-xl font-bold tracking-tight text-white">{pad.note}</span>
                <span className="relative z-10 mt-1.5 rounded-md bg-slate-950/72 px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-white">{pad.keyHint}{mode === 4 && pad.altKey ? ` / ${pad.altKey.toUpperCase()}` : ''}</span>
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {phase === 'gameover' && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6 }}
              transition={panelSpring}
              className="mx-auto mt-6 max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-5 text-center shadow-[var(--shadow-sm)]"
            >
              <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--text-primary)]"><TrophyIcon className="h-5 w-5 text-[var(--accent)]" />{isNewBest ? 'Rekor Urutan Baru' : 'Permainan Selesai'}</div>
              <p className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-[var(--accent)]">{completedSteps} langkah benar</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">Mode {mode} Pad · Rekor tersimpan: <strong className="font-mono tabular-nums text-[var(--text-primary)]">{bestSeq}</strong></p>
              <button type="button" onClick={() => startGame(mode)} className={`${PRIMARY_BTN} mt-4 px-5 py-2.5`}><ResetIcon className="h-4 w-4" />Coba Lagi</button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
