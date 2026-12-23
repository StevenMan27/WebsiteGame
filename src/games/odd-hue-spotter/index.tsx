import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { EASE_OUT_EXPO, resolveTransition, TRANSITION_FAST } from '../../engine/motionPresets';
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

const FEEDBACK_TRANSITION = { duration: 0.6, ease: EASE_OUT_EXPO };
const SHAKE_TRANSITION = { duration: 0.18, ease: EASE_OUT_EXPO };
const TILE_FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';
const ACTION_BTN =
  'tactile-btn min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer font-bold bg-[var(--accent)] text-[var(--accent-ink)] transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)]';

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
  const [liveMessage, setLiveMessage] = useState('');
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [shakeTick, setShakeTick] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [bestLevel, setBestLevel] = useState<number>(() => readBestScore('odd-hue-spotter')?.value ?? 0);

  const timeLeftRef = useRef<number>(START_TIME_SEC);
  const shownTimeRef = useRef<number>(START_TIME_SEC);

  const finishGame = useCallback(
    (finalLevel: number): void => {
      timeLeftRef.current = 0;
      shownTimeRef.current = 0;
      setTimeLeft(0);
      setPhase('ended');
      setLiveMessage(
        `Waktu habis. Level akhir ${finalLevel}. Gelar ${getVisionRank(finalLevel)}.`
      );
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
    [sound]
  );

  const syncTime = useCallback((value: number): void => {
    timeLeftRef.current = value;
    shownTimeRef.current = value;
    setTimeLeft(value);
  }, []);

  const tick = useCallback(
    (dt: number): void => {
      if (phase !== 'playing') return;
      const next = Math.max(0, timeLeftRef.current - dt);
      timeLeftRef.current = next;
      if (next === 0) {
        finishGame(level);
        return;
      }
      const shown = Math.ceil(next * 10) / 10;
      if (shown !== shownTimeRef.current) {
        shownTimeRef.current = shown;
        setTimeLeft(shown);
      }
    },
    [phase, level, finishGame]
  );

  useGameLoop(tick, { paused: phase !== 'playing' });

  useEffect(() => {
    if (!feedback) return;
    const id = window.setTimeout(() => setFeedback(null), 650);
    return () => window.clearTimeout(id);
  }, [feedback]);

  const startGame = (): void => {
    timeLeftRef.current = START_TIME_SEC;
    shownTimeRef.current = START_TIME_SEC;
    setLevel(1);
    setTimeLeft(START_TIME_SEC);
    setMisses(0);
    setStreak(0);
    setIsNewBest(false);
    setFeedback(null);
    setPickedIndex(null);
    setRound(generateHueRound(1));
    setLiveMessage('Permainan dimulai. Level 1. Pilih kotak yang warnanya berbeda.');
    setPhase('playing');
    sound.click();
  };

  const handlePickTile = (index: number): void => {
    if (phase !== 'playing') return;
    setPickedIndex(index);
    if (index === round.oddIndex) {
      const nextLevel = level + 1;
      const nextStreak = streak + 1;
      const bonusTime = Math.max(0, timeLeftRef.current + HIT_BONUS_SEC);
      syncTime(bonusTime);
      setLevel(nextLevel);
      setStreak(nextStreak);
      setRound(generateHueRound(nextLevel));
      setFeedback({ id: Date.now() + nextLevel, text: `\u2713 Benar +${HIT_BONUS_SEC}s`, positive: true });
      setLiveMessage(
        `Benar! Naik ke level ${nextLevel}. Sisa waktu ${bonusTime.toFixed(1)} detik.`
      );
      sound.combo(Math.min(14, nextStreak), 360);
    } else {
      const afterPenalty = Math.max(0, timeLeftRef.current - MISS_PENALTY_SEC);
      setMisses((prev) => prev + 1);
      setStreak(0);
      setShakeTick((prev) => prev + 1);
      setFeedback({ id: Date.now() + misses + 1, text: `\u2717 Salah -${MISS_PENALTY_SEC}s`, positive: false });
      setLiveMessage(`Salah! Sisa waktu ${afterPenalty.toFixed(1)} detik.`);
      sound.error();
      if (afterPenalty === 0) {
        finishGame(level);
      } else {
        syncTime(afterPenalty);
      }
    }
  };

  const totalCells = round.size * round.size;

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {liveMessage}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] px-4 py-3 font-mono tabular-nums">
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
            {bestLevel > 0 ? `Lv.${bestLevel}` : '-'}
          </span>
        </div>
      </div>

      {phase === 'idle' ? (
        <div className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-8 text-center space-y-4">
          <h2 className="text-2xl font-bold">Uji Ketajaman Warna Anda</h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
            Pilih 1 kotak yang warnanya berbeda dari kotak lain. Waktu awal 60 detik (+1s tiap benar,
            -2s tiap salah). Grid berkembang dari 2x2 hingga 8x8.
          </p>
          <button
            type="button"
            onClick={startGame}
            className={`${ACTION_BTN} px-7 text-base`}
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
                transition={resolveTransition(FEEDBACK_TRANSITION, reducedMotion)}
                className={`pointer-events-none absolute -top-3 right-3 z-20 px-2.5 py-0.5 rounded-[var(--radius-badge)] border border-[#0F172A] font-mono text-xs sm:text-sm font-bold whitespace-nowrap ${
                  feedback.positive
                    ? 'bg-[#22C55E] text-[#0F172A]'
                    : 'bg-[#B91C1C] text-[#FFFFFF]'
                }`}
              >
                {feedback.text}
              </motion.span>
            )}
          </AnimatePresence>

          <motion.div
            key={shakeTick > 0 ? `shake-${shakeTick}` : 'grid'}
            animate={!reducedMotion && shakeTick > 0 ? { x: [-6, 6, -4, 4, 0] } : undefined}
            transition={resolveTransition(SHAKE_TRANSITION, reducedMotion)}
            className="aspect-square w-full rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)] p-2.5 sm:p-3 grid"
            style={{
              gridTemplateColumns: `repeat(${round.size}, minmax(0, 1fr))`,
              gap: round.size >= 7 ? '4px' : '6px',
            }}
          >
            {Array.from({ length: totalCells }).map((_, idx) => {
              const isOdd = idx === round.oddIndex;
              const highlightReveal = phase === 'ended' && isOdd;
              const isPicked = pickedIndex === idx;
              return (
                <motion.button
                  key={`${round.level}-${idx}`}
                  type="button"
                  disabled={phase !== 'playing'}
                  aria-pressed={isPicked}
                  aria-label={`Kotak warna ${idx + 1}`}
                  onClick={() => handlePickTile(idx)}
                  initial={{ scale: 0.94, opacity: 0.8 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={resolveTransition(TRANSITION_FAST, reducedMotion)}
                  className={`rounded-[6px] w-full h-full min-h-[44px] min-w-[44px] touch-manipulation border transition-transform duration-150 ease-[var(--ease-out-expo)] active:scale-95 ${TILE_FOCUS} ${
                    highlightReveal
                      ? 'border-4 border-[#0F172A] ring-4 ring-[#F59E0B] z-10'
                      : isPicked && !isOdd
                        ? 'border-[#FFFFFF] ring-2 ring-[#FFFFFF]'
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
        <div className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-5 text-center space-y-3">
          <div className="flex items-center justify-center gap-2">
            <h2 className="text-xl font-bold">Waktu Habis!</h2>
            {isNewBest && (
              <span className="px-2 py-0.5 rounded-[var(--radius-badge)] border border-[#0F172A] bg-[#F59E0B] text-[#0F172A] font-mono text-xs font-bold">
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
            className={`${ACTION_BTN} px-6 text-sm`}
          >
            Main Lagi
          </button>
        </div>
      )}
    </div>
  );
}
