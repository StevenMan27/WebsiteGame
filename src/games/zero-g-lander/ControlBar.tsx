import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';

export interface LanderInput {
  left: boolean;
  right: boolean;
  thrust: boolean;
}

interface ControlBarProps {
  inputRef: RefObject<LanderInput>;
}

const BTN_BASE =
  'min-h-[44px] min-w-[44px] touch-manipulation select-none rounded-xl border py-3 font-mono text-sm font-extrabold shadow-[var(--shadow-sm)] cursor-pointer transition-transform duration-100 ease-[var(--ease-out-expo)] active:scale-[0.98]';
const BTN_NEUTRAL =
  'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]';
const BTN_THRUST = 'border-[#D97706] bg-[#F59E0B] text-[#0F172A]';

function release(e: ReactPointerEvent<HTMLButtonElement>): void {
  try {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  } catch { /* noop */ }
}

export function ControlBar({ inputRef }: ControlBarProps) {
  const bind = (key: keyof LanderInput) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => {
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
      inputRef.current[key] = true;
    },
    onPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => {
      inputRef.current[key] = false;
      release(e);
    },
    onPointerLeave: () => { inputRef.current[key] = false; },
    onPointerCancel: (e: ReactPointerEvent<HTMLButtonElement>) => {
      inputRef.current[key] = false;
      release(e);
    },
  });

  return (
    <div className="grid grid-cols-3 gap-2">
      <button type="button" {...bind('left')} className={`${BTN_BASE} ${BTN_NEUTRAL}`}>Putar Kiri</button>
      <button type="button" {...bind('thrust')} className={`${BTN_BASE} ${BTN_THRUST}`}>Dorong</button>
      <button type="button" {...bind('right')} className={`${BTN_BASE} ${BTN_NEUTRAL}`}>Putar Kanan</button>
    </div>
  );
}
