import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { EASE_OUT_EXPO } from '../../engine/motionPresets';
import type { GuessStats } from './logic';

interface Props {
  stats: GuessStats;
  target: string;
  phase: 'won' | 'lost' | 'stats';
  onClose: () => void;
  onPlayAgain: () => void;
  isDaily: boolean;
}

export function StatsModal({ stats, target, phase, onClose, onPlayAgain, isDaily }: Props) {
  const { reducedMotion } = useAppContext();
  const winRate = stats.played === 0 ? 0 : Math.round((stats.won / stats.played) * 100);
  const maxBar = Math.max(1, ...stats.dist);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-label="Statistik Kata Lima Huruf"
      initial={reducedMotion ? false : { opacity: 0, scale: 0.97, y: 6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.2, ease: EASE_OUT_EXPO }}
      className="space-y-4 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-md)]"
    >
      {phase !== 'stats' && (
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-3.5 text-center">
          <p className="font-display text-xl font-bold text-[var(--text-primary)]">
            {phase === 'won' ? 'Luar biasa! Tebakan tepat.' : 'Kesempatan habis'}
          </p>
          <p className="mt-1 font-mono text-sm tracking-widest text-[var(--text-secondary)]">
            KATA: <span className="font-bold text-[var(--text-primary)]">{target}</span>
          </p>
        </div>
      )}

      <div className="grid grid-cols-4 gap-2 text-center font-mono tabular-nums text-[var(--text-primary)]">
        {[
          { label: 'Main', value: String(stats.played) },
          { label: 'Menang', value: `${winRate}%` },
          { label: 'Streak', value: String(stats.streak) },
          { label: 'Terbaik', value: String(stats.maxStreak), trophy: true },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5">
            <div className="flex items-center justify-center gap-0.5 text-xl font-bold">
              {item.trophy && <TrophyIcon className="h-4 w-4 text-[#D97706]" />}
              {item.value}
            </div>
            <div className="text-[10px] font-semibold uppercase text-[var(--text-secondary)]">{item.label}</div>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Distribusi Tebakan</p>
        {stats.dist.map((count, i) => {
          const scale = Math.max(0.08, count / maxBar);
          return (
            <div key={i} className="flex items-center gap-2 font-mono text-xs tabular-nums">
              <span className="w-3 font-bold text-[var(--text-primary)]">{i + 1}</span>
              <div className="relative h-6 flex-1 overflow-hidden rounded-lg bg-[var(--bg-subtle)]">
                <motion.div
                  initial={reducedMotion ? false : { scaleX: 0 }}
                  animate={{ scaleX: scale }}
                  transition={{ duration: reducedMotion ? 0 : 0.35, delay: reducedMotion ? 0 : i * 0.04, ease: EASE_OUT_EXPO }}
                  className="h-full w-full origin-left rounded-lg bg-[var(--accent)]"
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 font-bold text-[var(--text-primary)]">
                  {count}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        {phase !== 'stats' && (
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
          >
            <ResetIcon className="h-4 w-4" />
            {isDaily ? 'Coba Mode Bebas' : 'Kata Baru'}
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] touch-manipulation rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]"
        >
          Tutup
        </button>
      </div>
    </motion.div>
  );
}
