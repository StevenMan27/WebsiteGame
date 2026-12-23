import { motion, type Transition } from 'framer-motion';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { CHIMP_BENCHMARK, getChimpComparison } from './logic';

const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:';

interface ResultPanelProps {
  reducedMotion: boolean;
  spring: Transition;
  isNewBest: boolean;
  highestCleared: number;
  bestScore: number;
  onRestart: () => void;
}

export function ResultPanel({
  reducedMotion,
  spring,
  isNewBest,
  highestCleared,
  bestScore,
  onRestart,
}: ResultPanelProps) {
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={spring}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-[var(--shadow-md)] sm:p-8"
    >
      <div
        className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-md)]"
        aria-hidden="true"
      >
        <TrophyIcon className="h-6 w-6" />
      </div>
      <h2 className="mt-4 font-display text-2xl font-bold text-[var(--ink)]">
        {isNewBest ? 'Rekor Baru Tercapai!' : 'Sesi Selesai'}
      </h2>
      <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-[var(--accent)]">
        {highestCleared} angka
      </p>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">
        {getChimpComparison(highestCleared)}
      </p>
      <div className="mx-auto mt-5 grid max-w-sm grid-cols-2 gap-3 text-left">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
          <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">
            Patokan Ayumu
          </span>
          <span className="font-mono text-lg font-bold tabular-nums text-[var(--ink)]">
            {CHIMP_BENCHMARK} angka
          </span>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
          <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">
            Rekor Anda
          </span>
          <span className="font-mono text-lg font-bold tabular-nums text-[var(--ink)]">
            {bestScore} angka
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={onRestart}
        className={`mt-6 inline-flex min-h-[48px] touch-manipulation cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 font-display text-base font-bold text-[var(--accent-ink)] shadow-[var(--shadow-md)] transition-[transform,background-color,box-shadow] duration-200 ease-[var(--ease-out-expo)] ${HOVER}hover:-translate-y-0.5 ${HOVER}hover:bg-[var(--accent-hover)] ${HOVER}hover:shadow-[var(--shadow-md)] active:translate-y-0`}
      >
        <ResetIcon className="h-4 w-4" aria-hidden="true" />
        Main Lagi
      </button>
    </motion.div>
  );
}
