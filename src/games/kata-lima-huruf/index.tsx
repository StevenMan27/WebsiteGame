import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { StatsModal } from './StatsModal';
import Keyboard from './Keyboard';
import WordGrid from './WordGrid';
import {
  EMPTY_STATS,
  MAX_GUESSES,
  WORD_LENGTH,
  dailyKey,
  getDictionary,
  isDailyDone,
  mergeKeyStates,
  pickTarget,
  recordOutcome,
  validateStats,
} from './logic';
import type { GuessStats, Lang, PlayMode } from './logic';

const SLUG = 'kata-lima-huruf';
const CONFIRM_MS = 3000;

export default function KataLimaHuruf() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [stats, setStats] = useStorageState<GuessStats>('k5_stats', EMPTY_STATS, validateStats);

  const initialMode: PlayMode = isDailyDone(stats, 'id') ? 'free' : 'daily';
  const [lang, setLang] = useState<Lang>('id');
  const [mode, setMode] = useState<PlayMode>(initialMode);
  const [target, setTarget] = useState<string>(() => pickTarget('id', initialMode));
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState<string>('');
  const [phase, setPhase] = useState<'playing' | 'won' | 'lost'>('playing');
  const [showStats, setShowStats] = useState<boolean>(false);
  const [notice, setNotice] = useState<string>('');
  const [shakeTick, setShakeTick] = useState<number>(0);
  const [lastRowIdx, setLastRowIdx] = useState<number>(-1);
  const [revealedCount, setRevealedCount] = useState<number>(0);
  const [armed, setArmed] = useState<string>('');
  const noticeTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const armTimerRef = useRef<number | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const showStatsRef = useRef(showStats);
  showStatsRef.current = showStats;

  const dictSet = useMemo(() => new Set(getDictionary(lang)), [lang]);
  const keyStates = useMemo(
    () => mergeKeyStates(guesses.slice(0, revealedCount), target),
    [guesses, revealedCount, target],
  );

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
      if (revealTimerRef.current !== null) window.clearTimeout(revealTimerRef.current);
      if (armTimerRef.current !== null) window.clearTimeout(armTimerRef.current);
    };
  }, []);

  const flashNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(''), 2000);
  }, []);

  const disarm = useCallback(() => {
    setArmed('');
    if (armTimerRef.current !== null) {
      window.clearTimeout(armTimerRef.current);
      armTimerRef.current = null;
    }
  }, []);

  const startNew = useCallback((nextLang: Lang, nextMode: PlayMode) => {
    if (revealTimerRef.current !== null) window.clearTimeout(revealTimerRef.current);
    disarm();
    setLang(nextLang);
    setMode(nextMode);
    setTarget(pickTarget(nextLang, nextMode));
    setGuesses([]);
    setCurrent('');
    setPhase('playing');
    setShowStats(false);
    setNotice('');
    setLastRowIdx(-1);
    setRevealedCount(0);
    sound.click();
  }, [disarm, sound]);

  const requestNew = useCallback((key: string, nextLang: Lang, nextMode: PlayMode) => {
    if (nextMode === 'daily' && isDailyDone(stats, nextLang)) {
      startNew(nextLang, 'free');
      flashNotice('Harian hari ini sudah dimainkan. Beralih ke mode Bebas.');
      return;
    }
    const inProgress = phaseRef.current === 'playing' && guesses.length > 0;
    if (inProgress && armed !== key) {
      setArmed(key);
      if (armTimerRef.current !== null) window.clearTimeout(armTimerRef.current);
      armTimerRef.current = window.setTimeout(() => setArmed(''), CONFIRM_MS);
      flashNotice('Tekan sekali lagi untuk memulai ulang.');
      return;
    }
    startNew(nextLang, nextMode);
  }, [armed, flashNotice, guesses.length, startNew, stats]);

  const submitGuess = useCallback(() => {
    if (phase !== 'playing') return;
    if (current.length < WORD_LENGTH) {
      setShakeTick((n) => n + 1);
      flashNotice('Huruf kurang (harus 5 huruf).');
      sound.error();
      return;
    }
    if (!dictSet.has(current)) {
      setShakeTick((n) => n + 1);
      flashNotice(lang === 'id' ? 'Kata belum ada di kamus.' : 'Word not in dictionary.');
      sound.error();
      return;
    }
    const rowIdx = guesses.length;
    const nextGuesses = [...guesses, current];
    setGuesses(nextGuesses);
    setCurrent('');
    setLastRowIdx(rowIdx);
    disarm();

    const won = current === target;
    const lost = !won && nextGuesses.length >= MAX_GUESSES;
    if (revealTimerRef.current !== null) window.clearTimeout(revealTimerRef.current);

    if (won || lost) {
      const nextStats = recordOutcome(
        stats,
        won,
        nextGuesses.length,
        mode === 'daily' ? dailyKey(lang) : undefined,
      );
      setStats(nextStats);
      updateBestScore(SLUG, nextStats.maxStreak);
      setPhase(won ? 'won' : 'lost');
      if (won) sound.milestone();
      else sound.error();
      revealTimerRef.current = window.setTimeout(() => {
        setRevealedCount(nextGuesses.length);
        setShowStats(true);
      }, reducedMotion ? 100 : 920);
    } else {
      revealTimerRef.current = window.setTimeout(() => {
        setRevealedCount(nextGuesses.length);
      }, reducedMotion ? 20 : 880);
      sound.tone({ frequency: 520, durationSec: 0.05, volume: 0.035, type: 'triangle' });
    }
  }, [current, disarm, dictSet, flashNotice, guesses, lang, mode, phase, reducedMotion, setStats, sound, stats, target]);

  const pressKey = useCallback((key: string) => {
    if (phase !== 'playing' || showStats) return;
    if (key === 'ENTER') { submitGuess(); return; }
    if (key === 'BACK' || key === 'BACKSPACE') { setCurrent((prev) => prev.slice(0, -1)); return; }
    if (/^[A-Z]$/.test(key)) {
      setCurrent((prev) => {
        if (prev.length >= WORD_LENGTH) return prev;
        sound.tone({ frequency: 740, durationSec: 0.025, volume: 0.025, type: 'sine' });
        return prev + key;
      });
    }
  }, [phase, showStats, sound, submitGuess]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (showStatsRef.current) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') { e.preventDefault(); pressKey('ENTER'); }
      else if (e.key === 'Backspace') { e.preventDefault(); pressKey('BACK'); }
      else if (/^[a-zA-Z]$/.test(e.key)) pressKey(e.key.toUpperCase());
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pressKey]);

  const chip = (active: boolean, isArmed: boolean): string =>
    `min-h-[44px] min-w-[44px] touch-manipulation rounded-xl border px-3.5 text-xs font-semibold shadow-[var(--shadow-sm)] transition-colors ${
      isArmed
        ? 'border-[#B45309] bg-[#B45309] text-white'
        : active
          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
          : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
    }`;

  const noticeText = armed ? 'Tekan sekali lagi untuk memulai ulang.' : notice;

  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(['id', 'en'] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={lang === l}
              aria-label={l === 'id' ? 'Bahasa Indonesia' : 'Bahasa Inggris'}
              onClick={() => requestNew(`lang-${l}`, l, mode)}
              className={chip(lang === l, armed === `lang-${l}`)}
            >
              {armed === `lang-${l}` ? 'Yakin?' : l.toUpperCase()}
            </button>
          ))}
          {(['daily', 'free'] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => requestNew(`mode-${m}`, lang, m)}
              className={chip(mode === m, armed === `mode-${m}`)}
            >
              {armed === `mode-${m}` ? 'Yakin?' : m === 'daily' ? 'Harian' : 'Bebas'}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setShowStats((v) => !v)}
            aria-label="Statistik"
            aria-haspopup="dialog"
            aria-expanded={showStats}
            className="flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
          >
            <TrophyIcon className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => requestNew('reset', lang, 'free')}
            aria-label={armed === 'reset' ? 'Yakin? Tekan untuk kata baru' : 'Kata baru'}
            className="flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
          >
            <ResetIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="min-h-[28px] text-center" role="status" aria-live="polite">
        {noticeText && (
          <span className="inline-block rounded-full bg-[#0F172A] px-3.5 py-1 text-xs font-semibold text-white shadow-[var(--shadow-sm)]">
            {noticeText}
          </span>
        )}
      </div>

      <WordGrid
        guesses={guesses}
        current={current}
        phase={phase}
        target={target}
        lastRowIdx={lastRowIdx}
        revealedCount={revealedCount}
        shakeTick={shakeTick}
        reducedMotion={reducedMotion}
        maxGuesses={MAX_GUESSES}
        wordLength={WORD_LENGTH}
      />

      {showStats && (
        <StatsModal
          stats={stats}
          target={target}
          phase={phase === 'playing' ? 'stats' : phase}
          isDaily={mode === 'daily'}
          onClose={() => setShowStats(false)}
          onPlayAgain={() => startNew(lang, 'free')}
        />
      )}

      <Keyboard keyStates={keyStates} onPress={pressKey} disabled={phase !== 'playing' || showStats} />
      <p className="sr-only" aria-live="polite">
        {phase === 'playing' ? `Tebakan ${guesses.length} dari ${MAX_GUESSES}` : phase === 'won' ? 'Kamu menang.' : 'Kesempatan habis.'}
      </p>
    </div>
  );
}
