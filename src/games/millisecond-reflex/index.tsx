import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { motion } from 'framer-motion';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { EASE_OUT_EXPO, resolveTransition } from '../../engine/motionPresets';
import { useAppContext } from '../../app/components/AppContext';
import {
  buildBellCurveSvg,
  summarizeRounds,
  TOTAL_ROUNDS,
  type ReflexPhase,
} from './logic';
import ReflexSummaryPanel from './ReflexSummaryPanel';
import { useReflexWaitTimer } from './useReflexWaitTimer';

interface Ripple {
  id: number;
  x: number;
  y: number;
}

const PHASE_STYLES: Record<ReflexPhase, { bg: string; fg: string; border: string }> = {
  idle: { bg: '#1D4ED8', fg: '#FFFFFF', border: '#0F172A' },
  waiting: { bg: '#DC2626', fg: '#FFFFFF', border: '#0F172A' },
  ready: { bg: '#15803D', fg: '#FFFFFF', border: '#0F172A' },
  'false-start': { bg: '#F59E0B', fg: '#0F172A', border: '#0F172A' },
  'round-result': { bg: '#1D4ED8', fg: '#FFFFFF', border: '#0F172A' },
  summary: { bg: '#0F172A', fg: '#F8FAFC', border: '#0F172A' },
};

const RIPPLE_TRANSITION = { duration: 0.45, ease: EASE_OUT_EXPO };

