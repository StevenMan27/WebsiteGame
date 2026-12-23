import type { SwipeDirection } from '../../engine/usePointer';
import type { PointerEvent as ReactPointerEvent, MouseEvent as ReactMouseEvent } from 'react';

const PAD_BTN =
  'min-h-[48px] min-w-[48px] touch-manipulation select-none rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono text-base font-bold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-100 ease-[var(--ease-out-expo)] active:scale-[0.94] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]';

interface DpadProps {
  readonly onStep: (dir: SwipeDirection) => void;
}

export default function Dpad({ onStep }: DpadProps) {
  const bind = (dir: SwipeDirection) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => {
      if (e.pointerType !== 'mouse' || e.button === 0) onStep(dir);
    },
    onClick: (e: ReactMouseEvent<HTMLButtonElement>) => {
      if (e.detail === 0) onStep(dir);
    },
  });
  return (
    <div className="mx-auto grid w-44 grid-cols-3 gap-2">
      <div />
      <button type="button" {...bind('up')} className={PAD_BTN} aria-label="Atas">↑</button>
      <div />
      <button type="button" {...bind('left')} className={PAD_BTN} aria-label="Kiri">←</button>
      <button type="button" {...bind('down')} className={PAD_BTN} aria-label="Bawah">↓</button>
      <button type="button" {...bind('right')} className={PAD_BTN} aria-label="Kanan">→</button>
    </div>
  );
}
