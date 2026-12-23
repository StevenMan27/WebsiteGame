import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ImmersiveShell } from '../../app/components/ImmersiveShell';
import { seededRandom } from '../../engine/mathUtils';
import { useSound } from '../../engine/useSound';
import { updateBestScore } from '../../engine/useStorage';
import { meta } from './meta';
import {
  AUTO_TOUR_INTERVAL_MS,
  MAX_OBJECT_INDEX,
  clampIndex,
  computeStageLayouts,
  getEraForIndex,
  getObjectAt,
  stepCameraPos,
} from './engine';
import { SPACE_PHOTO_MAP } from './photoMap';
import { SpaceObjectVisual } from './SpaceObjectVisual';
import { ComparisonHud } from './components/ComparisonHud';
import { TimelineScrubber } from './components/TimelineScrubber';
import './spaceAnim.css';

interface Star { x: number; y: number; r: number; layer: number; alpha: number; phase: number; }

function createStars(count: number): readonly Star[] {
  const rand = seededRandom(60_2026);
  return Array.from({ length: count }, (_, i) => {
    const layer = i % 3;
    return { x: rand(), y: rand(), r: layer === 2 ? 1.8 : layer === 1 ? 1.25 : 0.85, layer, alpha: 0.35 + rand() * 0.65, phase: rand() * Math.PI * 2 };
  });
}

const STARS = createStars(165);

