import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { resolveTransition, SPRING_SNAPPY } from '../../engine/motionPresets';
import { useAppContext } from '../../app/components/AppContext';
import {
  BEST_STROOP_KEY,
  generateStroopPrompt,
  getActiveColors,
  multiplierForCombo,
  SPRINT_DURATION_SEC,
  SURVIVAL_LIVES,
  UNLOCK_SIX_COLORS_SCORE,
  validateStroopBestMap,
  type StroopBestMap,
  type StroopMode,
  type StroopPrompt,
} from './logic';

type Phase = 'idle' | 'playing' | 'ended';

export default function StroopColorClashGame() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [mode, setMode] = useState<StroopMode>('sprint');
  const [phase, setPhase] = useState<Phase>('idle');
  const [prompt, setPrompt] = useState<StroopPrompt>(() => generateStroopPrompt(0));
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [lives, setLives] = useState(SURVIVAL_LIVES);
  const [timeLeft, setTimeLeft] = useState(SPRINT_DURATION_SEC);
  const [reactionSumMs, setReactionSumMs] = useState(0);
  const [shakeTick, setShakeTick] = useState(0);
  const [promptKey, setPromptKey] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [bestMap, setBestMap] = useStorageState<StroopBestMap>(
    BEST_STROOP_KEY,
    {},
    validateStroopBestMap
  );

  const promptStartRef = useRef(0);
  const timeLeftRef = useRef(SPRINT_DURATION_SEC);

  const finishGame = useCallback(
    (finalScore: number, activeMode: StroopMode): void => {
      setPhase('ended');
      const prevBest = bestMap[activeMode] ?? 0;
      const improved = finalScore > prevBest;
      setIsNewBest(improved);
      if (improved) {
        setBestMap((prev) => ({ ...prev, [activeMode]: finalScore }));
        sound.milestone();
      } else {
        sound.error();
      }
      updateBestScore('stroop-color-clash', finalScore, {
        mode: 'higher',
        label: `${finalScore} pts`,
      });
    },
    [bestMap, setBestMap, sound]
  );

  const tick = useCallback(
    (dt: number): void => {
      if (phase !== 'playing' || mode !== 'sprint') return;
      const next = Math.max(0, timeLeftRef.current - dt);
      timeLeftRef.current = next;
      if (next === 0) {
        setTimeLeft(0);
        finishGame(score, mode);
      } else {
        setTimeLeft(next);
      }
    },
    [phase, mode, score, finishGame]
  );

  useGameLoop(tick, { paused: phase !== 'playing' || mode !== 'sprint' });

  const startGame = (nextMode: StroopMode = mode): void => {
    setMode(nextMode);
    setScore(0);
    setCorrectCount(0);
    setWrongCount(0);
    setCombo(0);
    setMaxCombo(0);
    setLives(SURVIVAL_LIVES);
    setTimeLeft(SPRINT_DURATION_SEC);
    timeLeftRef.current = SPRINT_DURATION_SEC;
    setReactionSumMs(0);
    setIsNewBest(false);
    setPrompt(generateStroopPrompt(0));
    setPromptKey((k) => k + 1);
    promptStartRef.current = performance.now();
    setPhase('playing');
    sound.click();
  };

  const handleAnswer = useCallback(
    (colorId: string): void => {
      if (phase !== 'playing') return;
      const reaction = Math.max(1, performance.now() - promptStartRef.current);

      if (colorId === prompt.inkColor.id) {
        const nextCombo = combo + 1;
        const mult = multiplierForCombo(nextCombo);
        const nextCorrect = correctCount + 1;
        const nextScore = score + 10 * mult;
        setCombo(nextCombo);
        setMaxCombo((prev) => Math.max(prev, nextCombo));
        setCorrectCount(nextCorrect);
        setScore(nextScore);
        setReactionSumMs((prev) => prev + reaction);
        setPrompt((prev) => generateStroopPrompt(nextCorrect, prev));
        setPromptKey((k) => k + 1);
        promptStartRef.current = performance.now();
        sound.combo(Math.min(14, nextCombo), 340);
      } else {
        const nextWrong = wrongCount + 1;
        setWrongCount(nextWrong);
        setCombo(0);
        setShakeTick((t) => t + 1);
        if (mode === 'survival') {
          const nextLives = lives - 1;
          setLives(nextLives);
          if (nextLives <= 0) {
            finishGame(score, mode);
            return;
          }
        }
        sound.error();
        setPrompt((prev) => generateStroopPrompt(correctCount, prev));
        setPromptKey((k) => k + 1);
        promptStartRef.current = performance.now();
      }
    },
    [phase, prompt, combo, correctCount, wrongCount, score, mode, lives, finishGame, sound]
  );

  const activeColors = getActiveColors(correctCount);

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;
      const idx = Number(event.key) - 1;
      if (idx >= 0 && idx < activeColors.length) {
        const opt = activeColors[idx];
        if (opt) {
          event.preventDefault();
          handleAnswer(opt.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, activeColors, handleAnswer]);

  const totalAttempts = correctCount + wrongCount;
  const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 0;
  const avgMs = correctCount > 0 ? Math.round(reactionSumMs / correctCount) : 0;
  const multiplier = multiplierForCombo(combo);
  const currentBest = bestMap[mode] ?? 0;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Mode Stroop" className="inline-flex gap-2">
          {(
            [
              ['sprint', 'Sprint 45s'],
              ['survival', 'Survival 3 Nyawa'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              disabled={phase === 'playing'}
              aria-pressed={mode === id}
              onClick={() => setMode(id)}
              className={`tactile-btn-flat min-h-[42px] px-3.5 text-xs sm:text-sm font-bold ${
                mode === id
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <span className="font-mono text-xs sm:text-sm font-bold text-[var(--text-secondary)] tabular-nums">
          Best {mode}: <span className="text-[var(--status-success)]">{currentBest}</span>
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] px-4 py-3 font-mono tabular-nums">
        <div>
          <span className="block text-[11px] font-sans font-semibold text-[var(--text-secondary)]">Skor</span>
          <span className="text-xl font-bold text-[var(--accent)]">{score}</span>
        </div>
        <div>
          <span className="block text-[11px] font-sans font-semibold text-[var(--text-secondary)]">Kombo</span>
          <span className="text-xl font-bold text-[var(--status-warning)]">
            {combo} <span className="text-xs">(x{multiplier})</span>
          </span>
        </div>
        <div>
          <span className="block text-[11px] font-sans font-semibold text-[var(--text-secondary)]">
            {mode === 'sprint' ? 'Waktu' : 'Nyawa'}
          </span>
          <span
            className={`text-xl font-bold ${
              (mode === 'sprint' && timeLeft <= 10) || (mode === 'survival' && lives <= 1)
                ? 'text-[var(--status-danger)]'
                : 'text-[var(--text-primary)]'
            }`}
          >
            {mode === 'sprint' ? `${timeLeft.toFixed(1)}s` : `${lives}/${SURVIVAL_LIVES}`}
          </span>
        </div>
        <div>
          <span className="block text-[11px] font-sans font-semibold text-[var(--text-secondary)]">Palet</span>
          <span className="text-base font-bold">{activeColors.length} warna</span>
        </div>
      </div>

      {phase === 'idle' ? (
        <div className="rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)] p-8 text-center space-y-4">
          <h2 className="text-2xl font-bold">Pilih Warna Tinta, Bukan Kata!</h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
            Dimulai dengan 4 warna, naik menjadi 6 warna setelah {UNLOCK_SIX_COLORS_SCORE} jawaban
            benar. Gunakan klik atau tombol angka 1-6 di keyboard.
          </p>
          <button
            type="button"
            onClick={() => startGame(mode)}
            className="tactile-btn min-h-[48px] px-7 text-base font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
          >
            Mulai {mode === 'sprint' ? 'Sprint 45s' : 'Survival'}
          </button>
        </div>
      ) : phase === 'playing' ? (
        <div className="space-y-4">
          <motion.div
            key={`box-${shakeTick}`}
            animate={!reducedMotion && shakeTick > 0 ? { x: [-7, 7, -5, 5, 0] } : undefined}
            transition={{ duration: 0.18 }}
            className="rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[#FFFFFF] shadow-[var(--shadow-lg)] min-h-[170px] flex flex-col items-center justify-center p-6 text-center"
          >
            <p className="text-xs font-semibold text-[#475569] mb-2">Pilih WARNA TINTA:</p>
            <motion.p
              key={promptKey}
              initial={{ scale: 0.82, opacity: 0.5 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={resolveTransition(SPRING_SNAPPY, reducedMotion)}
              style={{ color: prompt.inkColor.hex }}
              className="font-display text-5xl sm:text-6xl font-black tracking-wide select-none"
            >
              {prompt.wordColor.label}
            </motion.p>
          </motion.div>

          <div className={`grid gap-3 ${activeColors.length > 4 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'}`}>
            {activeColors.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleAnswer(opt.id)}
                style={{ backgroundColor: opt.hex, color: opt.inkOnBg }}
                className="tactile-btn min-h-[58px] px-4 text-base font-bold flex items-center justify-between gap-2"
              >
                <span>{opt.label}</span>
                <kbd className="hidden sm:inline-block font-mono text-xs px-1.5 py-0.5 rounded bg-black/20">
                  {opt.key}
                </kbd>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)] p-6 text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <h2 className="text-2xl font-bold">Sesi Selesai!</h2>
            {isNewBest && (
              <span className="px-2 py-0.5 rounded-[var(--radius-badge)] border-2 border-[#0F172A] bg-[#F59E0B] text-[#0F172A] font-mono text-xs font-bold">
                NEW BEST!
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
            <div className="rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5">
              <p className="text-[11px] font-sans text-[var(--text-secondary)]">Skor</p>
              <p className="text-lg font-bold text-[var(--accent)]">{score}</p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5">
              <p className="text-[11px] font-sans text-[var(--text-secondary)]">Akurasi</p>
              <p className="text-lg font-bold text-[var(--status-success)]">{accuracy}%</p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5">
              <p className="text-[11px] font-sans text-[var(--text-secondary)]">Rata-rata</p>
              <p className="text-lg font-bold">{avgMs} ms</p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5">
              <p className="text-[11px] font-sans text-[var(--text-secondary)]">Max Kombo</p>
              <p className="text-lg font-bold text-[var(--status-warning)]">{maxCombo}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => startGame(mode)}
            className="tactile-btn min-h-[46px] px-6 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
          >
            Main Lagi
          </button>
        </div>
      )}
    </div>
  );
}
