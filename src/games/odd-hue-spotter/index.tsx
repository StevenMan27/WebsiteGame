import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { resolveTransition, TRANSITION_FAST } from '../../engine/motionPresets';
import { useAppContext } from '../../app/components/AppContext';
import {
  generateHueRound,
  getVisionRank,
  HIT_BONUS_SEC,
  MISS_PENALTY_SEC,
  START_TIME_SEC,
  type HueRound,
} from './logic';

type Phase = 'idle' | 'playing' | 'ended';

interface TimeFeedback {
  id: number;
  text: string;
  positive: boolean;
}

export default function OddHueSpotterGame() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [phase, setPhase] = useState<Phase>('idle');
  const [level, setLevel] = useState(1);
  const [timeLeft, setTimeLeft] = useState(START_TIME_SEC);
  const [misses, setMisses] = useState(0);
  const [streak, setStreak] = useState(0);
  const [round, setRound] = useState<HueRound>(() => generateHueRound(1));
  const [feedback, setFeedback] = useState<TimeFeedback | null>(null);
  const [shakeTick, setShakeTick] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [bestLevel, setBestLevel] = useState<number>(() => readBestScore('odd-hue-spotter')?.value ?? 0);

  const timeLeftRef = useState(() => ({ value: START_TIME_SEC }))[0];

  useEffect(() => {
    timeLeftRef.value = timeLeft;
  }, [timeLeft, timeLeftRef]);

  const finishGame = useCallback(
    (finalLevel: number): void => {
      setTimeLeft(0);
      timeLeftRef.value = 0;
      setPhase('ended');
      const improved = updateBestScore('odd-hue-spotter', finalLevel, {
        mode: 'higher',
        label: `Lv.${finalLevel}`,
      });
      if (improved) {
        setBestLevel(finalLevel);
        setIsNewBest(true);
        sound.milestone();
      } else {
        sound.error();
      }
    },
    [sound, timeLeftRef]
  );

  const tick = useCallback(
    (dt: number): void => {
      if (phase !== 'playing') return;
      const next = Math.max(0, timeLeftRef.value - dt);
      timeLeftRef.value = next;
      if (next === 0) {
        finishGame(level);
      } else {
        setTimeLeft(next);
      }
    },
    [phase, level, finishGame, timeLeftRef]
  );

  useGameLoop(tick, { paused: phase !== 'playing' });

  useEffect(() => {
    if (!feedback) return;
    const id = window.setTimeout(() => setFeedback(null), 650);
    return () => window.clearTimeout(id);
  }, [feedback]);

  const startGame = (): void => {
    setLevel(1);
    setTimeLeft(START_TIME_SEC);
    setMisses(0);
    setStreak(0);
    setIsNewBest(false);
    setFeedback(null);
    setRound(generateHueRound(1));
    setPhase('playing');
    sound.click();
  };

  const handlePickTile = (index: number): void => {
    if (phase !== 'playing') return;
    if (index === round.oddIndex) {
      const nextLevel = level + 1;
      const nextStreak = streak + 1;
      setLevel(nextLevel);
      setStreak(nextStreak);
      setTimeLeft((prev) => Math.max(0, prev + HIT_BONUS_SEC));
      setRound(generateHueRound(nextLevel));
      setFeedback({ id: Date.now() + nextLevel, text: `+${HIT_BONUS_SEC}s`, positive: true });
      sound.combo(Math.min(14, nextStreak), 360);
    } else {
      setMisses((prev) => prev + 1);
      setStreak(0);
      setShakeTick((prev) => prev + 1);
      setFeedback({ id: Date.now() + misses + 1, text: `-${MISS_PENALTY_SEC}s`, positive: false });
      sound.error();
      const afterPenalty = Math.max(0, timeLeft - MISS_PENALTY_SEC);
      if (afterPenalty === 0) {
        finishGame(level);
      } else {
        setTimeLeft(afterPenalty);
      }
    }
  };

  const totalCells = round.size * round.size;

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] px-4 py-3 font-mono tabular-nums">
        <div>
          <span className="text-[11px] text-[var(--text-secondary)] block font-sans font-semibold">Level</span>
          <span className="text-xl font-bold text-[var(--accent)]">{level}</span>
        </div>
        <div>
          <span className="text-[11px] text-[var(--text-secondary)] block font-sans font-semibold">Sisa Waktu</span>
          <span
            className={`text-xl font-bold ${
              timeLeft <= 10 ? 'text-[var(--status-danger)]' : 'text-[var(--text-primary)]'
            }`}
          >
            {timeLeft.toFixed(1)}s
          </span>
        </div>
        <div>
          <span className="text-[11px] text-[var(--text-secondary)] block font-sans font-semibold">Selisih HSL</span>
          <span className="text-base font-bold text-[var(--text-secondary)]">{round.deltaPercent}%</span>
        </div>
        <div className="text-right">
          <span className="text-[11px] text-[var(--text-secondary)] block font-sans font-semibold">Best</span>
          <span className="text-base font-bold text-[var(--status-success)]">
            {bestLevel > 0 ? `Lv.${bestLevel}` : '—'}
          </span>
        </div>
      </div>

      {phase === 'idle' ? (
        <div className="rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)] p-8 text-center space-y-4">
          <h2 className="text-2xl font-bold">Uji Ketajaman Warna Anda</h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
            Pilih 1 kotak yang warnanya berbeda dari kotak lain. Waktu awal 60 detik (+1s tiap benar,
            -2s tiap salah). Grid berkembang dari 2x2 hingga 8x8.
          </p>
          <button
            type="button"
            onClick={startGame}
            className="tactile-btn min-h-[48px] px-7 text-base font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
          >
            Mulai Tantangan
          </button>
        </div>
      ) : (
        <div className="relative">
          <AnimatePresence>
            {feedback && (
              <motion.span
                key={feedback.id}
                initial={{ opacity: 1, y: 0, scale: 0.9 }}
                animate={{ opacity: 0, y: -28, scale: 1.15 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0.05 : 0.6 }}
                className={`pointer-events-none absolute -top-3 right-3 z-20 px-2.5 py-0.5 rounded-[var(--radius-badge)] border-2 border-[#0F172A] font-mono text-sm font-bold ${
                  feedback.positive
                    ? 'bg-[#22C55E] text-[#0F172A]'
                    : 'bg-[#EF4444] text-[#FFFFFF]'
                }`}
              >
                {feedback.text}
              </motion.span>
            )}
          </AnimatePresence>

          <motion.div
            key={shakeTick > 0 ? `shake-${shakeTick}` : 'grid'}
            animate={!reducedMotion && shakeTick > 0 ? { x: [-6, 6, -4, 4, 0] } : undefined}
            transition={{ duration: 0.18 }}
            className="aspect-square w-full rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)] p-2.5 sm:p-3 grid"
            style={{
              gridTemplateColumns: `repeat(${round.size}, minmax(0, 1fr))`,
              gap: round.size >= 7 ? '4px' : '6px',
            }}
          >
            {Array.from({ length: totalCells }).map((_, idx) => {
              const isOdd = idx === round.oddIndex;
              const highlightReveal = phase === 'ended' && isOdd;
              return (
                <motion.button
                  key={`${round.level}-${idx}`}
                  type="button"
                  disabled={phase !== 'playing'}
                  aria-label={`Kotak warna ${idx + 1}`}
                  onClick={() => handlePickTile(idx)}
                  initial={{ scale: 0.94, opacity: 0.8 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={resolveTransition(TRANSITION_FAST, reducedMotion)}
                  className={`rounded-[6px] w-full h-full border transition-transform active:scale-95 ${
                    highlightReveal
                      ? 'border-4 border-[#0F172A] ring-4 ring-[#F59E0B] z-10'
                      : 'border-black/15'
                  }`}
                  style={{ backgroundColor: isOdd ? round.oddColor : round.baseColor }}
                />
              );
            })}
          </motion.div>
        </div>
      )}

      {phase === 'ended' && (
        <div className="rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-5 text-center space-y-3">
          <div className="flex items-center justify-center gap-2">
            <h2 className="text-xl font-bold">Waktu Habis!</h2>
            {isNewBest && (
              <span className="px-2 py-0.5 rounded-[var(--radius-badge)] border-2 border-[#0F172A] bg-[#F59E0B] text-[#0F172A] font-mono text-xs font-bold">
                NEW BEST!
              </span>
            )}
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            Level akhir <strong className="font-mono text-[var(--text-primary)]">{level}</strong> &bull;
            Gelar: <strong className="text-[var(--accent)]">{getVisionRank(level)}</strong> &bull; Salah:{' '}
            <span className="font-mono">{misses}</span>. Kotak yang benar disorot kuning di atas.
          </p>
          <button
            type="button"
            onClick={startGame}
            className="tactile-btn min-h-[44px] px-6 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
          >
            Main Lagi
          </button>
        </div>
      )}
    </div>
  );
}