export default function MillisecondReflexGame() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [phase, setPhase] = useState<ReflexPhase>('idle');
  const [rounds, setRounds] = useState<number[]>([]);
  const [falseStarts, setFalseStarts] = useState(0);
  const [lastReactionMs, setLastReactionMs] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);
  const [bestAvg, setBestAvg] = useState<number | null>(() => readBestScore('millisecond-reflex')?.value ?? null);
  const [ripple, setRipple] = useState<Ripple | null>(null);

  const greenStartRef = useRef(0);
  const rippleIdRef = useRef(1);
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef<ReflexPhase>('idle');

  phaseRef.current = phase;

  const handleGreenReady = useCallback((): void => {
    greenStartRef.current = performance.now();
    setPhase('ready');
    sound.tone({ frequency: 740, durationSec: 0.08, volume: 0.14, type: 'sine' });
  }, [sound]);

  const handleWaitingStart = useCallback((): void => {
    setPhase('waiting');
    sound.click();
  }, [sound]);

  const { startWaiting, cancelWait } = useReflexWaitTimer({
    phaseRef,
    onWaitingStart: handleWaitingStart,
    onReady: handleGreenReady,
  });

  const handleRestartAll = useCallback((): void => {
    cancelWait();
    setRounds([]);
    setFalseStarts(0);
    setLastReactionMs(null);
    setIsNewBest(false);
    setPhase('idle');
  }, [cancelWait]);

  const handleTrigger = useCallback(
    (clientX?: number, clientY?: number): void => {
      if (clientX !== undefined && clientY !== undefined && arenaRef.current) {
        const rect = arenaRef.current.getBoundingClientRect();
        setRipple({ id: rippleIdRef.current++, x: clientX - rect.left, y: clientY - rect.top });
      }

      if (phase === 'idle' || phase === 'round-result' || phase === 'false-start') {
        startWaiting();
        return;
      }

      if (phase === 'summary') {
        handleRestartAll();
        return;
      }

      if (phase === 'waiting') {
        cancelWait();
        setFalseStarts((prev) => prev + 1);
        setPhase('false-start');
        sound.error();
        return;
      }

      if (phase === 'ready') {
        const deltaMs = Math.max(1, Math.round(performance.now() - greenStartRef.current));
        const next = [...rounds, deltaMs];
        setLastReactionMs(deltaMs);
        setRounds(next);
        if (next.length >= TOTAL_ROUNDS) {
          const summary = summarizeRounds(next, falseStarts);
          const improved = updateBestScore('millisecond-reflex', summary.averageMs, {
            mode: 'lower',
            label: `${summary.averageMs} ms`,
          });
          if (improved) {
            setBestAvg(summary.averageMs);
            setIsNewBest(true);
            sound.milestone();
          } else {
            sound.success();
          }
          setPhase('summary');
        } else {
          sound.combo(next.length, 440);
          setPhase('round-result');
        }
      }
    },
    [phase, rounds, startWaiting, handleRestartAll, cancelWait, falseStarts, sound]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;
      if (event.code === 'Space') {
        event.preventDefault();
        if (!event.repeat) handleTrigger();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTrigger]);

  const summary = useMemo(
    () => (phase === 'summary' ? summarizeRounds(rounds, falseStarts) : null),
    [phase, rounds, falseStarts]
  );

  const curve = useMemo(() => buildBellCurveSvg(520, 200, 32, 26), []);
  const style = PHASE_STYLES[phase];
  const roundNumber = Math.min(rounds.length + (phase === 'summary' ? 0 : 1), TOTAL_ROUNDS);

  const announcement = useMemo((): string => {
    const bestText = bestAvg !== null ? `Rata-rata terbaik ${bestAvg} ms.` : '';
    if (phase === 'idle') {
      return `Siap. Ronde ${roundNumber} dari ${TOTAL_ROUNDS}. Klik arena atau tekan Space untuk mulai. ${bestText}`;
    }
    if (phase === 'waiting') {
      return `Ronde ${roundNumber}. Tunggu sampai layar berubah hijau.`;
    }
    if (phase === 'ready') {
      return 'Layar hijau. Klik sekarang!';
    }
    if (phase === 'false-start') {
      return `False start. Total ${falseStarts} false start. Klik atau tekan Space untuk mengulang ronde ini.`;
    }
    if (phase === 'round-result' && lastReactionMs !== null) {
      return `Hasil ronde ${rounds.length}: ${lastReactionMs} ms. Klik atau tekan Space untuk lanjut.`;
    }
    if (phase === 'summary' && summary) {
      return `Selesai. Rata-rata ${summary.averageMs} ms, predikat ${summary.grade}. ${
        isNewBest ? 'Rekor baru! ' : ''
      }${bestText}`;
    }
    return '';
  }, [phase, roundNumber, bestAvg, falseStarts, lastReactionMs, rounds.length, summary, isNewBest]);

  const handleArenaPointerDown = (event: ReactPointerEvent<HTMLDivElement>): void => {
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is best-effort on older browsers.
    }
    handleTrigger(event.clientX, event.clientY);
  };

  const releasePointer = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs sm:text-sm font-bold tabular-nums">
        <div className="flex items-center gap-2">
          <span>
            Ronde: {roundNumber}/{TOTAL_ROUNDS}
          </span>
          {falseStarts > 0 && (
            <span className="text-[var(--status-warning)]">&bull; False Start: {falseStarts}</span>
          )}
        </div>
        <div className="text-[var(--text-secondary)]">
          Best Avg:{' '}
          <span className="text-[var(--status-success-solid)]">
            {bestAvg !== null ? `${bestAvg} ms` : '-'}
          </span>
        </div>
      </div>

      <div
        ref={arenaRef}
        role="button"
        tabIndex={0}
        aria-label="Arena tes refleks milidetik. Klik atau tekan Space untuk mulai dan bereaksi."
        onPointerDown={handleArenaPointerDown}
        onPointerUp={releasePointer}
        onPointerCancel={releasePointer}
        style={{ backgroundColor: style.bg, color: style.fg, borderColor: style.border }}
        className="relative overflow-hidden select-none touch-none touch-manipulation rounded-[var(--radius-card)] border shadow-[var(--shadow-lg)] min-h-[280px] min-w-[44px] sm:min-h-[340px] flex flex-col items-center justify-center p-6 text-center cursor-pointer"
      >
        {ripple && !reducedMotion && (
          <motion.span
            key={ripple.id}
            initial={{ scale: 0.2, opacity: 0.65 }}
            animate={{ scale: 3.4, opacity: 0 }}
            transition={resolveTransition(RIPPLE_TRANSITION, reducedMotion)}
            className="absolute w-20 h-20 -ml-10 -mt-10 rounded-full border-4 border-white/80 pointer-events-none"
            style={{ left: ripple.x, top: ripple.y }}
          />
        )}

        <div className="relative z-10 space-y-2 max-w-md">
          {phase === 'idle' && (
            <>
              <h2 className="text-3xl sm:text-4xl font-bold">Mulai Tes Refleks</h2>
              <p className="text-sm">
                Tunggu layar merah berubah menjadi hijau, lalu klik atau tekan Space secepat mungkin.
              </p>
            </>
          )}
          {phase === 'waiting' && (
            <>
              <h2 className="text-3xl sm:text-4xl font-bold">Tunggu...</h2>
              <p className="text-sm">Jangan klik dulu sampai berubah hijau.</p>
            </>
          )}
          {phase === 'ready' && (
            <>
              <h2 className="text-4xl sm:text-5xl font-bold">KLIK SEKARANG!</h2>
            </>
          )}
          {phase === 'false-start' && (
            <>
              <h2 className="text-3xl sm:text-4xl font-bold">False Start!</h2>
              <p className="text-sm font-medium">
                Terlalu cepat. Klik atau tekan Space untuk mengulangi ronde ini.
              </p>
            </>
          )}
          {phase === 'round-result' && lastReactionMs !== null && (
            <>
              <p className="font-mono text-5xl sm:text-6xl font-bold tabular-nums">{lastReactionMs} ms</p>
              <p className="text-sm">Klik atau tekan Space untuk lanjut ke ronde berikutnya.</p>
            </>
          )}
          {phase === 'summary' && summary && (
            <>
              <p className="text-xs font-mono uppercase tracking-wider">Rata-rata 5 Ronde</p>
              <p className="font-mono text-5xl sm:text-6xl font-bold tabular-nums">{summary.averageMs} ms</p>
              <p className="text-sm font-semibold">{summary.grade}</p>
              {isNewBest && (
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-[var(--radius-badge)] bg-[#F59E0B] text-[#0F172A] font-mono text-xs font-bold">
                  NEW BEST!
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {summary && (
        <ReflexSummaryPanel
          summary={summary}
          curve={curve}
          reducedMotion={reducedMotion}
          onRestart={handleRestartAll}
        />
      )}
    </div>
  );
}
