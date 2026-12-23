import { motion, type Transition } from 'framer-motion';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { resolveTransition } from '../../engine/motionPresets';
import {
  DISK_COLORS,
  type PegIndex,
  type PegsState,
  formatSpeedrunMs,
  getDiskTextColor,
} from './logic';

const PEG_INDICES: readonly PegIndex[] = [0, 1, 2];
const PEG_NAMES: Record<PegIndex, string> = { 0: 'Asal', 1: 'Bantu', 2: 'Tujuan' };
const SHAKE_TRANSITION: Transition = { duration: 0.25 };

interface HanoiBoardProps {
  pegs: PegsState;
  diskCount: number;
  selectedPeg: PegIndex | null;
  shakePeg: PegIndex | null;
  optimal: number;
  moves: number;
  elapsedMs: number;
  solved: boolean;
  usedDemo: boolean;
  isAutoSolving: boolean;
  notice: string;
  reducedMotion: boolean;
  spring: Transition;
  onPegInteract: (pegIdx: PegIndex) => void;
  onReset: () => void;
}

export function HanoiBoard({
  pegs,
  diskCount,
  selectedPeg,
  shakePeg,
  optimal,
  moves,
  elapsedMs,
  solved,
  usedDemo,
  isAutoSolving,
  notice,
  reducedMotion,
  spring,
  onPegInteract,
  onReset,
}: HanoiBoardProps) {
  const shakeTransition = resolveTransition(SHAKE_TRANSITION, reducedMotion);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)] sm:p-6">
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {solved
          ? `Selesai dalam ${formatSpeedrunMs(elapsedMs)} dengan ${moves} langkah.`
          : `Langkah ${moves} dari ${optimal}. ${notice}`}
      </p>
      <div className="mb-3 flex min-h-[20px] items-center justify-between gap-2 text-xs font-semibold">
        <span className={shakePeg !== null ? 'text-[var(--status-danger)]' : 'text-[var(--muted)]'}>
          {notice || 'Pindahkan semua cakram ke Tiang 3 (Tujuan).'}
        </span>
        <span className="shrink-0 font-mono text-[var(--muted)]">
          Optimal: 2^{diskCount}-1 = {optimal}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {PEG_INDICES.map((pegIdx) => {
          const stack = pegs[pegIdx];
          const isSelected = selectedPeg === pegIdx;
          const isShaking = shakePeg === pegIdx;
          return (
            <motion.button
              key={pegIdx}
              type="button"
              onClick={() => onPegInteract(pegIdx)}
              disabled={isAutoSolving}
              animate={isShaking && !reducedMotion ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
              transition={shakeTransition}
              aria-label={`Tiang ${pegIdx + 1}, berisi ${stack.length} cakram`}
              aria-pressed={isSelected}
              className={`relative flex h-[240px] min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer flex-col items-center justify-end rounded-2xl border pb-4 pt-8 transition-colors duration-200 ease-[var(--ease-out-expo)] sm:h-[268px] ${
                isSelected
                  ? 'border-[var(--accent)] bg-[var(--accent)]/8 shadow-[var(--shadow-md)]'
                  : 'border-[var(--border)] bg-[var(--bg)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--surface)]'
              } disabled:cursor-default`}
            >
              <span className="absolute top-2.5 font-mono text-[11px] font-bold text-[var(--muted)]">
                [{pegIdx + 1}] {PEG_NAMES[pegIdx]}
              </span>
              <div
                className="absolute bottom-3.5 top-9 w-2.5 rounded-full bg-gradient-to-r from-slate-400 via-slate-300 to-slate-500 shadow-inner dark:from-slate-600 dark:via-slate-500 dark:to-slate-700"
                aria-hidden="true"
              />
              <div className="relative z-10 flex w-full flex-col-reverse items-center gap-1 px-2">
                {stack.map((diskSize, idx) => {
                  const isLifted = isSelected && idx === stack.length - 1;
                  const widthPct = 28 + (diskSize / diskCount) * 66;
                  const color = DISK_COLORS[(diskSize - 1) % DISK_COLORS.length] ?? '#2563EB';
                  return (
                    <motion.div
                      key={diskSize}
                      layout
                      transition={spring}
                      style={{ width: `${widthPct}%`, backgroundColor: color, color: getDiskTextColor(color) }}
                      animate={{ y: isLifted ? -20 : 0 }}
                      className="flex h-5 items-center justify-center rounded-full border border-white/40 font-mono text-[10px] font-bold shadow-[var(--shadow-sm)] sm:h-6"
                    >
                      {diskSize}
                    </motion.div>
                  );
                })}
              </div>
              <div
                className="absolute bottom-0 left-0 right-0 h-3 rounded-b-2xl bg-gradient-to-b from-slate-600 to-slate-800"
                aria-hidden="true"
              />
            </motion.button>
          );
        })}
      </div>

      {solved && (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
          className="mx-auto mt-5 max-w-md rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-center shadow-[var(--shadow-sm)]"
        >
          <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--ink)]">
            <TrophyIcon className="h-5 w-5 text-[var(--accent)]" />
            {usedDemo ? 'Demo Auto-Solve Selesai' : `Selesai dalam ${formatSpeedrunMs(elapsedMs)}!`}
          </div>
          <p className="mt-1 font-mono text-sm text-[var(--muted)]">
            {moves} / {optimal} langkah
          </p>
          <button
            type="button"
            onClick={onReset}
            className="mt-3 inline-flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2 text-sm font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-colors duration-200 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
          >
            <ResetIcon className="h-4 w-4" />
            Main Manual
          </button>
        </motion.div>
      )}
    </div>
  );
}
