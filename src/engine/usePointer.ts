import { useCallback, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

export type SwipeDirection = 'up' | 'down' | 'left' | 'right';

export interface PointerPoint {
  x: number;
  y: number;
}

export interface PointerDelta extends PointerPoint {
  dx: number;
  dy: number;
  pointerId: number;
}

export interface UsePointerOptions {
  swipeThreshold?: number;
  capture?: boolean;
  onStart?: (point: PointerPoint, event: ReactPointerEvent<HTMLElement>) => void;
  onMove?: (delta: PointerDelta, event: ReactPointerEvent<HTMLElement>) => void;
  onEnd?: (delta: PointerDelta, event: ReactPointerEvent<HTMLElement>) => void;
  onSwipe?: (direction: SwipeDirection, delta: PointerDelta) => void;
}

export function getRelativePoint(
  element: HTMLElement,
  clientX: number,
  clientY: number
): PointerPoint {
  const rect = element.getBoundingClientRect();
  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
  };
}

const SWIPE_IGNORE_SELECTOR =
  'button, a, input, textarea, select, [role="slider"], [contenteditable="true"]';

export function detectSwipeDirection(
  dx: number,
  dy: number,
  threshold = 32
): SwipeDirection | null {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < threshold && absY < threshold) return null;
  if (absX > absY) {
    return dx > 0 ? 'right' : 'left';
  }
  if (absY > absX) {
    return dy > 0 ? 'down' : 'up';
  }
  return null;
}

/**
 * Unifies mouse, pen, and touch gestures into consistent element-relative coordinates
 * and optional 4-direction swipe detection.
 */
export function usePointer(options: UsePointerOptions = {}) {
  const { swipeThreshold = 32, capture = true, onStart, onMove, onEnd, onSwipe } = options;
  const startRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const isDownRef = useRef(false);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>): void => {
      const target = event.target;
      if (target instanceof Element && target.closest(SWIPE_IGNORE_SELECTOR)) {
        return;
      }
      const point = getRelativePoint(event.currentTarget, event.clientX, event.clientY);
      startRef.current = { x: point.x, y: point.y, pointerId: event.pointerId };
      isDownRef.current = true;
      if (capture) {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Ignore synthetic or detached pointer capture errors.
        }
      }
      onStart?.(point, event);
    },
    [capture, onStart]
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>): void => {
      const point = getRelativePoint(event.currentTarget, event.clientX, event.clientY);
      const origin = startRef.current;
      const dx = origin && isDownRef.current ? point.x - origin.x : 0;
      const dy = origin && isDownRef.current ? point.y - origin.y : 0;
      onMove?.({ x: point.x, y: point.y, dx, dy, pointerId: event.pointerId }, event);
    },
    [onMove]
  );

  const finishPointer = useCallback(
    (event: ReactPointerEvent<HTMLElement>): void => {
      if (!isDownRef.current || !startRef.current) return;
      const point = getRelativePoint(event.currentTarget, event.clientX, event.clientY);
      const dx = point.x - startRef.current.x;
      const dy = point.y - startRef.current.y;
      const delta: PointerDelta = {
        x: point.x,
        y: point.y,
        dx,
        dy,
        pointerId: event.pointerId,
      };
      isDownRef.current = false;
      startRef.current = null;
      if (capture) {
        try {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        } catch {
          // Pointer may already be released on cancel.
        }
      }
      onEnd?.(delta, event);
      const dir = detectSwipeDirection(dx, dy, swipeThreshold);
      if (dir) {
        onSwipe?.(dir, delta);
      }
    },
    [capture, onEnd, onSwipe, swipeThreshold]
  );

  return {
    bind: {
      onPointerDown,
      onPointerMove,
      onPointerUp: finishPointer,
      onPointerCancel: finishPointer,
    },
    isDownRef,
  };
}
