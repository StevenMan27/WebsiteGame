import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import { clamp } from '../../engine/math';
import { useSound } from '../../engine/sound';
import { LAST, MILESTONES, loadSaved, saveState } from './scaleData';

const WHEEL_STEP = 48, WHEEL_COOLDOWN_MS = 70, DRAG_STEP = 56, FLICK_MS = 320, FLICK_PX = 24;
const MAJOR_CHORD = [261.63, 329.63, 392, 523.25] as const;

// DPR aware canvas sizing; caps DPR at 1 on narrow screens and always reports CSS pixels.
export function useCanvasSize(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  onResize: (width: number, height: number, dpr: number) => void,
): void {
  const handler = useRef(onResize);
  useEffect(() => {
    handler.current = onResize;
  }, [onResize]);
  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 480 ? 1 : 2);
    const backingW = Math.floor(width * dpr);
    const backingH = Math.floor(height * dpr);
    if (canvas.width !== backingW || canvas.height !== backingH) {
      canvas.width = backingW;
      canvas.height = backingH;
    }
    handler.current(width, height, dpr);
  }, [canvasRef]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener('resize', resize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [canvasRef, resize]);
}

function readReduced(): boolean {
  const flag = document.documentElement.dataset.reducedMotion;
  if (flag === '1') return true;
  if (flag === '0') return false;
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Follows the OS setting and the app level override stored on <html data-reduced-motion>.
export function useReducedPreference(): boolean {
  const [reduced, setReduced] = useState(readReduced);
  useEffect(() => {
    const update = () => setReduced(readReduced());
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    query.addEventListener('change', update);
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-reduced-motion'] });
    update();
    return () => {
      query.removeEventListener('change', update);
      observer.disconnect();
    };
  }, []);
  return reduced;
}

export interface ScaleGame {
  index: number;
  visited: ReadonlySet<number>;
  guideOpen: boolean;
  fullscreen: boolean;
  muted: boolean;
  reduced: boolean;
  atEnd: boolean;
  jump: (target: number) => void;
  step: (direction: number) => void;
  reset: () => void;
  openGuide: () => void;
  closeGuide: () => void;
  toggleFullscreen: () => void;
  toggleMute: () => void;
  pointerHandlers: {
    onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => void;
  };
}

interface DragState {
  id: number;
  lastY: number;
  acc: number;
  startY: number;
  startT: number;
  steps: number;
}

// Owns the game state: stop on the ruler, input, sound, save and fullscreen.
export function useScaleGame(rootRef: RefObject<HTMLDivElement | null>): ScaleGame {
  const [initial] = useState(loadSaved);
  const [index, setIndex] = useState(initial.index);
  const [visited, setVisited] = useState<number[]>(initial.visited);
  const [guideOpen, setGuideOpen] = useState(!initial.guideSeen);
  const [guideSeen, setGuideSeen] = useState(initial.guideSeen);
  const [fullscreen, setFullscreen] = useState(false);
  const { tone, sequence, muted, toggleMute } = useSound();
  const reduced = useReducedPreference();

  const guideRef = useRef(guideOpen);
  useEffect(() => {
    guideRef.current = guideOpen;
  }, [guideOpen]);

  const jump = useCallback((target: number) => {
    setIndex(clamp(Number.isFinite(target) ? Math.round(target) : 0, 0, LAST));
  }, []);
  const step = useCallback((direction: number) => {
    setIndex((cur) => clamp(cur + Math.trunc(direction), 0, LAST));
  }, []);
  const reset = useCallback(() => setIndex(0), []);
  const openGuide = useCallback(() => setGuideOpen(true), []);
  const closeGuide = useCallback(() => {
    setGuideOpen(false);
    setGuideSeen(true);
  }, []);

  const prevRef = useRef(index);
  useEffect(() => {
    const prev = prevRef.current;
    if (prev === index) return;
    prevRef.current = index;
    const rising = index > prev;
    tone({ freq: rising ? 220 : 110, slideTo: rising ? 110 : 220, duration: 0.18, gain: 0.15, type: 'sine' });
    if (index === LAST) sequence(MAJOR_CHORD, { duration: 1.2, gain: 0.09, gap: 0.03, type: 'sine' });
  }, [index, tone, sequence]);

  useEffect(() => {
    setVisited((cur) => (cur.includes(index) ? cur : [...cur, index].sort((a, b) => a - b)));
  }, [index]);

  useEffect(() => {
    saveState({ v: 1, index, visited, guideSeen });
  }, [index, visited, guideSeen]);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
      return;
    }
    const target: HTMLElement = rootRef.current ?? document.documentElement;
    if (typeof target.requestFullscreen === 'function') void target.requestFullscreen().catch(() => undefined);
  }, [rootRef]);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Native wheel: one stop per gesture step, never a multi stop jump.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let acc = 0;
    let lastAt = 0;
    const onWheel = (event: WheelEvent) => {
      if (guideRef.current || event.ctrlKey) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 320 : 1;
      acc = clamp(acc + event.deltaY * unit, -WHEEL_STEP * 4, WHEEL_STEP * 4);
      const now = performance.now();
      if (Math.abs(acc) < WHEEL_STEP || now - lastAt < WHEEL_COOLDOWN_MS) return;
      const dir = acc > 0 ? 1 : -1;
      acc = 0;
      lastAt = now;
      step(dir);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [rootRef, step]);

  // Keyboard: arrows, page keys, Home/End, 1-9 landmarks, ? guide, F fullscreen.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) return;
      }
      if (event.key === '?') {
        event.preventDefault();
        if (guideRef.current) closeGuide();
        else openGuide();
        return;
      }
      if (guideRef.current) return;
      const moves: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: 3, PageUp: -3 };
      const move = moves[event.key];
      if (move !== undefined) {
        event.preventDefault();
        step(move);
        return;
      }
      if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        jump(event.key === 'Home' ? 0 : LAST);
        return;
      }
      if (event.key === 'f' || event.key === 'F') {
        event.preventDefault();
        toggleFullscreen();
        return;
      }
      if (event.key >= '1' && event.key <= '9') {
        const mark = MILESTONES[Number(event.key) - 1];
        if (mark) {
          event.preventDefault();
          jump(mark.index);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, jump, toggleFullscreen, closeGuide, openGuide]);

  const dragRef = useRef<DragState | null>(null);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (guideRef.current || !(event.target instanceof HTMLCanvasElement)) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragRef.current = { id: event.pointerId, lastY: event.clientY, acc: 0, startY: event.clientY, startT: performance.now(), steps: 0 };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture can fail when the pointer was already released.
    }
  };

  // Drag up pulls in bigger objects, drag down pulls in smaller ones.
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    drag.acc += drag.lastY - event.clientY;
    drag.lastY = event.clientY;
    while (Math.abs(drag.acc) >= DRAG_STEP) {
      const dir = drag.acc > 0 ? 1 : -1;
      drag.acc -= dir * DRAG_STEP;
      drag.steps += 1;
      step(dir);
    }
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>, allowFlick: boolean) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Capture may already be gone after pointercancel.
    }
    if (!allowFlick || drag.steps > 0) return;
    const travel = drag.startY - event.clientY;
    if (performance.now() - drag.startT < FLICK_MS && Math.abs(travel) >= FLICK_PX) step(travel > 0 ? 1 : -1);
  };

  return {
    index,
    visited: new Set(visited),
    guideOpen,
    fullscreen,
    muted,
    reduced,
    atEnd: index === LAST,
    jump,
    step,
    reset,
    openGuide,
    closeGuide,
    toggleFullscreen,
    toggleMute,
    pointerHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (event) => endDrag(event, true),
      onPointerCancel: (event) => endDrag(event, false),
    },
  };
}
