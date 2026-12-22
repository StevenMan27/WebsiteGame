import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { resolveTransition, SPRING_BOUNCY } from '../../engine/motionPresets';
import { useAppContext } from '../../app/components/AppContext';
import {
  AUTO_STOP_MULTIPLIER,
  BEST_DELTAS_KEY,
  computeFogOpacity,
  DEBOUNCE_MS,
  evaluateAttempt,
  formatDeltaMs,
  formatStopwatch,
  MAX_HISTORY,
  TARGET_OPTIONS,
  validateBestDeltas,
  type BestDeltaMap,
  type ClockAttempt,
  type TargetSeconds,
} from './logic';

type Phase = 'idle' | 'running' | 'revealed';

export default function BlindTenSecondsGame() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [targetSec, setTargetSec] = useState<TargetSeconds>(10);
  const [phase, setPhase] = useState<Phase>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [lastAttempt, setLastAttempt] = useState<ClockAttempt | null>(null);
  const [history, setHistory] = useState<ClockAttempt[]>([]);
  const [isNewBest, setIsNewBest] = useState(false);
  const [bestDeltas, setBestDeltas] = useStorageState<BestDeltaMap>(
    BEST_DELTAS_KEY,
    {},
    validateBestDeltas
  );

  const startTimeRef = useRef(0);
  const lastActionRef = useRef(0);
  const attemptIdRef = useRef(1);
  const poolRef = useRef<ParticlePool | null>(null);
  if (!poolRef.current) poolRef.current = new ParticlePool(80);
  const { canvasRef, metrics, clear, getContext } = useCanvas();

  const stopRun = useCallback(
    (autoStopped = false): void => {
      const now = performance.now();
      const measured = autoStopped ? targetSec * 1000 * AUTO_STOP_MULTIPLIER : now - startTimeRef.current;
      const result = evaluateAttempt(attemptIdRef.current++, targetSec, measured, autoStopped);
      setElapsedMs(result.actualMs);
      setLastAttempt(result);
      setPhase('revealed');
      setHistory((prev) => [result, ...prev].slice(0, MAX_HISTORY));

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
      setElapsedMs(0);
      setLastAttempt(null);
      setIsNewBest(false);
      setPhase('running');
      sound.click();
    }
  }, [phase, stopRun, sound]);

  const handleSelectTarget = (next: TargetSeconds): void => {
    if (phase === 'running') return;
    setTargetSec(next);
    setPhase('idle');
    setElapsedMs(0);
    setLastAttempt(null);
    setIsNewBest(false);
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

  const tick = useCallback(
    (dt: number): void => {
      if (phase === 'running') {
        const measured = performance.now() - startTimeRef.current;
        if (measured >= targetSec * 1000 * AUTO_STOP_MULTIPLIER) {
          stopRun(true);
        } else {
          setElapsedMs(measured);
        }
      }
      const ctx = getContext();
      if (ctx && poolRef.current) {
        poolRef.current.update(dt);
        clear();
        poolRef.current.render(ctx);
      }
    },
    [phase, targetSec, stopRun, getContext, clear]
  );

  useGameLoop(tick);

  const fogOpacity = phase === 'running' ? computeFogOpacity(elapsedMs, targetSec) : 0;
  const displayClock = phase === 'running' && fogOpacity >= 0.99 ? '??.???' : formatStopwatch(elapsedMs);
  const currentBest = bestDeltas[targetSec];

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Pilih target durasi" className="inline-flex gap-2">
          {TARGET_OPTIONS.map((sec) => {
            const active = targetSec === sec;
            return (
              <button
                key={sec}
                type="button"
                disabled={phase === 'running'}
                aria-pressed={active}
                onClick={() => handleSelectTarget(sec)}
                className={`tactile-btn-flat min-h-[44px] px-4 text-sm font-mono font-bold tabular-nums ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                {sec}s
              </button>
            );
          })}
        </div>

        <div className="font-mono text-xs sm:text-sm font-bold text-[var(--text-secondary)] tabular-nums">
          Best {targetSec}s:{' '}
          <span className="text-[var(--status-success)]">
            {currentBest !== undefined ? `±${currentBest} ms` : '—'}
          </span>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)] p-6 sm:p-10 text-center space-y-6">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-2">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            {phase === 'idle' && `Target tepat di ${targetSec}.000 detik. Angka tertutup pada ${(targetSec * 0.3).toFixed(1)}s.`}
            {phase === 'running' && (fogOpacity >= 0.99 ? 'Angka tertutup! Tekan Stop tepat saat merasa waktunya.' : 'Fokus pada ritme detiknya...')}
            {phase === 'revealed' && lastAttempt?.grade}
          </p>

          <motion.div
            key={phase === 'revealed' ? `rev-${lastAttempt?.id}` : phase}
            initial={phase === 'revealed' ? { scale: 0.92, opacity: 0.4 } : false}
            animate={{ scale: 1, opacity: 1 }}
            transition={resolveTransition(SPRING_BOUNCY, reducedMotion)}
            className="relative inline-block px-6 py-4 rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[#0F172A] text-[#F8FAFC] min-w-[230px] sm:min-w-[290px]"
          >
            <span className="font-mono text-4xl sm:text-6xl font-bold tabular-nums tracking-tight">
              {displayClock}
            </span>
            {phase === 'running' && fogOpacity > 0 && fogOpacity < 0.99 && (
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-[10px] bg-[#1E293B] pointer-events-none"
                style={{ opacity: fogOpacity * 0.92 }}
              />
            )}
          </motion.div>

          {phase === 'revealed' && lastAttempt && (
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
              <span
                className={`px-3 py-1 rounded-[var(--radius-badge)] border-2 border-[var(--border-strong)] font-mono text-sm font-bold tabular-nums ${
                  lastAttempt.absDeltaMs <= 50
                    ? 'bg-[var(--status-success)] text-[#FFFFFF]'
                    : lastAttempt.absDeltaMs <= 200
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                Selisih: {formatDeltaMs(lastAttempt.deltaMs)}
              </span>
              {isNewBest && (
                <span className="px-2.5 py-1 rounded-[var(--radius-badge)] border-2 border-[#0F172A] bg-[#F59E0B] text-[#0F172A] font-mono text-xs font-bold">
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
            className={`tactile-btn min-w-[200px] min-h-[56px] px-8 text-lg font-bold ${
              phase === 'running'
                ? 'bg-[var(--status-danger)] text-[#FFFFFF]'
                : 'bg-[var(--accent)] text-[var(--accent-ink)]'
            }`}
          >
            {phase === 'running' ? 'STOP (Space)' : phase === 'revealed' ? 'Coba Lagi' : 'Mulai (Space)'}
          </button>
        </div>
      </div>

      {history.length > 0 && (
        <section
          aria-label="Riwayat 5 percobaan terakhir"
          className="rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] p-4 space-y-2.5"
        >
          <h2 className="text-sm font-bold">5 Percobaan Terakhir</h2>
          <div className="divide-y divide-[var(--bg-subtle)]">
            {history.map((item) => (
              <div key={item.id} className="py-2 flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                <span className="text-[var(--text-secondary)]">Target {item.targetSec}s</span>
                <span className="font-bold">{formatStopwatch(item.actualMs)}s</span>
                <span
                  className={`font-bold ${
                    item.absDeltaMs <= 50
                      ? 'text-[var(--status-success)]'
                      : item.absDeltaMs <= 250
                        ? 'text-[var(--accent)]'
                        : 'text-[var(--status-danger)]'
                  }`}
                >
                  {formatDeltaMs(item.deltaMs)}
                </span>
                <span className="hidden sm:inline font-sans font-semibold text-[var(--text-secondary)]">
                  {item.grade}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
