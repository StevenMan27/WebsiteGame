import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useSound } from '../../engine/useSound';
import { updateBestScore } from '../../engine/useStorage';
import { resolveTransition, SPRING_BOUNCY } from '../../engine/motionPresets';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon } from '../../app/components/Icons';
import {
  formatThickness,
  getMilestoneForFold,
  MAX_COSMIC_FOLD,
  MOON_DISTANCE_KM,
  MOON_FOLD,
  thicknessMmAtFold,
} from './data';
import { PaperStackSvg } from './PaperStackSvg';

export default function PaperFoldToMoonGame() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [fold, setFold] = useState(0);
  const [cosmicUnlocked, setCosmicUnlocked] = useState(false);

  const maxFold = cosmicUnlocked ? MAX_COSMIC_FOLD : MOON_FOLD;
  const thicknessMm = useMemo(() => thicknessMmAtFold(fold), [fold]);
  const thicknessKm = thicknessMm / 1_000_000;
  const moonRatioPercent = Math.min(100, (thicknessKm / MOON_DISTANCE_KM) * 100);
  const milestone = useMemo(() => getMilestoneForFold(fold), [fold]);
  const announcement = `Lipatan ke-${fold} dari ${maxFold}. Ketebalan total ${formatThickness(thicknessMm)}. Ketinggian: ${milestone.name}.`;

  const setClampedFold = useCallback(
    (next: number, playAudio = true): void => {
      const clamped = Math.max(0, Math.min(maxFold, Math.round(next)));
      setFold((prev) => {
        if (prev === clamped) return prev;
        if (playAudio) {
          if (clamped === MOON_FOLD || clamped === MAX_COSMIC_FOLD) {
            sound.milestone();
          } else {
            sound.combo(Math.min(14, Math.floor(clamped / 3)), 290);
          }
        }
        updateBestScore('paper-fold-to-moon', clamped, {
          mode: 'higher',
          label: `#${clamped}`,
        });
        return clamped;
      });
    },
    [maxFold, sound]
  );

  const handleFold = useCallback(() => setClampedFold(fold + 1), [fold, setClampedFold]);
  const handleUnfold = useCallback(() => setClampedFold(fold - 1), [fold, setClampedFold]);
  const handleReset = useCallback(() => {
    setFold(0);
    sound.click();
  }, [sound]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (event.code === 'Space' || event.key === 'ArrowRight') {
        event.preventDefault();
        handleFold();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleUnfold();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleFold, handleUnfold]);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] p-3">
          <p className="text-[11px] font-semibold text-[var(--text-secondary)]">Jumlah Lipatan</p>
          <p className="font-mono text-2xl font-bold tabular-nums">
            {fold}
            <span className="text-sm text-[var(--text-secondary)]">/{maxFold}</span>
          </p>
        </div>
        <div className="col-span-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] p-3">
          <p className="text-[11px] font-semibold text-[var(--text-secondary)]">Ketebalan Total</p>
          <p className="font-mono text-2xl font-bold text-[var(--accent)] tabular-nums truncate">
            {formatThickness(thicknessMm)}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] p-3">
          <p className="text-[11px] font-semibold text-[var(--text-secondary)]">Menuju Bulan</p>
          <p className="font-mono text-2xl font-bold text-[var(--status-success)] tabular-nums">
            {moonRatioPercent < 0.01 && fold > 0
              ? '<0.01%'
              : `${moonRatioPercent.toFixed(moonRatioPercent < 10 ? 2 : 0)}%`}
          </p>
        </div>
      </div>

      {/* Real Earth -> Moon / Universe visual scale bridge */}
      <div className="rounded-2xl bg-[#0B1120] border border-white/10 p-4 flex items-center gap-3">
        <img src="./images/space/earth.jpg" alt="Bumi" width={48} height={48} className="w-12 h-12 rounded-full object-cover mix-blend-screen shrink-0" />
        <div className="flex-1 h-2 rounded-full bg-white/15 overflow-hidden">
          <div className="h-full bg-[#38BDF8] rounded-full transition-[width] duration-300 ease-[var(--ease-out-expo)] motion-reduce:transition-none" style={{ width: `${Math.min(100, (fold / maxFold) * 100)}%` }} />
        </div>
        <img
          src={cosmicUnlocked ? './images/space/universe.jpg' : './images/space/moon.jpg'}
          alt={cosmicUnlocked ? 'Observable Universe' : 'Bulan'}
          width={48}
          height={48}
          className="w-12 h-12 rounded-full object-cover mix-blend-screen shrink-0"
        />
      </div>

      <PaperStackSvg fold={fold} milestone={milestone} reducedMotion={reducedMotion} />

      <motion.div
        key={milestone.fold}
        initial={{ opacity: 0.5, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={resolveTransition(SPRING_BOUNCY, reducedMotion)}
        className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-4 sm:p-5 space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">{milestone.name}</h2>
          <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-[var(--radius-badge)] border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] tabular-nums">
            {fold >= MOON_FOLD ? 'Bulan Tercapai!' : `Sisa ${MOON_FOLD - fold} lipatan ke Bulan`}
          </span>
        </div>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{milestone.fact}</p>

        <div className="pt-2">
          <label htmlFor="pf-range" className="sr-only">
            Pilih jumlah lipatan
          </label>
          <input
            id="pf-range"
            type="range"
            min={0}
            max={maxFold}
            value={fold}
            onChange={(e) => setClampedFold(Number(e.target.value), false)}
            className="w-full min-h-[44px] min-w-[44px] touch-manipulation accent-[#2563EB] cursor-pointer transition-[accent-color,transform] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:accent-[#1D4ED8]"
          />
          <div className="flex justify-between font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
            <span>0 (0,1 mm)</span>
            <span>42 (Bulan)</span>
            {cosmicUnlocked && <span>103 (Alam Semesta)</span>}
          </div>
        </div>
      </motion.div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={fold <= 0}
            onClick={handleUnfold}
            className="tactile-btn min-h-[48px] min-w-[44px] touch-manipulation px-5 text-sm font-bold bg-[var(--bg-surface)] text-[var(--text-primary)] transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
          >
            Buka (-1)
          </button>
          <button
            type="button"
            disabled={fold >= maxFold}
            onClick={handleFold}
            className="tactile-btn min-h-[48px] min-w-[44px] touch-manipulation px-6 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)] transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
          >
            Lipat (+1)
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset lipatan ke nol"
            className="tactile-btn-flat inline-flex items-center gap-1.5 min-h-[48px] min-w-[44px] touch-manipulation px-4 text-sm font-semibold bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]"
          >
            <ResetIcon className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>

        {(fold >= MOON_FOLD || cosmicUnlocked) && (
          <button
            type="button"
            aria-pressed={cosmicUnlocked}
            onClick={() => {
              const next = !cosmicUnlocked;
              setCosmicUnlocked(next);
              if (!next && fold > MOON_FOLD) setFold(MOON_FOLD);
              sound.milestone();
            }}
            className={`tactile-btn min-h-[48px] min-w-[44px] touch-manipulation px-4 text-xs sm:text-sm font-bold transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${
              cosmicUnlocked
                ? 'bg-[#0F172A] text-[#FDE68A] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#1E293B]'
                : 'bg-[#F59E0B] text-[#0F172A] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#FBBF24]'
            }`}
          >
            {cosmicUnlocked ? 'Mode Kosmik Aktif (103)' : 'Buka Mode Kosmik (103)'}
          </button>
        )}
      </div>
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
