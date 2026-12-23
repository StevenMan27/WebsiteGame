import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import {
  ENDLESS_MAX_LIVES,
  SPRINT_DURATION_SEC,
  STREAK_BONUS_INTERVAL,
  STREAK_BONUS_SEC,
  type MathMode,
  type MathPhase,
  type MathQuestion,
  generateQuestion,
  getTierFromSolved,
  getTierLabel,
} from './generator';

const SLUG = 'mental-math-blitz';
const NUMPAD_KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', 'C', '0', '⌫'] as const;
const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:';
const BTN_TRANSITION =
  'transition-[transform,background-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none';
const PRIMARY_BTN =
  `inline-flex min-h-[44px] touch-manipulation cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-sm)] ${BTN_TRANSITION} ${HOVER}hover:-translate-y-0.5 ${HOVER}hover:bg-[var(--accent-hover)] ${HOVER}hover:shadow-[var(--shadow-md)] active:translate-y-0`;

export default function MentalMathBlitz() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const spring = resolveTransition(SPRING_SNAPPY, reducedMotion);

  const [mode, setMode] = useState<MathMode>('sprint');
  const [phase, setPhase] = useState<MathPhase>('idle');
  const [question, setQuestion] = useState<MathQuestion>(() => generateQuestion(1));
  const [input, setInput] = useState<string>('');
  const [score, setScore] = useState<number>(0);
  const [solved, setSolved] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);
  const [lives, setLives] = useState<number>(ENDLESS_MAX_LIVES);
  const [timeLeft, setTimeLeft] = useState<number>(SPRINT_DURATION_SEC);
  const [bonusFlash, setBonusFlash] = useState<boolean>(false);
  const [bestScore, setBestScore] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);

  const timeRef = useRef<number>(SPRINT_DURATION_SEC);
  const scoreRef = useRef<number>(0);
  const bonusTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (bonusTimerRef.current !== null) window.clearTimeout(bonusTimerRef.current);
    };
  }, []);

  const finishGame = useCallback((finalScore: number) => {
    const saved = updateBestScore(SLUG, finalScore, { mode: 'higher', label: `${finalScore} poin` });
    setBestScore(readBestScore(SLUG)?.value ?? finalScore);
    setIsNewBest(saved && finalScore > 0);
    setPhase('gameover');
  }, []);

  useGameLoop(
    (dt) => {
      if (phase !== 'playing' || mode !== 'sprint') return;
      const next = Math.max(0, timeRef.current - dt);
      timeRef.current = next;
      setTimeLeft(next);
      if (next <= 0) {
        sound.milestone();
        finishGame(scoreRef.current);
      }
    },
    { paused: phase !== 'playing' || mode !== 'sprint' },
  );

  const startGame = useCallback(
    (targetMode: MathMode = mode) => {
      sound.click();
      setMode(targetMode);
      setScore(0);
      scoreRef.current = 0;
      setSolved(0);
      setStreak(0);
      setMaxStreak(0);
      setLives(ENDLESS_MAX_LIVES);
      timeRef.current = SPRINT_DURATION_SEC;
      setTimeLeft(SPRINT_DURATION_SEC);
      setInput('');
      setIsNewBest(false);
      setBonusFlash(false);
      setQuestion(generateQuestion(1));
      setPhase('playing');
    },
    [mode, sound],
  );

  const handleCorrect = useCallback(() => {
    const nextSolved = solved + 1;
    const nextStreak = streak + 1;
    const points = question.tier * 10 + Math.min(25, streak * 2);
    const nextScore = scoreRef.current + points;
    scoreRef.current = nextScore;
    setScore(nextScore);
    setSolved(nextSolved);
    setStreak(nextStreak);
    setMaxStreak((prev) => Math.max(prev, nextStreak));
    setInput('');

    if (nextStreak % STREAK_BONUS_INTERVAL === 0) {
      sound.milestone();
      if (mode === 'sprint') {
        timeRef.current = Math.min(120, timeRef.current + STREAK_BONUS_SEC);
        setTimeLeft(timeRef.current);
        setBonusFlash(true);
        if (bonusTimerRef.current !== null) window.clearTimeout(bonusTimerRef.current);
        bonusTimerRef.current = window.setTimeout(() => setBonusFlash(false), 900);
      }
    } else {
      sound.combo(Math.min(12, nextStreak - 1), 330);
    }

    setQuestion(generateQuestion(getTierFromSolved(nextSolved)));
  }, [mode, question.tier, solved, sound, streak]);

  const handleSkipOrWrong = useCallback(() => {
    if (phase !== 'playing') return;
    sound.error();
    setStreak(0);
    setInput('');
    if (mode === 'endless') {
      const nextLives = lives - 1;
      setLives(nextLives);
      if (nextLives <= 0) {
        finishGame(scoreRef.current);
        return;
      }
    }
    setQuestion(generateQuestion(getTierFromSolved(solved)));
  }, [finishGame, lives, mode, phase, solved, sound]);

  const appendDigit = useCallback(
    (digit: string) => {
      if (phase !== 'playing') return;
      if (input.length >= 4) return;
      const next = input + digit;
      if (next === String(question.answer)) {
        handleCorrect();
      } else {
        setInput(next);
      }
    },
    [handleCorrect, input, phase, question.answer],
  );

  const handlePadKey = useCallback(
    (key: string) => {
      if (phase !== 'playing') return;
      if (key === 'C') setInput('');
      else if (key === '⌫') setInput((prev) => prev.slice(0, -1));
      else appendDigit(key);
    },
    [appendDigit, phase],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (phase !== 'playing' || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        appendDigit(event.key);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        setInput((prev) => prev.slice(0, -1));
      } else if (event.key === 'Enter') {
        event.preventDefault();
        if (input === String(question.answer)) handleCorrect();
        else handleSkipOrWrong();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendDigit, handleCorrect, handleSkipOrWrong, input, phase, question.answer]);

  const activeTier = getTierFromSolved(solved);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Skor</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink)]">{score}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Streak</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--accent)]">{streak}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">
              {mode === 'sprint' ? 'Waktu' : 'Nyawa'}
            </span>
            <span className={`font-mono text-xl font-bold tabular-nums ${mode === 'sprint' && timeLeft <= 10 ? 'text-[#B91C1C]' : 'text-[var(--ink)]'}`}>
              {mode === 'sprint' ? `${Math.ceil(timeLeft)}s` : `${lives}/${ENDLESS_MAX_LIVES}`}
            </span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Terbaik</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink)]">{bestScore || '-'}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-0.5" role="group" aria-label="Pilih mode">
            {(['sprint', 'endless'] as const).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => { sound.click(); setMode(m); setPhase('idle'); }}
                className={`min-h-[44px] touch-manipulation cursor-pointer rounded-lg px-3 text-xs font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${mode === m ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : `text-[var(--ink)] ${HOVER}hover:bg-[var(--surface)]`}`}>
                {m === 'sprint' ? 'Sprint 60s' : 'Endless'}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => startGame(mode)} className={`${PRIMARY_BTN} px-4 py-1.5 text-sm font-bold`}>
            <ResetIcon className="h-4 w-4" />
            {phase === 'idle' ? 'Mulai' : 'Ulangi'}
          </button>
        </div>
      </div>

      {phase === 'idle' && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-[var(--shadow-md)] sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Aritmatika Kilat 5 Tier</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[var(--muted)]">
            Jawaban dinilai otomatis begitu digit tepat. Setiap 5 streak beruntun memberi bonus{' '}
            <strong>+{STREAK_BONUS_SEC} detik</strong> di mode Sprint!
          </p>
          <button type="button" onClick={() => startGame(mode)}
            className={`${PRIMARY_BTN} mt-5 px-7 py-3 font-display text-base font-bold ${HOVER}hover:shadow-[var(--shadow-lg)]`}>
            Mulai {mode === 'sprint' ? 'Sprint 60s' : 'Endless 3 Nyawa'}
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="mx-auto max-w-md space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)] sm:p-5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="rounded-full bg-[var(--bg)] px-2.5 py-0.5 text-[var(--ink)]">{getTierLabel(activeTier)}</span>
            {bonusFlash && <span aria-live="polite" className="font-mono font-bold text-[var(--accent)]">+{STREAK_BONUS_SEC}s BONUS!</span>}
          </div>
          <motion.div key={`${solved}-${question.prompt}`} initial={reducedMotion ? false : { x: 18, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={spring}
            aria-live="polite" aria-atomic="true"
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] py-5 text-center font-mono text-3xl font-bold tabular-nums text-[var(--ink)] sm:text-4xl">
            {question.prompt}
          </motion.div>
          <div className="flex items-center gap-2">
            <div className="flex min-h-[52px] flex-1 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] font-mono text-2xl font-bold tabular-nums text-[var(--accent)] shadow-inner" aria-live="polite">
              {input || <span className="text-[var(--muted)]">...</span>}
            </div>
            <button type="button" onClick={handleSkipOrWrong}
              className={`min-h-[52px] touch-manipulation cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-xs font-bold text-[var(--ink)] shadow-[var(--shadow-sm)] ${BTN_TRANSITION} ${HOVER}hover:bg-[var(--surface)] active:scale-95`}>
              Lewati
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {NUMPAD_KEYS.map((key) => (
              <button key={key} type="button" onClick={() => handlePadKey(key)}
                className={`min-h-[52px] touch-manipulation cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg)] font-mono text-xl font-bold text-[var(--ink)] shadow-[var(--shadow-sm)] ${BTN_TRANSITION} ${HOVER}hover:bg-[var(--surface)] ${HOVER}hover:shadow-[var(--shadow-md)] active:scale-95`}>
                {key}
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === 'gameover' && (
        <motion.div initial={reducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-[var(--shadow-md)]">
          <TrophyIcon className="mx-auto h-10 w-10 text-[var(--accent)]" />
          <h2 className="mt-3 font-display text-2xl font-bold text-[var(--ink)]">{isNewBest ? 'Rekor Skor Baru!' : 'Waktu Habis'}</h2>
          <p className="mt-1 font-mono text-4xl font-bold tabular-nums text-[var(--accent)]">{score} poin</p>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Terjawab <strong className="font-mono">{solved}</strong> soal · Streak maks <strong className="font-mono">{maxStreak}</strong>
          </p>
          <button type="button" onClick={() => startGame(mode)}
            className={`${PRIMARY_BTN} mt-5 px-6 py-2.5 font-display text-base font-bold ${HOVER}hover:shadow-[var(--shadow-lg)]`}>
            <ResetIcon className="h-4 w-4" />
            Main Lagi
          </button>
        </motion.div>
      )}
    </div>
  );
}
