import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CATEGORY_LABELS, DURATION_LABELS, type GameMeta } from '../../registry/types';
import { readBestScore } from '../../engine/useStorage';
import { resolveTransition, TRANSITION_PANEL } from '../../engine/motionPresets';
import { useAppContext } from './AppContext';
import { CloseIcon, TrophyIcon } from './Icons';

interface InstructionModalProps {
  open: boolean;
  meta: GameMeta;
  onClose: () => void;
}

export function InstructionModal({ open, meta, onClose }: InstructionModalProps) {
  const { reducedMotion } = useAppContext();
  const best = open ? readBestScore(meta.slug) : null;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="instruction-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={resolveTransition(TRANSITION_PANEL, reducedMotion)}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1120]/70 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={resolveTransition(TRANSITION_PANEL, reducedMotion)}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[var(--bg-surface)] text-[var(--text-primary)] border-2 border-[var(--border-strong)] rounded-[var(--radius-card)] shadow-[var(--shadow-lg)] p-5 sm:p-6 space-y-5 max-h-[88dvh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono font-bold text-[var(--text-secondary)] tabular-nums mb-1">
                  #{String(meta.id).padStart(2, '0')} &bull; {CATEGORY_LABELS[meta.category]} &bull;{' '}
                  {DURATION_LABELS[meta.duration]}
                </p>
                <h2 id="instruction-modal-title" className="text-xl font-bold leading-tight">
                  Panduan: {meta.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup panduan"
                onClick={onClose}
                className="tactile-btn-flat shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{meta.tagline}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-[var(--radius-control)] border-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] p-3.5">
                <h3 className="text-sm font-bold mb-2">Kontrol Desktop</h3>
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {meta.controls.desktop.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-mono font-bold text-[var(--accent)]">&bull;</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[var(--radius-control)] border-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] p-3.5">
                <h3 className="text-sm font-bold mb-2">Kontrol Mobile</h3>
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {meta.controls.mobile.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-mono font-bold text-[var(--accent)]">&bull;</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {best !== null && (
              <div className="flex items-center justify-between gap-3 rounded-[var(--radius-control)] border-2 border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] px-3.5 py-2.5">
                <span className="inline-flex items-center gap-2 text-xs font-bold">
                  <TrophyIcon className="w-4 h-4" />
                  <span>{meta.bestScoreLabel ?? 'Rekor Terbaik Lokal'}</span>
                </span>
                <span className="font-mono text-sm font-bold tabular-nums">
                  {best.label ?? best.value}
                </span>
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={onClose}
                className="tactile-btn min-h-[44px] px-5 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
              >
                Mengerti, Kembali Bermain
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
