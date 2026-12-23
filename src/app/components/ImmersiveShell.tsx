import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { GameMeta } from '../../registry/types';
import { useAppContext } from './AppContext';
import { ArrowLeftIcon, InfoIcon, MoonIcon, MotionIcon, SaveIcon, SunIcon, VolumeOffIcon, VolumeOnIcon } from './Icons';
import { InstructionModal } from './InstructionModal';
import { SaveSlotModal, type SaveSlotBridge } from './SaveSlotModal';

interface ImmersiveShellProps {
  meta: GameMeta;
  saveBridge?: SaveSlotBridge | null;
  children: ReactNode;
}

export function ImmersiveShell({ meta, saveBridge = null, children }: ImmersiveShellProps) {
  const { theme, toggleTheme, soundMuted, toggleSound, reducedMotion, toggleReducedMotion } = useAppContext();
  const [infoOpen, setInfoOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);

  const handleCloseInfo = useCallback(() => setInfoOpen(false), []);
  const handleCloseSave = useCallback(() => setSaveOpen(false), []);

  return (
    <div className="relative min-h-[100dvh] w-full">
      <Link
        to="/"
        aria-label="Kembali ke Hub"
        className="tactile-btn-flat fixed top-4 left-4 z-50 inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full bg-[#0B1120]/70 text-[#F8FAFC] border border-white/15 text-sm font-semibold backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.35)] whitespace-nowrap [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#0B1120]/90"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        <span>Hub</span>
      </Link>

      <div className="fixed top-4 right-4 z-50 inline-flex items-center gap-0.5 p-1 rounded-full bg-[#0B1120]/70 text-[#F8FAFC] border border-white/15 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
        <button
          type="button"
          onClick={() => setInfoOpen(true)}
          aria-label="Buka panduan"
          title="Panduan"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/12 cursor-pointer"
        >
          <InfoIcon className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundMuted ? 'Aktifkan suara' : 'Bisukan suara'}
          aria-pressed={!soundMuted}
          title={soundMuted ? 'Suara mati' : 'Suara aktif'}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/12 cursor-pointer"
        >
          {soundMuted ? (
            <VolumeOffIcon className="w-4 h-4 text-[#F87171]" />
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
          className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full cursor-pointer ${
            reducedMotion
              ? 'bg-[#3B82F6] text-[#0F172A]'
              : '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/12'
          }`}
        >
          <MotionIcon className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
          title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/12 cursor-pointer"
        >
          {theme === 'dark' ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
        </button>

        {meta.supportsSaveExport && (
          <button
            type="button"
            onClick={() => setSaveOpen(true)}
            aria-label="Buka Save Slot"
            title="Save Slot"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/12 cursor-pointer"
          >
            <SaveIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      <main id="main-content" className="w-full min-h-[100dvh]">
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