export default function SizeOfSpace() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();

  const [started, setStarted] = useState(false);
  const [targetIndex, setTargetIndex] = useState(0);
  const [cameraPos, setCameraPos] = useState(0);
  const [autoTour, setAutoTour] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraRef = useRef(0);
  const targetRef = useRef(0);
  const reducedRef = useRef(reducedMotion);
  const visitedMaxRef = useRef(1);
  const swipeStartRef = useRef<number | null>(null);
  const wheelLockRef = useRef(0);

  reducedRef.current = reducedMotion;
  targetRef.current = targetIndex;

  const selectIndex = useCallback((next: number, stopTour = true) => {
    const clamped = clampIndex(next);
    setTargetIndex(clamped);
    if (stopTour) setAutoTour(false);
    if (clamped + 1 > visitedMaxRef.current) {
      visitedMaxRef.current = clamped + 1;
      updateBestScore(meta.slug, visitedMaxRef.current, { mode: 'higher', label: `${visitedMaxRef.current}/56` });
    }
    sound.click();
  }, [sound]);

  // Main 60 FPS animation loop: starfield parallax + damped logarithmic camera.
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;
    let rafId = 0;
    let lastTime = performance.now();

    const resize = (): void => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setViewport({ w, h });
      if (!canvas) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawStars = (timeSec: number, cam: number): void => {
      if (!ctx || !canvas) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.fillStyle = '#05070E';
      ctx.fillRect(0, 0, w, h);

      for (const star of STARS) {
        const speed = (star.layer + 1) * 0.022;
        const rawX = (star.x - cam * speed) % 1;
        const wrappedX = rawX < 0 ? rawX + 1 : rawX;
        const sx = wrappedX * w;
        const sy = star.y * h;
        const twinkle = reducedRef.current
          ? 1
          : 0.72 + 0.28 * Math.sin(timeSec * (1.2 + star.layer * 0.5) + star.phase);
        ctx.globalAlpha = star.alpha * twinkle;
        ctx.fillStyle = star.layer === 2 ? '#BAE6FD' : '#F8FAFC';
        ctx.beginPath();
        ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number): void => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (reducedRef.current) {
        if (cameraRef.current !== targetRef.current) {
          cameraRef.current = targetRef.current;
          setCameraPos(cameraRef.current);
        }
      } else {
        const nextCam = stepCameraPos(cameraRef.current, targetRef.current, dt);
        if (Math.abs(nextCam - cameraRef.current) > 0.0004) {
          cameraRef.current = nextCam;
          setCameraPos(nextCam);
        }
      }

      drawStars(now * 0.001, cameraRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Keyboard shortcuts.
  useEffect(() => {
    if (!started) return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') { event.preventDefault(); selectIndex(targetRef.current + 1); }
      else if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') { event.preventDefault(); selectIndex(targetRef.current - 1); }
      else if (event.key === ' ') { event.preventDefault(); setAutoTour((prev) => !prev); }
      else if (event.key === 'Home') { event.preventDefault(); selectIndex(0); }
      else if (event.key === 'End') { event.preventDefault(); selectIndex(MAX_OBJECT_INDEX); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectIndex, started]);

  // Auto-Tour timer (4.5s per object), pauses when tab is hidden.
  useEffect(() => {
    if (!started || !autoTour) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      if (targetRef.current >= MAX_OBJECT_INDEX) {
        setAutoTour(false);
        return;
      }
      selectIndex(targetRef.current + 1, false);
    }, AUTO_TOUR_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [autoTour, selectIndex, started]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    swipeStartRef.current = event.clientX;
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>): void => {
    if (!started || swipeStartRef.current === null) return;
    const dx = event.clientX - swipeStartRef.current;
    swipeStartRef.current = null;
    if (Math.abs(dx) < 42) return;
    selectIndex(targetRef.current + (dx < 0 ? 1 : -1));
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>): void => {
    if (!started) return;
    const now = performance.now();
    if (now - wheelLockRef.current < 210) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(delta) < 18) return;
    wheelLockRef.current = now;
    selectIndex(targetRef.current + (delta > 0 ? 1 : -1));
  };

  // Preload neighboring NASA/ESA photos so swipes feel instantaneous.
  useEffect(() => {
    for (let offset = -1; offset <= 2; offset += 1) {
      const obj = getObjectAt(targetIndex + offset);
      const spec = SPACE_PHOTO_MAP[obj.key];
      if (!spec) continue;
      const img = new Image();
      img.src = spec.src;
    }
  }, [targetIndex]);

  const layouts = computeStageLayouts(cameraPos, viewport.w, viewport.h);
  const activeEra = getEraForIndex(targetIndex);

  return (
    <ImmersiveShell meta={meta}>
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        className="relative w-full min-h-[100dvh] overflow-hidden bg-[#05070E] text-[#F8FAFC] select-none touch-pan-y"
      >
        <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none" aria-hidden="true" />
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none transition-[background] duration-700"
          style={{
            background: `radial-gradient(ellipse 62% 52% at 50% 50%, ${activeEra.accent}1f 0%, transparent 72%)`,
          }}
        />

        {!started ? (
          <div className="relative z-20 min-h-[100dvh] flex flex-col items-center justify-center px-6 text-center gap-5 overflow-hidden">
            <img src="./images/space/earth.jpg" alt="" aria-hidden="true"
              className={`pointer-events-none absolute -right-24 -bottom-24 w-[320px] sm:w-[460px] aspect-square rounded-full object-cover mix-blend-screen opacity-65 ${reducedMotion ? '' : 'space-anim-spin'}`}
              style={{ maskImage: 'radial-gradient(circle, #000 66%, transparent 99%)', WebkitMaskImage: 'radial-gradient(circle, #000 66%, transparent 99%)' }} />
            <img src="./images/space/saturn.jpg" alt="" aria-hidden="true"
              className={`pointer-events-none absolute -left-24 top-10 w-[260px] sm:w-[380px] object-contain mix-blend-screen opacity-55 ${reducedMotion ? '' : 'space-anim-float'}`}
              style={{ maskImage: 'radial-gradient(ellipse 48% 46% at 50% 50%, #000 65%, transparent 100%)', WebkitMaskImage: 'radial-gradient(ellipse 48% 46% at 50% 50%, #000 65%, transparent 100%)' }} />
            <span className="relative z-10 font-mono text-xs font-bold tracking-[0.2em] uppercase text-[#38BDF8] px-3 py-1 rounded-full border border-[#38BDF8]/40 bg-[#05070E]/75 backdrop-blur-sm">
              Flagship #01 · 56 Objek · Foto Asli NASA/ESA
            </span>
            <h1 className="relative z-10 text-4xl sm:text-6xl font-bold tracking-tight drop-shadow-[0_4px_24px_rgba(56,189,248,0.3)]">The Size of Space</h1>
            <p className="relative z-10 max-w-[520px] text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
              Bandingkan skala nyata alam semesta dalam kamera logaritmik kontinu, dari Astronaut (1.8 m) hingga Observable Universe (93 miliar tahun cahaya).
            </p>
            <button type="button" onClick={() => { setStarted(true); sound.milestone(); updateBestScore(meta.slug, 1, { mode: 'higher', label: '1/56' }); }}
              className="relative z-10 min-h-[48px] px-7 rounded-full bg-[#38BDF8] text-[#05070E] font-bold text-sm sm:text-base shadow-[0_10px_28px_rgba(56,189,248,0.38)] hover:bg-[#7DD3FC] transition-colors cursor-pointer">
              Mulai Eksplorasi
            </button>
          </div>
        ) : (
          <>
            <div className="fixed inset-0 z-10 flex items-center justify-center pointer-events-none overflow-hidden">
              {layouts.map((item) => (
                <div
                  key={item.object.key}
                  style={{
                    transform: `translate(${item.centerXOffsetPx.toFixed(1)}px, 0px)`,
                    opacity: item.opacity,
                    width: `${item.sizePx.toFixed(1)}px`,
                    height: `${item.sizePx.toFixed(1)}px`,
                  }}
                  className="absolute flex items-center justify-center will-change-transform"
                >
                  {item.isTinyMarker ? (
                    <div className="relative flex items-center justify-center">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8] shadow-[0_0_12px_#38BDF8]" />
                      <span className="absolute left-4 whitespace-nowrap font-mono text-[10px] font-semibold text-[#BAE6FD] bg-[#05070E]/80 px-1.5 py-0.5 rounded border border-[#38BDF8]/40">
                        {item.object.name}
                      </span>
                    </div>
                  ) : (
                    <SpaceObjectVisual object={item.object} reducedMotion={reducedMotion} className="w-full h-full" />
                  )}
                </div>
              ))}
            </div>

            <ComparisonHud currentIndex={targetIndex} autoTour={autoTour} onPrev={() => selectIndex(targetIndex - 1)} onNext={() => selectIndex(targetIndex + 1)} onToggleAutoTour={() => setAutoTour((prev) => !prev)} onRestart={() => selectIndex(0)} />
            <TimelineScrubber currentIndex={targetIndex} onSelectIndex={(idx) => selectIndex(idx)} />
          </>
        )}
      </div>
    </ImmersiveShell>
  );
}
