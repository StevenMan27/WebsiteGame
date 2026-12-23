import { ResetIcon } from '../../app/components/Icons';

export type LanderPhase = 'ready' | 'playing' | 'landed' | 'crash';

interface LanderOverlayProps {
  phase: Exclude<LanderPhase, 'playing'>;
  levelId: number;
  levelName: string;
  isLastLevel: boolean;
  msg: string;
  onAction: () => void;
}

export function LanderOverlay({
  phase,
  levelId,
  levelName,
  isLastLevel,
  msg,
  onAction,
}: LanderOverlayProps) {
  const title =
    phase === 'ready'
      ? `Level ${levelId}: ${levelName}`
      : phase === 'landed'
        ? 'Berhasil Mendarat!'
        : 'Modul Hancur!';
  const actionLabel =
    phase === 'ready'
      ? 'Mulai Mendarat'
      : phase === 'landed'
        ? isLastLevel
          ? 'Ulangi dari Level 1'
          : 'Level Berikutnya'
        : 'Coba Lagi';
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#070B14]/75 p-4 text-center text-white backdrop-blur-[2px]">
      <h2 className="font-display text-3xl font-extrabold">{title}</h2>
      {msg && <p className="font-mono text-sm text-[#E2E8F0]">{msg}</p>}
      <button
        type="button"
        onClick={onAction}
        className="flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center gap-2 rounded-full bg-[#2563EB] px-6 py-2.5 font-bold text-white shadow-[var(--shadow-sm)] transition-colors duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#1D4ED8]"
      >
        <ResetIcon className="h-4 w-4" />
        {actionLabel}
      </button>
    </div>
  );
}
