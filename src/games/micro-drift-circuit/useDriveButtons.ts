import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import type { CarInput } from './carPhysics';

export function useDriveButtons(inputRef: RefObject<CarInput>) {
  const bindKey = (k: keyof CarInput) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => {
      inputRef.current[k] = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* noop */
      }
    },
    onPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => {
      inputRef.current[k] = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* noop */
      }
    },
    onPointerLeave: () => { inputRef.current[k] = false; },
    onPointerCancel: (e: ReactPointerEvent<HTMLButtonElement>) => {
      inputRef.current[k] = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* noop */
      }
    },
  });
  return bindKey;
}
