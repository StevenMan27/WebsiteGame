import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { SPRING_SNAPPY, SPRING_TACTILE_PAD, TRANSITION_FAST, resolveTransition } from '../../engine/motionPresets';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import EchoControls, { type EchoMetric } from './EchoControls';
import EchoPadGrid, { type PadPulse } from './EchoPadGrid';
import EchoGameOverPanel from './EchoGameOverPanel';
import {
  type EchoPhase,
  type PadCountMode,
  appendRandomStep,
  getPadsForMode,
  getStepDurationMs,
  mapKeyToPadId,
  getStatusText,
} from './logic';

const SLUG = 'sequence-echo';
const EASE_OUT: readonly [number, number, number, number] = [0.22, 1, 0.36, 1];
const SHAKE_FRAMES = [0, -7, 6, -4, 2, 0];

export default function SequenceEcho() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const panelSpring = resolveTransition(SPRING_SNAPPY, reducedMotion);
  const padSpring = resolveTransition(SPRING_TACTILE_PAD, reducedMotion);
  const pulseTransition = resolveTransition(TRANSITION_FAST, reducedMotion);
  const shakeTransition = resolveTransition({ duration: 0.28, ease: EASE_OUT }, reducedMotion);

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
  const metrics: readonly EchoMetric[] = [
    { label: 'Urutan', value: String(shownSteps), accent: false },
    { label: 'Tempo', value: `${tempoMs}ms`, accent: true },
    { label: 'Terbaik', value: bestSeq > 0 ? String(bestSeq) : '-', accent: false },
  ];

  return (
    <div className="space-y-4">
      <EchoControls
        mode={mode}
        phase={phase}
        pausedByHidden={pausedByHidden}
        metrics={metrics}
        onSwitchMode={switchMode}
        onPrimary={() => (pausedByHidden && sequence.length > 0 ? playSequence(sequence) : startGame(mode))}
      />

      <motion.div
        key={shakeSeq}
        initial={false}
        animate={shakeSeq > 0 && !reducedMotion ? { x: SHAKE_FRAMES } : { x: 0 }}
        transition={shakeTransition}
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
              transition={pulseTransition}
              className="pointer-events-none mx-auto mb-3 w-fit rounded-full bg-[#065F46] px-3.5 py-1 text-xs font-semibold text-[#ECFDF5] shadow-[var(--shadow-sm)]"
            >Ronde {clearBurst} selesai</motion.div>
          )}
        </AnimatePresence>

        <EchoPadGrid
          mode={mode}
          pads={pads}
          phase={phase}
          activePad={activePad}
          wrongPad={wrongPad}
          expectedPad={expectedPad}
          clearBurst={clearBurst}
          pulses={pulses}
          reducedMotion={reducedMotion}
          padSpring={padSpring}
          pulseTransition={pulseTransition}
          onPadPress={handlePadPress}
        />

        <EchoGameOverPanel
          open={phase === 'gameover'}
          reducedMotion={reducedMotion}
          isNewBest={isNewBest}
          mode={mode}
          completedSteps={completedSteps}
          bestSeq={bestSeq}
          panelSpring={panelSpring}
          onRetry={() => startGame(mode)}
        />
      </motion.div>
    </div>
  );
}
