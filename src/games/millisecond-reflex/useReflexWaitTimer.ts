import { useCallback, useEffect, useRef } from 'react';
import { randomWaitDelayMs, type ReflexPhase } from './logic';

interface WaitTimerOptions {
  phaseRef: { current: ReflexPhase };
  onWaitingStart: () => void;
  onReady: () => void;
}

export interface ReflexWaitTimer {
  clearWaitTimer: () => void;
  startWaiting: () => void;
  cancelWait: () => void;
}

export function useReflexWaitTimer({
  phaseRef,
  onWaitingStart,
  onReady,
}: WaitTimerOptions): ReflexWaitTimer {
  const timerRef = useRef<number | null>(null);
  const deadlineRef = useRef(0);
  const remainingRef = useRef(0);

  const clearWaitTimer = useCallback((): void => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleWait = useCallback(
    (delayMs: number): void => {
      clearWaitTimer();
      deadlineRef.current = performance.now() + delayMs;
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        remainingRef.current = 0;
        onReady();
      }, delayMs);
    },
    [clearWaitTimer, onReady]
  );

  const startWaiting = useCallback((): void => {
    clearWaitTimer();
    const delayMs = randomWaitDelayMs();
    remainingRef.current = delayMs;
    onWaitingStart();
    scheduleWait(delayMs);
  }, [clearWaitTimer, onWaitingStart, scheduleWait]);

  const cancelWait = useCallback((): void => {
    clearWaitTimer();
    remainingRef.current = 0;
  }, [clearWaitTimer]);

  useEffect(() => clearWaitTimer, [clearWaitTimer]);

  useEffect(() => {
    const onVisibilityChange = (): void => {
      if (document.hidden) {
        if (phaseRef.current === 'waiting' && timerRef.current !== null) {
          remainingRef.current = Math.max(0, deadlineRef.current - performance.now());
          clearWaitTimer();
        }
        return;
      }
      if (phaseRef.current === 'waiting' && timerRef.current === null) {
        scheduleWait(remainingRef.current);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [clearWaitTimer, phaseRef, scheduleWait]);

  return { clearWaitTimer, startWaiting, cancelWait };
}
