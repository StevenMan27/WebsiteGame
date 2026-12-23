import { motion } from 'framer-motion';
import { EASE_OUT_EXPO, resolveTransition } from '../../engine/motionPresets';
import { evaluateGuess } from './logic';
import type { LetterState } from './logic';

export const TILE_COLOR: Record<LetterState, string> = {
  correct: 'bg-[#047857] text-white border-[#047857]',
  present: 'bg-[#B45309] text-white border-[#B45309]',
  absent: 'bg-[#475569] text-white border-[#475569]',
};

export const STATE_LABEL: Record<LetterState, string> = {
  correct: 'benar',
  present: 'posisi salah',
  absent: 'tidak ada',
};

interface WordGridProps {
  readonly guesses: readonly string[];
  readonly current: string;
  readonly phase: 'playing' | 'won' | 'lost';
  readonly target: string;
  readonly lastRowIdx: number;
  readonly revealedCount: number;
  readonly shakeTick: number;
  readonly reducedMotion: boolean;
  readonly maxGuesses: number;
  readonly wordLength: number;
}

export default function WordGrid({
  guesses,
  current,
  phase,
  target,
  lastRowIdx,
  revealedCount,
  shakeTick,
  reducedMotion,
  maxGuesses,
  wordLength,
}: WordGridProps) {
  const shakeTransition = resolveTransition({ duration: 0.28, ease: EASE_OUT_EXPO }, reducedMotion);
  return (
    <div
      className="space-y-1.5"
      style={{ perspective: '700px' }}
      role="grid"
      aria-label="Papan tebakan kata lima huruf"
      aria-rowcount={maxGuesses}
      aria-colcount={wordLength}
    >
      {Array.from({ length: maxGuesses }, (_, row) => {
        const submitted = guesses[row];
        const isCurrent = row === guesses.length && phase === 'playing';
        const evals = submitted ? evaluateGuess(submitted, target) : null;
        const revealed = row < revealedCount;
        const shouldShake = isCurrent && shakeTick > 0;
        return (
          <motion.div
            key={`${row}-${shouldShake ? shakeTick : 0}`}
            role="row"
            animate={shouldShake && !reducedMotion ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
            transition={shakeTransition}
            className="grid grid-cols-5 gap-1.5"
          >
            {Array.from({ length: wordLength }, (_, col) => {
              const ch = submitted ? submitted.charAt(col) : isCurrent ? (current.charAt(col) || '') : '';
              const st = evals && revealed ? (evals[col] ?? 'absent') : null;
              const flip = row === lastRowIdx && submitted !== undefined && !reducedMotion && revealed;
              const winWave = phase === 'won' && row === guesses.length - 1 && !reducedMotion;
              return (
                <motion.div
                  key={col}
                  role="gridcell"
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
                      ? { duration: 0.35, delay: col * 0.08 + 0.4, ease: EASE_OUT_EXPO }
                      : flip
                        ? { duration: 0.42, delay: col * 0.11, ease: EASE_OUT_EXPO }
                        : { duration: 0.12, ease: EASE_OUT_EXPO }
                  }
                  aria-label={st && ch ? `${ch}: ${STATE_LABEL[st]}` : ch || 'kosong'}
                  className={`flex aspect-square items-center justify-center rounded-xl border font-display text-2xl font-bold uppercase shadow-[var(--shadow-sm)] ${
                    st
                      ? TILE_COLOR[st]
                      : ch
                        ? 'border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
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
  );
}
