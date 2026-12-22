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
        className="fixed top-4 left-4 z-50 inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-[var(--radius-control)] bg-[#0F172A]/85 text-[#F8FAFC] border border-[#CBD5E1]/40 text-sm font-bold backdrop-blur-sm hover:bg-[#0F172A] transition-colors whitespace-nowrap"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        <span>Hub</span>
      </Link>

      <div className="fixed top-4 right-4 z-50 inline-flex items-center gap-1 p-1 rounded-[var(--radius-control)] bg-[#0F172A]/85 text-[#F8FAFC] border border-[#CBD5E1]/40 backdrop-blur-sm">
        <button
          type="button"
          onClick={() => setInfoOpen(true)}
          aria-label="Buka panduan"
          title="Panduan"
          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-[6px] hover:bg-white/10 transition-colors"
        >
          <InfoIcon className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundMuted ? 'Aktifkan suara' : 'Bisukan suara'}
          aria-pressed={!soundMuted}
          title={soundMuted ? 'Suara mati' : 'Suara aktif'}
          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-[6px] hover:bg-white/10 transition-colors"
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
          className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-[6px] transition-colors ${
            reducedMotion ? 'bg-[#3B82F6] text-[#0F172A]' : 'hover:bg-white/10'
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
