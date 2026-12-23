import { AnimatePresence, motion } from 'framer-motion';
import type { Transition } from 'framer-motion';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { PRIMARY_BTN } from './EchoControls';

interface EchoGameOverPanelProps {
  readonly open: boolean;
  readonly reducedMotion: boolean;
  readonly isNewBest: boolean;
  readonly mode: number;
  readonly completedSteps: number;
  readonly bestSeq: number;
  readonly panelSpring: Transition;
  readonly onRetry: () => void;
}

export default function EchoGameOverPanel({
  open,
  reducedMotion,
  isNewBest,
  mode,
  completedSteps,
  bestSeq,
  panelSpring,
  onRetry,
}: EchoGameOverPanelProps) {
  return (
    <AnimatePresence>
      {open && (
<motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6 }}
            transition={panelSpring}
            className="mx-auto mt-6 max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-5 text-center shadow-[var(--shadow-sm)]"
          >
            <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--text-primary)]"><TrophyIcon className="h-5 w-5 text-[var(--accent)]" />{isNewBest ? 'Rekor Urutan Baru' : 'Permainan Selesai'}</div>
            <p className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-[var(--accent)]">{completedSteps} langkah benar</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Mode {mode} Pad - Rekor tersimpan: <strong className="font-mono tabular-nums text-[var(--text-primary)]">{bestSeq}</strong></p>
            <button type="button" onClick={onRetry} className={`${PRIMARY_BTN} mt-4 px-5 py-2.5`}><ResetIcon className="h-4 w-4" />Coba Lagi</button>
          </motion.div>
      )}
    </AnimatePresence>
  );
}
