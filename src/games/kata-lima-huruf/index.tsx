import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { StatsModal } from './StatsModal';
import {
  EMPTY_STATS,
  MAX_GUESSES,
  WORD_LENGTH,
  evaluateGuess,
  getDictionary,
  mergeKeyStates,
  pickTarget,
  recordOutcome,
  todayKey,
  validateStats,
} from './logic';
import type { GuessStats, Lang, LetterState, PlayMode } from './logic';

const SLUG = 'kata-lima-huruf';
const KB_ROWS: readonly (readonly string[])[] = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

const TILE_COLOR: Record<LetterState, string> = {
  correct: 'bg-[#047857] text-white border-[#047857]',
  present: 'bg-[#B45309] text-white border-[#B45309]',
  absent: 'bg-[#475569] text-white border-[#475569]',
};
const KEY_COLOR = TILE_COLOR;
const STATE_LABEL: Record<LetterState, string> = {
  correct: 'benar',
  present: 'posisi salah',
  absent: 'tidak ada',
};

export default function KataLimaHuruf() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [stats, setStats] = useStorageState<GuessStats>('k5_stats', EMPTY_STATS, validateStats);

  const [lang, setLang] = useState<Lang>('id');
  const [mode, setMode] = useState<PlayMode>('daily');
  const [target, setTarget] = useState<string>(() => pickTarget('id', 'daily'));
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState<string>('');
  const [phase, setPhase] = useState<'playing' | 'won' | 'lost'>('playing');
  const [showStats, setShowStats] = useState<boolean>(false);
  const [notice, setNotice] = useState<string>('');
  const [shakeTick, setShakeTick] = useState<number>(0);
  const [lastRowIdx, setLastRowIdx] = useState<number>(-1);
  const [revealedCount, setRevealedCount] = useState<number>(0);
  const noticeTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);

  const dictSet = useMemo(() => new Set(getDictionary(lang)), [lang]);
  const keyStates = useMemo(
    () => mergeKeyStates(guesses.slice(0, revealedCount), target),
    [guesses, revealedCount, target],
  );

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
      if (revealTimerRef.current !== null) window.clearTimeout(revealTimerRef.current);
    };
  }, []);

  const flashNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(''), 2000);
  }, []);

  const startNew = useCallback((nextLang: Lang, nextMode: PlayMode) => {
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
    if (revealTimerRef.current !== null) window.clearTimeout(revealTimerRef.current);
    sound.click();
  }, [sound]);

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
    const delayMs = reducedMotion ? 20 : 880;
    if (revealTimerRef.current !== null) window.clearTimeout(revealTimerRef.current);
    revealTimerRef.current = window.setTimeout(() => {
      setRevealedCount(nextGuesses.length);
    }, delayMs);

    const won = current === target;
    const lost = !won && nextGuesses.length >= MAX_GUESSES;
    if (won || lost) {
      const nextStats = recordOutcome(
        stats,
        won,
        nextGuesses.length,
        mode === 'daily' ? `${lang}:${todayKey()}` : undefined,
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
      sound.tone({ frequency: 520, durationSec: 0.05, volume: 0.035, type: 'triangle' });
    }
  }, [current, dictSet, flashNotice, guesses, lang, mode, phase, reducedMotion, setStats, sound, stats, target]);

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
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') { e.preventDefault(); pressKey('ENTER'); }
      else if (e.key === 'Backspace') pressKey('BACK');
      else if (/^[a-zA-Z]$/.test(e.key)) pressKey(e.key.toUpperCase());
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pressKey]);

  const chip = (active: boolean): string =>
    `min-h-[44px] touch-manipulation rounded-xl border px-3.5 text-xs font-semibold shadow-[var(--shadow-sm)] transition-colors ${
      active
        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
        : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
    }`;

  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(['id', 'en'] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => startNew(l, mode)} className={chip(lang === l)}>
              {l.toUpperCase()}
            </button>
          ))}
          {(['daily', 'free'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => startNew(lang, m)} className={chip(mode === m)}>
              {m === 'daily' ? 'Harian' : 'Bebas'}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <button type="button" onClick={() => setShowStats((v) => !v)} aria-label="Statistik" className="flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]">
            <TrophyIcon className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => startNew(lang, 'free')} aria-label="Kata baru" className="flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]">
            <ResetIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="min-h-[28px] text-center" aria-live="polite">
        {notice && (
          <span className="inline-block rounded-full bg-[#0F172A] px-3.5 py-1 text-xs font-semibold text-white shadow-[var(--shadow-sm)]">
            {notice}
          </span>
        )}
      </div>

      <div className="space-y-1.5" style={{ perspective: '700px' }}>
        {Array.from({ length: MAX_GUESSES }, (_, row) => {
          const submitted = guesses[row];
          const isCurrent = row === guesses.length && phase === 'playing';
          const evals = submitted ? evaluateGuess(submitted, target) : null;
          const shouldShake = isCurrent && shakeTick > 0;
          return (
            <motion.div
              key={`${row}-${shouldShake ? shakeTick : 0}`}
              animate={shouldShake && !reducedMotion ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
              transition={{ duration: 0.28 }}
              className="grid grid-cols-5 gap-1.5"
            >
              {Array.from({ length: WORD_LENGTH }, (_, col) => {
                const ch = submitted ? submitted.charAt(col) : isCurrent ? (current.charAt(col) || '') : '';
                const st = evals ? (evals[col] ?? 'absent') : null;
                const flip = row === lastRowIdx && submitted !== undefined && !reducedMotion;
                const winWave = phase === 'won' && row === guesses.length - 1 && !reducedMotion;
                return (
                  <motion.div
                    key={col}
                    initial={false}
                    animate={
                      winWave
                        ? { y: [0, -10, 0] }
                        : flip
                          ? { rotateX: [0, 90, 0] }
                          : ch && !submitted && !reducedMotion
                            ? { scale: [1.08, 1] }
                            : { scale: 1, y: 0, rotateX: 0 }
                    }
                    transition={
                      winWave
                        ? { duration: 0.35, delay: col * 0.08 + 0.4 }
                        : flip
                          ? { duration: 0.42, delay: col * 0.11 }
                          : { duration: 0.12 }
                    }
                    aria-label={st && ch ? `${ch}: ${STATE_LABEL[st]}` : ch || 'kosong'}
                    className={`flex aspect-square items-center justify-center rounded-xl border font-display text-2xl font-bold uppercase shadow-[var(--shadow-sm)] ${
                      st ? TILE_COLOR[st] : ch ? 'border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--text-primary)]' : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                    }`}
                  >
                    {ch}
                  </motion.div>
                );
              })}
            </motion.div>
          );
        })}
      </div>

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

      <div className="space-y-1.5 pt-1">
        {KB_ROWS.map((row, ri) => (
          <div key={ri} className="flex justify-center gap-1">
            {row.map((key) => {
              const st = keyStates[key];
              const wide = key === 'ENTER' || key === 'BACK';
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => pressKey(key)}
                  className={`h-12 touch-manipulation rounded-lg border font-mono text-xs font-bold shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-100 active:scale-[0.95] ${
                    wide ? 'px-2.5 sm:px-3.5' : 'flex-1 max-w-[38px]'
                  } ${st ? KEY_COLOR[st] : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'}`}
                >
                  {key === 'BACK' ? '⌫' : key}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
