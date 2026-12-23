import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { CheckIcon, ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { LevelStage } from './LevelStage';
import {
  DARK_PATTERN_LEVELS,
  calculateResistanceScore,
  getResistanceTitle,
} from './levels';

const SLUG = 'dark-patterns-museum';
type MuseumPhase = 'intro' | 'playing' | 'education' | 'summary';

export default function DarkPatternsMuseum() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const spring = resolveTransition(SPRING_SNAPPY, reducedMotion);

  const [phase, setPhase] = useState<MuseumPhase>('intro');
  const [levelIdx, setLevelIdx] = useState<number>(0);
  const [traps, setTraps] = useState<number>(0);
  const [trapBanner, setTrapBanner] = useState<string>('');
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);

  const startMsRef = useRef<number>(0);
  const trapTimerRef = useRef<number | null>(null);
  const currentLevel = DARK_PATTERN_LEVELS[levelIdx] ?? DARK_PATTERN_LEVELS[0];

  useEffect(() => {
    return () => {
      if (trapTimerRef.current !== null) window.clearTimeout(trapTimerRef.current);
    };
  }, []);

  const startMuseum = useCallback(() => {
    sound.click();
    setPhase('playing');
    setLevelIdx(0);
    setTraps(0);
    setTrapBanner('');
    setElapsedSec(0);
    setIsNewBest(false);
    startMsRef.current = performance.now();
  }, [sound]);

  const handleTrap = useCallback(
    (msg: string) => {
      sound.error();
      setTraps((prev) => prev + 1);
      setTrapBanner(msg);
      if (trapTimerRef.current !== null) window.clearTimeout(trapTimerRef.current);
      trapTimerRef.current = window.setTimeout(() => setTrapBanner(''), 2600);
    },
    [sound],
  );

  const handlePass = useCallback(() => {
    sound.success();
    setTrapBanner('');
    setPhase('education');
  }, [sound]);

  const handleNext = useCallback(() => {
    sound.click();
    if (levelIdx + 1 >= DARK_PATTERN_LEVELS.length) {
      const secs = Math.max(1, Math.round((performance.now() - startMsRef.current) / 1000));
      setElapsedSec(secs);
      const score = calculateResistanceScore(traps);
      const saved = updateBestScore(SLUG, score, { mode: 'higher', label: `${score}/100` });
      setBestScore(readBestScore(SLUG)?.value ?? score);
      setIsNewBest(saved);
      sound.milestone();
      setPhase('summary');
    } else {
      setLevelIdx((prev) => prev + 1);
      setPhase('playing');
    }
  }, [levelIdx, sound, traps]);

  const finalScore = calculateResistanceScore(traps);
  if (!currentLevel) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Level</span>
            <span className="font-mono text-xl font-bold tabular-nums">{levelIdx + 1}/{DARK_PATTERN_LEVELS.length}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Jebakan</span>
            <span className={`font-mono text-xl font-bold tabular-nums ${traps > 0 ? 'text-[#B91C1C] dark:text-[#F87171]' : 'text-[#047857] dark:text-[#4ADE80]'}`}>{traps}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Terbaik</span>
            <span className="font-mono text-xl font-bold tabular-nums">{bestScore > 0 ? `${bestScore}` : '-'}</span>
          </div>
        </div>
        <button type="button" onClick={startMuseum}
          className="inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-1.5 text-xs font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,box-shadow,background-color] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[var(--shadow-md)]">
          <ResetIcon className="h-3.5 w-3.5" />
          {phase === 'intro' ? 'Mulai' : 'Ulangi'}
        </button>
      </div>

      {phase === 'intro' && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-[var(--shadow-md)] sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Museum 10 Dark Patterns UX</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--muted)]">
            Selesaikan 10 simulasi jebakan desain antarmuka dunia nyata. Setiap jebakan yang terklik
            mengurangi Skor Ketahanan Manipulasi Anda.
          </p>
          <button type="button" onClick={startMuseum}
            className="mt-5 inline-flex min-h-[48px] cursor-pointer touch-manipulation items-center rounded-xl bg-[var(--accent)] px-7 py-3 font-display text-base font-bold text-[var(--accent-ink)] shadow-[var(--shadow-md)] transition-[transform,box-shadow,background-color] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[var(--shadow-lg)]">
            Masuk Museum (10 Level)
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <motion.div key={currentLevel.id} initial={reducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring}
          className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)] sm:p-5">
          <div>
            <span className="font-mono text-[11px] font-bold uppercase text-[var(--accent)]">Level {currentLevel.id} / 10</span>
            <h3 className="font-display text-lg font-bold text-[var(--ink)]">{currentLevel.goal}</h3>
          </div>

          {trapBanner && (
            <div role="status" aria-live="polite" className="rounded-xl border border-[#DC2626]/35 bg-[#EF4444]/10 px-3 py-2 text-xs font-bold text-[#991B1B] dark:text-[#FCA5A5]">
              {trapBanner}
            </div>
          )}

          <LevelStage levelId={currentLevel.id} reducedMotion={reducedMotion} onTrap={handleTrap} onPass={handlePass} />
        </motion.div>
      )}

      {phase === 'education' && (
        <motion.div initial={reducedMotion ? false : { opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={spring}
          className="rounded-2xl border border-[#047857]/45 bg-[var(--surface)] p-6 shadow-[var(--shadow-md)]">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#047857] px-3 py-1 text-xs font-bold text-white">
            <CheckIcon className="h-3.5 w-3.5" />
            Lolos Level {currentLevel.id}!
          </div>
          <h3 className="mt-3 font-display text-xl font-bold text-[var(--ink)]">{currentLevel.patternName}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{currentLevel.education}</p>
          <p className="mt-3 rounded-lg border border-[var(--border)]/30 bg-[var(--bg)] p-3 text-xs font-semibold text-[var(--ink)]">
            Tips Nyata: {currentLevel.tip}
          </p>
          <button type="button" onClick={handleNext}
            className="mt-5 inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center rounded-xl bg-[var(--accent)] px-6 py-2.5 text-sm font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,box-shadow,background-color] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[var(--shadow-md)]">
            {levelIdx + 1 >= DARK_PATTERN_LEVELS.length ? 'Lihat Skor Akhir' : 'Level Berikutnya'}
          </button>
        </motion.div>
      )}

      {phase === 'summary' && (
        <motion.div initial={reducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-[var(--shadow-md)] sm:p-8">
          <TrophyIcon className="mx-auto h-10 w-10 text-[var(--accent)]" />
          <h2 className="mt-3 font-display text-2xl font-bold text-[var(--ink)]">
            {isNewBest ? 'Rekor Ketahanan Baru!' : getResistanceTitle(finalScore)}
          </h2>
          <p role="status" aria-live="polite" className="mt-1 font-mono text-4xl font-bold tabular-nums text-[var(--accent)]">{finalScore} / 100</p>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Jebakan terpicu: <strong className="font-mono">{traps}</strong> · Waktu total:{' '}
            <strong className="font-mono">{elapsedSec} dtk</strong>
          </p>
          <button type="button" onClick={startMuseum}
            className="mt-6 inline-flex min-h-[46px] cursor-pointer touch-manipulation items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-2.5 font-display text-base font-bold text-[var(--accent-ink)] shadow-[var(--shadow-md)] transition-[transform,box-shadow,background-color] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[var(--shadow-lg)]">
            <ResetIcon className="h-4 w-4" />
            Ulangi Museum
          </button>
        </motion.div>
      )}
    </div>
  );
}
