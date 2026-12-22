import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { resolveTransition, SPRING_BOUNCY } from '../../engine/motionPresets';
import { useAppContext } from '../../app/components/AppContext';
import {
  buildBellCurveSvg,
  HUMAN_MEAN_MS,
  randomWaitDelayMs,
  summarizeRounds,
  TOTAL_ROUNDS,
  type ReflexPhase,
} from './logic';

interface Ripple {
  id: number;
  x: number;
  y: number;
}

const PHASE_STYLES: Record<ReflexPhase, { bg: string; fg: string; border: string }> = {
  idle: { bg: '#2563EB', fg: '#FFFFFF', border: '#0F172A' },
  waiting: { bg: '#DC2626', fg: '#FFFFFF', border: '#0F172A' },
  ready: { bg: '#15803D', fg: '#FFFFFF', border: '#0F172A' },
  'false-start': { bg: '#F59E0B', fg: '#0F172A', border: '#0F172A' },
  'round-result': { bg: '#1D4ED8', fg: '#FFFFFF', border: '#0F172A' },
  summary: { bg: '#0F172A', fg: '#F8FAFC', border: '#0F172A' },
};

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

  const timerRef = useRef<number | null>(null);
  const greenStartRef = useRef(0);
  const rippleIdRef = useRef(1);
  const arenaRef = useRef<HTMLDivElement | null>(null);

  const clearWaitTimer = useCallback((): void => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearWaitTimer, [clearWaitTimer]);

  const startWaiting = useCallback((): void => {
    clearWaitTimer();
    setPhase('waiting');
    sound.click();
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      greenStartRef.current = performance.now();
      setPhase('ready');
      sound.tone({ frequency: 740, durationSec: 0.08, volume: 0.14, type: 'sine' });
    }, randomWaitDelayMs());
  }, [clearWaitTimer, sound]);

  const handleRestartAll = useCallback((): void => {
    clearWaitTimer();
    setRounds([]);
    setFalseStarts(0);
    setLastReactionMs(null);
    setIsNewBest(false);
    setPhase('idle');
  }, [clearWaitTimer]);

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
        clearWaitTimer();
        setFalseStarts((prev) => prev + 1);
        setPhase('false-start');
        sound.error();
        return;
      }

      if (phase === 'ready') {
        const deltaMs = Math.max(1, Math.round(performance.now() - greenStartRef.current));
        setLastReactionMs(deltaMs);
        setRounds((prev) => {
          const next = [...prev, deltaMs];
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
          return next;
        });
      }
    },
    [phase, startWaiting, handleRestartAll, clearWaitTimer, falseStarts, sound]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null;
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

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs sm:text-sm font-bold tabular-nums">
        <div className="flex items-center gap-2">
          <span>
            Ronde: {Math.min(rounds.length + (phase === 'summary' ? 0 : 1), TOTAL_ROUNDS)}/{TOTAL_ROUNDS}
          </span>
          {falseStarts > 0 && (
            <span className="text-[var(--status-warning)]">&bull; False Start: {falseStarts}</span>
          )}
        </div>
        <div className="text-[var(--text-secondary)]">
          Best Avg:{' '}
          <span className="text-[var(--status-success)]">
            {bestAvg !== null ? `${bestAvg} ms` : '—'}
          </span>
        </div>
      </div>

      <div
        ref={arenaRef}
        role="button"
        tabIndex={0}
        aria-label="Arena tes refleks milidetik"
        onPointerDown={(e) => {
          e.preventDefault();
          handleTrigger(e.clientX, e.clientY);
        }}
        style={{ backgroundColor: style.bg, color: style.fg, borderColor: style.border }}
        className="relative overflow-hidden select-none touch-none rounded-[var(--radius-card)] border-2 shadow-[var(--shadow-lg)] min-h-[280px] sm:min-h-[340px] flex flex-col items-center justify-center p-6 text-center cursor-pointer"
      >
        {ripple && !reducedMotion && (
          <motion.span
            key={ripple.id}
            initial={{ scale: 0.2, opacity: 0.65 }}
            animate={{ scale: 3.4, opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="absolute w-20 h-20 -ml-10 -mt-10 rounded-full border-4 border-white/80 pointer-events-none"
            style={{ left: ripple.x, top: ripple.y }}
          />
        )}

        <div className="relative z-10 space-y-2 max-w-md">
          {phase === 'idle' && (
            <>
              <h2 className="text-3xl sm:text-4xl font-bold">Mulai Tes Refleks</h2>
              <p className="text-sm opacity-90">
                Tunggu layar merah berubah menjadi hijau, lalu klik atau tekan Space secepat mungkin.
              </p>
            </>
          )}
          {phase === 'waiting' && (
            <>
              <h2 className="text-3xl sm:text-4xl font-bold">Tunggu...</h2>
              <p className="text-sm opacity-90">Jangan klik dulu sampai berubah hijau.</p>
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
              <p className="text-sm opacity-90">Klik atau tekan Space untuk lanjut ke ronde berikutnya.</p>
            </>
          )}
          {phase === 'summary' && summary && (
            <>
              <p className="text-xs font-mono uppercase tracking-wider opacity-80">Rata-rata 5 Ronde</p>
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
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={resolveTransition(SPRING_BOUNCY, reducedMotion)}
          className="rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-5 space-y-4"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5">
              <p className="text-[11px] text-[var(--text-secondary)]">Rata-rata</p>
              <p className="font-mono text-lg font-bold tabular-nums">{summary.averageMs} ms</p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5">
              <p className="text-[11px] text-[var(--text-secondary)]">Tercepat</p>
              <p className="font-mono text-lg font-bold text-[var(--status-success)] tabular-nums">{summary.fastestMs} ms</p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5">
              <p className="text-[11px] text-[var(--text-secondary)]">Lebih Cepat Dari</p>
              <p className="font-mono text-lg font-bold text-[var(--accent)] tabular-nums">{summary.fasterThanPercent}%</p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5">
              <p className="text-[11px] text-[var(--text-secondary)]">False Start</p>
              <p className="font-mono text-lg font-bold tabular-nums">{summary.falseStarts}</p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold">Distribusi Reaksi Manusia (mean {HUMAN_MEAN_MS} ms)</h3>
            <svg viewBox="0 0 520 200" className="w-full h-auto rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)]" role="img" aria-label={`Posisi ${summary.averageMs} ms pada kurva distribusi reaksi manusia`}>
              <path d={curve.areaPath} fill="var(--accent-soft)" opacity="0.9" />
              <motion.path
                d={curve.curvePath}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={3}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.7 }}
              />
              <line x1={curve.mapX(HUMAN_MEAN_MS)} y1={24} x2={curve.mapX(HUMAN_MEAN_MS)} y2={174} stroke="var(--text-secondary)" strokeWidth={1.5} strokeDasharray="4 4" />
              <line x1={curve.mapX(summary.averageMs)} y1={22} x2={curve.mapX(summary.averageMs)} y2={174} stroke="#DC2626" strokeWidth={3} />
              <text x={curve.mapX(summary.averageMs)} y={16} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize={12} fontWeight={700} fill="#DC2626">
                Anda {summary.averageMs}ms
              </text>
              {[150, 200, 250, 300, 350].map((tick) => (
                <text key={tick} x={curve.mapX(tick)} y={191} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize={11} fill="var(--text-secondary)">
                  {tick}
                </text>
              ))}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 font-mono text-xs tabular-nums">
              {summary.rounds.map((ms, i) => (
                <span key={i} className="px-2 py-1 rounded-[var(--radius-badge)] border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
                  R{i + 1}: {ms}ms
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={handleRestartAll}
              className="tactile-btn min-h-[44px] px-5 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
            >
              Main 5 Ronde Lagi
            </button>
          </div>
        </motion.section>
      )}
    </div>
  );
}
