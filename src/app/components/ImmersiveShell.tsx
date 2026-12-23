import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { GameMeta } from '../../registry/types';
import { useAppContext } from './AppContext';
import { ArrowLeftIcon, InfoIcon, MotionIcon, VolumeOffIcon, VolumeOnIcon } from './Icons';
import { InstructionModal } from './InstructionModal';

interface ImmersiveShellProps {
  meta: GameMeta;
  children: ReactNode;
}

export function ImmersiveShell({ meta, children }: ImmersiveShellProps) {
  const { soundMuted, toggleSound, reducedMotion, toggleReducedMotion } = useAppContext();
  const [infoOpen, setInfoOpen] = useState(false);

  const handleCloseInfo = useCallback(() => setInfoOpen(false), []);

  return (
    <div className="relative min-h-[100dvh] w-full">
      <Link
        to="/"
        aria-label="Kembali ke Hub"
        className="fixed top-4 left-4 z-50 inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-[#0B1120]/70 text-[#F8FAFC] border border-white/15 text-sm font-semibold backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.35)] hover:bg-[#0B1120]/90 transition-colors whitespace-nowrap"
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
          className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-full hover:bg-white/12 transition-colors cursor-pointer"
        >
          <InfoIcon className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundMuted ? 'Aktifkan suara' : 'Bisukan suara'}
          aria-pressed={!soundMuted}
          title={soundMuted ? 'Suara mati' : 'Suara aktif'}
          className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-full hover:bg-white/12 transition-colors cursor-pointer"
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
          className={`min-w-[38px] min-h-[38px] flex items-center justify-center rounded-full transition-colors cursor-pointer ${
            reducedMotion ? 'bg-[#38BDF8] text-[#05070E]' : 'hover:bg-white/12'
          }`}
        >
          <MotionIcon className="w-4 h-4" />
        </button>
      </div>

      <main id="main-content" className="w-full min-h-[100dvh]">
        {children}
      </main>

      <InstructionModal open={infoOpen} meta={meta} onClose={handleCloseInfo} />
    </div>
  );
}
