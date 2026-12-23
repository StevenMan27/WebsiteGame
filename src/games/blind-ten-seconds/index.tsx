import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { resolveTransition, SPRING_BOUNCY } from '../../engine/motionPresets';
import { useAppContext } from '../../app/components/AppContext';
import { TargetSelector } from './TargetSelector';
import { ClockHistory } from './ClockHistory';
import {
  AUTO_STOP_MULTIPLIER,
  BEST_DELTAS_KEY,
  computeFogOpacity,
  DEBOUNCE_MS,
  evaluateAttempt,
  formatDeltaMs,
  formatStopwatch,
  MAX_HISTORY,
  validateBestDeltas,
  type BestDeltaMap,
  type ClockAttempt,
  type Phase,
  type TargetSeconds,
} from './logic';

export default function BlindTenSecondsGame() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [targetSec, setTargetSec] = useState<TargetSeconds>(10);
  const [phase, setPhase] = useState<Phase>('idle');
  const [lastAttempt, setLastAttempt] = useState<ClockAttempt | null>(null);
  const [history, setHistory] = useState<ClockAttempt[]>([]);
  const [isNewBest, setIsNewBest] = useState(false);
  const [fogClosed, setFogClosed] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [bestDeltas, setBestDeltas] = useStorageState<BestDeltaMap>(
    BEST_DELTAS_KEY,
    {},
    validateBestDeltas
  );

  const startTimeRef = useRef(0);
  const lastActionRef = useRef(0);
  const hiddenAtRef = useRef(0);
  const attemptIdRef = useRef(1);
  const poolRef = useRef<ParticlePool | null>(null);
  const clockRef = useRef<HTMLSpanElement | null>(null);
  const fogRef = useRef<HTMLDivElement | null>(null);
  if (!poolRef.current) poolRef.current = new ParticlePool(80);
  const { canvasRef, metrics, clear, getContext } = useCanvas();

  const attachClock = useCallback((node: HTMLSpanElement | null): void => {
    clockRef.current = node;
  }, []);

  const attachFog = useCallback((node: HTMLDivElement | null): void => {
    fogRef.current = node;
  }, []);

  const stopRun = useCallback(
    (autoStopped = false): void => {
      const now = performance.now();
      const measured = autoStopped ? targetSec * 1000 * AUTO_STOP_MULTIPLIER : now - startTimeRef.current;
      const result = evaluateAttempt(attemptIdRef.current++, targetSec, measured, autoStopped);
      setLastAttempt(result);
      setPhase('revealed');
      setFogClosed(false);
      setHistory((prev) => [result, ...prev].slice(0, MAX_HISTORY));
      setAnnouncement(
        `Selesai. Waktu ${formatStopwatch(result.actualMs)} detik. Selisih ${formatDeltaMs(result.deltaMs)}. ${result.grade}.`
      );

      if (!autoStopped) {
        const roundedDelta = Math.round(result.absDeltaMs);
        const currentBest = bestDeltas[targetSec];
        const improved = currentBest === undefined || roundedDelta < currentBest;
        setIsNewBest(improved);
        if (improved) {
          setBestDeltas((prev) => ({ ...prev, [targetSec]: roundedDelta }));
        }
        updateBestScore('blind-ten-seconds', roundedDelta, {
          mode: 'lower',
          label: `±${roundedDelta} ms`,
        });

        if (result.absDeltaMs <= 50) {
          sound.milestone();
          if (!reducedMotion && metrics.width > 0) {
            poolRef.current?.confettiBurst(metrics.width * 0.5, metrics.height * 0.45, 36);
          }
        } else {
          sound.success();
        }
      } else {
        setIsNewBest(false);
        sound.error();
      }
    },
    [targetSec, bestDeltas, setBestDeltas, sound, reducedMotion, metrics.width, metrics.height]
  );

  const handlePrimaryAction = useCallback((): void => {
    const now = performance.now();
    if (now - lastActionRef.current < DEBOUNCE_MS) return;
    lastActionRef.current = now;

    if (phase === 'running') {
      stopRun(false);
    } else {
      startTimeRef.current = now;
      setLastAttempt(null);
      setIsNewBest(false);
      setFogClosed(false);
      setPhase('running');
      setAnnouncement(`Timer ${targetSec} detik dimulai. Tekan Space atau tombol Stop saat merasa tepat.`);
      sound.click();
    }
  }, [phase, targetSec, stopRun, sound]);

  const handleSelectTarget = (next: TargetSeconds): void => {
    if (phase === 'running') return;
    setTargetSec(next);
    setPhase('idle');
    setLastAttempt(null);
    setIsNewBest(false);
    setFogClosed(false);
    sound.click();
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;
      if (event.code === 'Space') {
        event.preventDefault();
        if (!event.repeat) handlePrimaryAction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePrimaryAction]);

  const handleVisibilityPause = useCallback(
    (hidden: boolean): void => {
      if (hidden) {
        hiddenAtRef.current = performance.now();
        return;
      }
      if (hiddenAtRef.current > 0) {
        if (phase === 'running') {
          startTimeRef.current += performance.now() - hiddenAtRef.current;
        }
        hiddenAtRef.current = 0;
      }
    },
    [phase]
  );

  const tick = useCallback(
    (dt: number): void => {
      if (document.hidden) return;
      if (phase === 'running') {
        const measured = performance.now() - startTimeRef.current;
        if (measured >= targetSec * 1000 * AUTO_STOP_MULTIPLIER) {
          stopRun(true);
        } else {
          const fog = computeFogOpacity(measured, targetSec);
          const hiddenNow = fog >= 0.99;
          if (clockRef.current) {
            clockRef.current.textContent = hiddenNow ? '??.???' : formatStopwatch(measured);
          }
          if (fogRef.current) {
            fogRef.current.style.opacity = hiddenNow ? '0' : String(fog * 0.92);
          }
          if (hiddenNow !== fogClosed) {
            setFogClosed(hiddenNow);
            if (hiddenNow) {
              setAnnouncement('Angka tertutup. Tekan Stop tepat saat merasa waktunya.');
            }
          }
        }
      }
      const ctx = getContext();
      if (ctx && poolRef.current) {
        poolRef.current.update(dt);
        clear();
        poolRef.current.render(ctx);
      }
    },
    [phase, targetSec, fogClosed, stopRun, getContext, clear]
  );

  useGameLoop(tick, { onVisibilityPause: handleVisibilityPause });

  const displayClock = phase === 'revealed' && lastAttempt
    ? formatStopwatch(lastAttempt.actualMs)
    : formatStopwatch(0);
  const currentBest = bestDeltas[targetSec];

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </p>

      <TargetSelector
        targetSec={targetSec}
        phase={phase}
        bestMs={currentBest}
        onSelect={handleSelectTarget}
      />

      <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-6 sm:p-10 text-center space-y-6">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-2">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            {phase === 'idle' && `Target tepat di ${targetSec}.000 detik. Angka tertutup pada ${(targetSec * 0.3).toFixed(1)}s.`}
            {phase === 'running' && (fogClosed ? 'Angka tertutup! Tekan Stop tepat saat merasa waktunya.' : 'Fokus pada ritme detiknya...')}
            {phase === 'revealed' && lastAttempt?.grade}
          </p>

          <motion.div
            key={phase === 'revealed' ? `rev-${lastAttempt?.id}` : phase}
            initial={phase === 'revealed' && !reducedMotion ? { scale: 0.92, opacity: 0.4 } : false}
            animate={{ scale: 1, opacity: 1 }}
            transition={resolveTransition(SPRING_BOUNCY, reducedMotion)}
            className="relative inline-block px-6 py-4 rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[#0F172A] text-[#F8FAFC] min-w-[230px] sm:min-w-[290px]"
          >
            <span
              ref={attachClock}
              className="font-mono text-4xl sm:text-6xl font-bold tabular-nums tracking-tight"
            >
              {phase === 'running' ? null : displayClock}
            </span>
            {phase === 'running' && (
              <div
                ref={attachFog}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="absolute inset-0 rounded-[10px] bg-[#1E293B] pointer-events-none"
              />
            )}
          </motion.div>

          {phase === 'revealed' && lastAttempt && (
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
              <span
                className={`px-3 py-1 rounded-[var(--radius-badge)] border border-[var(--border-strong)] font-mono text-sm font-bold tabular-nums ${
                  lastAttempt.absDeltaMs <= 50
                    ? 'bg-[var(--status-success-solid)] text-[var(--status-solid-ink)]'
                    : lastAttempt.absDeltaMs <= 200
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                Selisih: {formatDeltaMs(lastAttempt.deltaMs)}
              </span>
              {isNewBest && (
                <span className="px-2.5 py-1 rounded-[var(--radius-badge)] border border-[#0F172A] bg-[#F59E0B] text-[#0F172A] font-mono text-xs font-bold">
                  NEW BEST!
                </span>
              )}
            </div>
          )}
        </div>

        <div className="relative z-10">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className={`tactile-btn min-w-[200px] min-h-[44px] touch-manipulation px-8 py-3 text-lg font-bold transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${
              phase === 'running'
                ? 'bg-[var(--status-danger-solid)] text-[var(--status-solid-ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:brightness-95'
                : 'bg-[var(--accent)] text-[var(--accent-ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]'
            }`}
          >
            {phase === 'running' ? 'STOP (Space)' : phase === 'revealed' ? 'Coba Lagi' : 'Mulai (Space)'}
          </button>
        </div>
      </div>

      <ClockHistory history={history} />
    </div>
  );
}
