import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

export interface KeyMap {
  [key: string]: string;
}

interface KeyboardOptions {
  enabled?: boolean;
  preventDefault?: boolean;
  target?: Window | HTMLElement | null;
}

// Maps physical key codes to abstract actions and reports press/release edges.
export function useKeyboard(
  map: KeyMap,
  onAction: (action: string, pressed: boolean, event: KeyboardEvent) => void,
  options: KeyboardOptions = {},
): { pressed: RefObject<Set<string>> } {
  const pressedRef = useRef<Set<string>>(new Set());
  const handlerRef = useRef(onAction);
  const mapRef = useRef(map);
  const enabled = options.enabled ?? true;
  const prevent = options.preventDefault ?? false;
  const target = options.target ?? null;

  useEffect(() => {
    handlerRef.current = onAction;
    mapRef.current = map;
  }, [onAction, map]);

  useEffect(() => {
    if (!enabled) return;
    const source: Window | HTMLElement = target ?? window;

    const isTyping = (event: KeyboardEvent) => {
      const el = event.target;
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    };

    const normalize = (event: KeyboardEvent) => {
      if (event.code) return event.code;
      return event.key;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event)) return;
      const code = normalize(event);
      const action = mapRef.current[code] ?? mapRef.current[event.key.toLowerCase()];
      if (!action) return;
      if (prevent) event.preventDefault();
      const isNew = !pressedRef.current.has(action);
      pressedRef.current.add(action);
      if (isNew || event.repeat === false) handlerRef.current(action, true, event);
    };

    const onKeyUp = (event: KeyboardEvent) => {
      const code = normalize(event);
      const action = mapRef.current[code] ?? mapRef.current[event.key.toLowerCase()];
      if (!action) return;
      if (prevent) event.preventDefault();
      pressedRef.current.delete(action);
      handlerRef.current(action, false, event);
    };

    const onBlur = () => {
      const stale = Array.from(pressedRef.current);
      pressedRef.current.clear();
      stale.forEach((action) => handlerRef.current(action, false, new KeyboardEvent('keyup')));
    };

    source.addEventListener('keydown', onKeyDown as EventListener);
    source.addEventListener('keyup', onKeyUp as EventListener);
    window.addEventListener('blur', onBlur);
    return () => {
      source.removeEventListener('keydown', onKeyDown as EventListener);
      source.removeEventListener('keyup', onKeyUp as EventListener);
      window.removeEventListener('blur', onBlur);
    };
  }, [enabled, prevent, target]);

  return { pressed: pressedRef };
}

interface PointerOptions {
  enabled?: boolean;
  onDown?: (point: PointerPoint, event: PointerEvent) => void;
  onMove?: (point: PointerPoint, event: PointerEvent) => void;
  onUp?: (point: PointerPoint, event: PointerEvent) => void;
}

export interface PointerPoint {
  x: number;
  y: number;
  nx: number;
  ny: number;
  pressure: number;
  pointerType: string;
  pointerId: number;
}

export function usePointer(
  targetRef: RefObject<HTMLElement | null>,
  handlers: PointerOptions,
  options: { capture?: boolean } = {},
): void {
  const handlersRef = useRef(handlers);
  const enabled = handlers.enabled ?? true;
  const capture = options.capture ?? true;

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  useEffect(() => {
    const el = targetRef.current;
    if (!el || !enabled) return;

    const toPoint = (event: PointerEvent): PointerPoint => {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      return {
        x,
        y,
        nx: rect.width > 0 ? x / rect.width : 0,
        ny: rect.height > 0 ? y / rect.height : 0,
        pressure: event.pressure,
        pointerType: event.pointerType,
        pointerId: event.pointerId,
      };
    };

    const down = (event: PointerEvent) => {
      if (capture) {
        try {
          el.setPointerCapture(event.pointerId);
        } catch {
          // Pointer capture can fail if the pointer was already released.
        }
      }
      handlersRef.current.onDown?.(toPoint(event), event);
    };
    const move = (event: PointerEvent) => handlersRef.current.onMove?.(toPoint(event), event);
    const up = (event: PointerEvent) => handlersRef.current.onUp?.(toPoint(event), event);

    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
  }, [targetRef, enabled, capture]);
}
