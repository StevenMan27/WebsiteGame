import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_LABELS, type GameMeta } from '../../registry/types';
import { useAppContext } from './AppContext';
import {
  ArrowLeftIcon,
  InfoIcon,
  MoonIcon,
  MotionIcon,
  ResetIcon,
  SaveIcon,
  SunIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from './Icons';
import { InstructionModal } from './InstructionModal';
import { SaveSlotModal, type SaveSlotBridge } from './SaveSlotModal';

interface GameShellProps {
  meta: GameMeta;
  hud?: ReactNode;
  onReset?: () => void;
  saveBridge?: SaveSlotBridge | null;
  children: ReactNode;
}

export function GameShell({ meta, hud, onReset, saveBridge = null, children }: GameShellProps) {
  const {
    theme,
    toggleTheme,
    soundMuted,
    toggleSound,
    reducedMotion,
    toggleReducedMotion,
  } = useAppContext();
  const [infoOpen, setInfoOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const confirmTimer = useRef<number | null>(null);

  const handleCloseInfo = useCallback(() => setInfoOpen(false), []);
  const handleCloseSave = useCallback(() => setSaveOpen(false), []);

  useEffect(() => {
    return () => {
      if (confirmTimer.current !== null) {
        window.clearTimeout(confirmTimer.current);
      }
    };
  }, []);

  const handleResetClick = useCallback(() => {
    if (!onReset) return;
    if (confirmReset) {
      if (confirmTimer.current !== null) window.clearTimeout(confirmTimer.current);
      confirmTimer.current = null;
      setConfirmReset(false);
      onReset();
      return;
    }
    setConfirmReset(true);
    confirmTimer.current = window.setTimeout(() => {
      setConfirmReset(false);
      confirmTimer.current = null;
    }, 3500);
  }, [confirmReset, onReset]);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-30 bg-[var(--bg-canvas)]/88 backdrop-blur-md border-b border-[var(--border-strong)]">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/"
              className="tactile-btn-flat inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap shrink-0 shadow-[var(--shadow-sm)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent)]"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              <span>Hub</span>
            </Link>

            <div className="min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="text-base sm:text-lg font-bold tracking-tight truncate leading-tight">
                  {meta.title}
                </h1>
                <span className="hidden md:inline-block px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] whitespace-nowrap">
                  {CATEGORY_LABELS[meta.category]}
                </span>
              </div>
            </div>
          </div>

          {hud && (
            <div className="flex items-center gap-2 font-mono text-xs sm:text-sm tabular-nums">
              {hud}
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label="Buka panduan permainan"
              title="Panduan"
              className="tactile-btn-flat min-w-[44px] min-h-[44px] px-3 rounded-full inline-flex items-center justify-center gap-1.5 bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-semibold [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent)]"
            >
              <InfoIcon className="w-4 h-4" />
              <span className="hidden xl:inline">Panduan</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundMuted ? 'Aktifkan suara' : 'Bisukan suara'}
              aria-pressed={!soundMuted}
              title={soundMuted ? 'Suara mati' : 'Suara aktif'}
              className="tactile-btn-flat min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent)]"
            >
              {soundMuted ? (
                <VolumeOffIcon className="w-4 h-4 text-[var(--status-danger)]" />
              ) : (
                <VolumeOnIcon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleReducedMotion}
              aria-label={reducedMotion ? 'Aktifkan animasi penuh' : 'Kurangi animasi'}
              aria-pressed={reducedMotion}
              title={reducedMotion ? 'Motion dikurangi' : 'Motion normal'}
              className={`tactile-btn-flat min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center ${
                reducedMotion
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent)]'
              }`}
            >
              <MotionIcon className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
              title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
              className="tactile-btn-flat min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent)]"
            >
              {theme === 'dark' ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
            </button>

            {meta.supportsSaveExport && (
              <button
                type="button"
                onClick={() => setSaveOpen(true)}
                aria-label="Buka Save Slot"
                title="Save Slot"
                className="tactile-btn-flat min-w-[44px] min-h-[44px] px-3 rounded-full inline-flex items-center justify-center gap-1.5 bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-semibold [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent)]"
              >
                <SaveIcon className="w-4 h-4" />
                <span className="hidden lg:inline">Save</span>
              </button>
            )}

            {onReset && (
              <button
                type="button"
                onClick={handleResetClick}
                aria-label={confirmReset ? 'Konfirmasi reset permainan' : 'Reset permainan'}
                title={confirmReset ? 'Klik lagi untuk reset' : 'Reset'}
                className={`tactile-btn-flat min-w-[44px] min-h-[44px] px-3 rounded-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold ${
                  confirmReset
                    ? 'bg-[var(--status-danger-solid)] text-[var(--status-solid-ink)] border-transparent'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent)]'
                }`}
              >
                <ResetIcon className="w-4 h-4" />
                {confirmReset && <span>Yakin?</span>}
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 w-full max-w-[1360px] mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {children}
      </main>

      <InstructionModal open={infoOpen} meta={meta} onClose={handleCloseInfo} />
      {meta.supportsSaveExport && (
        <SaveSlotModal
          open={saveOpen}
          gameSlug={meta.slug}
          gameTitle={meta.title}
          bridge={saveBridge}
          onClose={handleCloseSave}
        />
      )}
    </div>
  );
}
