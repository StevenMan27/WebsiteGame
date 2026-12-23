import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { EASE_OUT_EXPO, resolveTransition, SPRING_SNAPPY } from '../../engine/motionPresets';
import { useAppContext } from '../../app/components/AppContext';
import {
  BEST_STROOP_KEY,
  generateStroopPrompt,
  getActiveColors,
  multiplierForCombo,
  SPRINT_DURATION_SEC,
  SURVIVAL_LIVES,
  validateStroopBestMap,
  type StroopBestMap,
  type StroopMode,
  type StroopPrompt,
} from './logic';
import {
  StroopAnswerGrid,
  StroopEndedPanel,
  StroopFeedbackBadge,
  StroopIdlePanel,
  StroopModeToggle,
  StroopStatsBar,
  type StroopFeedback,
} from './StroopPanels';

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
  const [feedback, setFeedback] = useState<StroopFeedback | null>(null);
  const [announcement, setAnnouncement] = useState('');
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
      setFeedback(null);
      setAnnouncement(`Sesi selesai. Skor akhir ${finalScore}.`);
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
    setFeedback(null);
    setPrompt(generateStroopPrompt(0));
    setPromptKey((k) => k + 1);
    setAnnouncement('Permainan dimulai. Pilih warna tinta kata.');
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
        const gained = 10 * mult;
        const nextScore = score + gained;
        setCombo(nextCombo);
        setMaxCombo((prev) => Math.max(prev, nextCombo));
        setCorrectCount(nextCorrect);
        setScore(nextScore);
        setReactionSumMs((prev) => prev + reaction);
        setFeedback({ tone: 'correct', label: 'Benar', detail: `+${gained}` });
        const timeNote =
          mode === 'sprint'
            ? `waktu ${timeLeftRef.current.toFixed(1)} detik`
            : `nyawa ${lives}`;
        setAnnouncement(
          `Benar. Skor ${nextScore}. Kombo ${nextCombo} pengali ${mult}. ${timeNote}.`
        );
        setPrompt((prev) => generateStroopPrompt(nextCorrect, prev));
        setPromptKey((k) => k + 1);
        promptStartRef.current = performance.now();
        sound.combo(Math.min(14, nextCombo), 340);
      } else {
        const nextWrong = wrongCount + 1;
        setWrongCount(nextWrong);
        setCombo(0);
        setShakeTick((t) => t + 1);
        setFeedback({
          tone: 'wrong',
          label: 'Salah',
          detail: `Tinta: ${prompt.inkColor.label}`,
        });
        if (mode === 'survival') {
          const nextLives = lives - 1;
          setLives(nextLives);
          if (nextLives <= 0) {
            setAnnouncement(
              `Salah. Warna tinta ${prompt.inkColor.label}. Nyawa habis. Skor ${score}.`
            );
            finishGame(score, mode);
            return;
          }
          setAnnouncement(
            `Salah. Warna tinta ${prompt.inkColor.label}. Sisa nyawa ${nextLives}.`
          );
        } else {
          setAnnouncement(
            `Salah. Warna tinta ${prompt.inkColor.label}. Waktu ${timeLeftRef.current.toFixed(1)} detik.`
          );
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
      if (event.target instanceof HTMLElement) {
        if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') return;
      }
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
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <StroopModeToggle
        mode={mode}
        disabled={phase === 'playing'}
        onSelect={setMode}
        currentBest={currentBest}
      />

      <StroopStatsBar
        mode={mode}
        score={score}
        combo={combo}
        multiplier={multiplier}
        timeLeft={timeLeft}
        lives={lives}
        colorCount={activeColors.length}
      />

      {phase === 'idle' ? (
        <StroopIdlePanel mode={mode} onStart={() => startGame(mode)} />
      ) : phase === 'playing' ? (
        <div className="space-y-4">
          <motion.div
            key={`box-${shakeTick}`}
            animate={reducedMotion || shakeTick === 0 ? { x: 0 } : { x: [-7, 7, -5, 5, 0] }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[#FFFFFF] shadow-[var(--shadow-md)] min-h-[170px] flex flex-col items-center justify-center p-6 text-center"
          >
            <p className="text-xs font-semibold text-[#475569] mb-2">Pilih WARNA TINTA:</p>
            <motion.p
              key={promptKey}
              initial={reducedMotion ? false : { scale: 0.82, opacity: 0.5 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={resolveTransition(SPRING_SNAPPY, reducedMotion)}
              style={{ color: prompt.inkColor.hex }}
              className="font-display text-5xl sm:text-6xl font-black tracking-wide select-none"
            >
              {prompt.wordColor.label}
            </motion.p>
          </motion.div>

          <div className="min-h-[44px] flex items-center justify-center">
            {feedback ? <StroopFeedbackBadge feedback={feedback} /> : null}
          </div>

          <StroopAnswerGrid options={activeColors} onAnswer={handleAnswer} />
        </div>
      ) : (
        <StroopEndedPanel
          mode={mode}
          score={score}
          accuracy={accuracy}
          avgMs={avgMs}
          maxCombo={maxCombo}
          isNewBest={isNewBest}
          onRestart={() => startGame(mode)}
        />
      )}
    </div>
  );
}
