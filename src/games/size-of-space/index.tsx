import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ImmersiveShell } from '../../app/components/ImmersiveShell';
import { seededRandom } from '../../engine/mathUtils';
import { useSound } from '../../engine/useSound';
import { updateBestScore } from '../../engine/useStorage';
import { meta } from './meta';
import {
  AUTO_TOUR_INTERVAL_MS, MAX_OBJECT_INDEX, clampIndex,
  computeHeroSizePx, computeStageLayouts, formatObjectMetrics, getEraForIndex, getObjectAt, stepCameraPos,
} from './engine';
import { SPACE_PHOTO_MAP } from './photoMap';
import { SpaceObjectVisual } from './SpaceObjectVisual';
import { ComparisonHud } from './components/ComparisonHud';
import { TimelineScrubber } from './components/TimelineScrubber';
import './spaceAnim.css';

interface Star { x: number; y: number; r: number; layer: number; alpha: number; phase: number; }
const STARS: readonly Star[] = (() => {
  const rand = seededRandom(60_2026);
  return Array.from({ length: 160 }, (_, i) => {
    const layer = i % 3;
    return { x: rand(), y: rand(), r: layer === 2 ? 1.7 : layer === 1 ? 1.2 : 0.8, layer, alpha: 0.3 + rand() * 0.65, phase: rand() * Math.PI * 2 };
  });
})();

export default function SizeOfSpace() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [started, setStarted] = useState(false);
  const [targetIndex, setTargetIndex] = useState(0);
  const [autoTour, setAutoTour] = useState(false);
  const [tourPaused, setTourPaused] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageItemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const preloadCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const cameraRef = useRef(0);
  const targetRef = useRef(0);
  const viewportRef = useRef(viewport);
  const reducedRef = useRef(reducedMotion);
  const visitedMaxRef = useRef(1);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const wheelLockRef = useRef(0);

  reducedRef.current = reducedMotion;
  targetRef.current = targetIndex;
  viewportRef.current = viewport;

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

  // 60-144 FPS loop: starfield + direct DOM transform updates (zero React re-renders per frame).
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;
    let rafId = 0;
    let lastTime = performance.now();
    let resizeTimer: number | null = null;

    const applySize = (): void => {
      const w = window.innerWidth; const h = window.innerHeight;
      viewportRef.current = { w, h };
      setViewport({ w, h });
      if (!canvas) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const onResize = (): void => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(applySize, 80);
    };
    applySize();
    window.addEventListener('resize', onResize);

    const tick = (now: number): void => {
      if (document.hidden) { lastTime = now; rafId = window.requestAnimationFrame(tick); return; }
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      cameraRef.current = reducedRef.current ? targetRef.current : stepCameraPos(cameraRef.current, targetRef.current, dt);
      const { w, h } = viewportRef.current;
      for (const item of computeStageLayouts(cameraRef.current, w, h)) {
        const el = stageItemRefs.current[item.object.key];
        if (!el) continue;
        el.style.transform = `translate3d(${item.centerXOffsetPx.toFixed(1)}px, 0, 0)`;
        el.style.opacity = item.opacity.toFixed(3);
      }
      if (ctx && canvas) {
        ctx.fillStyle = '#05070E';
        ctx.fillRect(0, 0, w, h);
        const t = now * 0.001;
        for (const star of STARS) {
          const rawX = (star.x - cameraRef.current * (star.layer + 1) * 0.022) % 1;
          ctx.globalAlpha = star.alpha * (reducedRef.current ? 1 : 0.72 + 0.28 * Math.sin(t * (1.2 + star.layer * 0.45) + star.phase));
          ctx.fillStyle = star.layer === 2 ? '#93C5FD' : '#F8FAFC';
          ctx.beginPath();
          ctx.arc((rawX < 0 ? rawX + 1 : rawX) * w, star.y * h, star.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (!started) return;
    const onKeyDown = (e: KeyboardEvent): void => {
      const target = e.target;
      if (target instanceof HTMLElement && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) return;
      if (e.key === ' ' && target instanceof HTMLButtonElement) return;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); selectIndex(targetRef.current + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); selectIndex(targetRef.current - 1); }
      else if (e.key === ' ') { e.preventDefault(); setAutoTour((prev) => !prev); setTourPaused(false); }
      else if (e.key === 'Home') { e.preventDefault(); selectIndex(0); }
      else if (e.key === 'End') { e.preventDefault(); selectIndex(MAX_OBJECT_INDEX); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectIndex, started]);

  useEffect(() => {
    if (!started || !autoTour || tourPaused) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      if (targetRef.current >= MAX_OBJECT_INDEX) { setAutoTour(false); return; }
      selectIndex(targetRef.current + 1, false);
    }, AUTO_TOUR_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [autoTour, selectIndex, started, tourPaused]);

  useEffect(() => {
    const cache = preloadCacheRef.current;
    for (let offset = -2; offset <= 3; offset += 1) {
      const spec = SPACE_PHOTO_MAP[getObjectAt(targetIndex + offset).key];
      if (!spec || cache.has(spec.src)) continue;
      const img = new Image();
      img.decoding = 'async';
      img.src = spec.src;
      cache.set(spec.src, img);
      if (typeof img.decode === 'function') img.decode().catch(() => { /* ignore abort */ });
    }
  }, [targetIndex]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>): void => {
    if (e.target instanceof Element && e.target.closest('button, input, a, [role="slider"]')) return;
    pointerRef.current = { x: e.clientX, y: e.clientY };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>): void => {
    const start = pointerRef.current;
    pointerRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    } catch { /* ignore */ }
    if (!started || !start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < 42 || Math.abs(dx) <= Math.abs(dy)) return;
    selectIndex(targetRef.current + (dx < 0 ? 1 : -1));
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>): void => {
    if (!started) return;
    const now = performance.now();
    if (now - wheelLockRef.current < 210) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 18) return;
    wheelLockRef.current = now;
    selectIndex(targetRef.current + (delta > 0 ? 1 : -1));
  };

  const layouts = useMemo(() => computeStageLayouts(targetIndex, viewport.w, viewport.h), [targetIndex, viewport.h, viewport.w]);
  const heroSizePx = computeHeroSizePx(viewport.w, viewport.h);
  const activeEra = getEraForIndex(targetIndex);
  const activeObject = getObjectAt(targetIndex);
  const activeMetrics = formatObjectMetrics(targetIndex);
  const liveAnnouncement = `${activeObject.name}. ${activeMetrics.diameterLabel}, ${activeMetrics.earthRatioLabel}. Era ${activeEra.name}. Indeks ${targetIndex + 1} dari 56.`;

  return (
    <ImmersiveShell meta={meta}>
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => { pointerRef.current = null; }}
        onLostPointerCapture={() => { pointerRef.current = null; }}
        onWheel={handleWheel}
        className="relative min-h-[100dvh] w-full overflow-hidden bg-[#05070E] text-[#F8FAFC] select-none touch-pan-y"
      >
        <canvas ref={canvasRef} className="fixed inset-0 h-full w-full pointer-events-none" aria-hidden="true" />
        <div aria-hidden="true" className={`fixed inset-0 pointer-events-none ${reducedMotion ? '' : 'transition-[background] duration-300 ease-[var(--ease-out-expo)] motion-reduce:transition-none'}`}
          style={{ background: `radial-gradient(ellipse 58% 48% at 50% 48%, ${activeEra.accent}18 0%, transparent 72%)` }} />

        {!started ? (
          <div className="relative z-20 flex min-h-[100dvh] flex-col items-center justify-center gap-5 overflow-hidden px-6 text-center">
            <div aria-hidden="true" className="pointer-events-none absolute -right-24 -bottom-24 aspect-square w-[300px] sm:w-[440px] rounded-full bg-[#05070E]">
              <img src="./images/space/earth.jpg" alt="" width={440} height={440} loading="eager" fetchPriority="high" decoding="async"
                className={`h-full w-full rounded-full object-cover opacity-70 ${reducedMotion ? '' : 'space-anim-spin'}`}
                style={{ maskImage: 'radial-gradient(circle, #000 76%, transparent 100%)', WebkitMaskImage: 'radial-gradient(circle, #000 76%, transparent 100%)' }} />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-12 w-[240px] sm:w-[360px] rounded-2xl bg-[#05070E]">
              <img src="./images/space/saturn.jpg" alt="" width={360} height={360} loading="lazy" decoding="async"
                className={`w-full object-contain opacity-65 ${reducedMotion ? '' : 'space-anim-float'}`}
                style={{ maskImage: 'radial-gradient(ellipse 48% 46% at 50% 50%, #000 72%, transparent 100%)', WebkitMaskImage: 'radial-gradient(ellipse 48% 46% at 50% 50%, #000 72%, transparent 100%)' }} />
            </div>
            <p className="relative z-10 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#93C5FD]">
              56 Objek · Skala Logaritmik · Foto NASA/ESA
            </p>
            <h1 className="relative z-10 font-display text-4xl sm:text-6xl font-bold tracking-tight text-[#F8FAFC]">The Size of Space</h1>
            <p className="relative z-10 max-w-[500px] text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
              Bandingkan skala nyata alam semesta dalam kamera logaritmik, dari Astronaut (1,8 m) hingga Observable Universe (93 miliar tahun cahaya).
            </p>
            <button type="button" onClick={() => { setStarted(true); sound.milestone(); updateBestScore(meta.slug, 1, { mode: 'higher', label: '1/56' }); }}
              className="relative z-10 min-h-[48px] min-w-[44px] touch-manipulation rounded-xl bg-[#2563EB] px-7 text-sm sm:text-base font-semibold text-white shadow-[var(--shadow-md)] transition-colors ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#1D4ED8]">
              Mulai Eksplorasi
            </button>
          </div>
        ) : (
          <>
            <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">{liveAnnouncement}</p>
            <div className="fixed inset-x-0 top-[148px] bottom-[156px] z-10 flex items-center justify-center overflow-hidden">
              {layouts.map((item) => (
                <div
                  key={item.object.key}
                  ref={(el) => { stageItemRefs.current[item.object.key] = el; }}
                  style={{ transform: `translate3d(${item.centerXOffsetPx.toFixed(1)}px, 0, 0)`, opacity: item.opacity, zIndex: item.zIndex }}
                  className="absolute flex flex-col items-center gap-2 will-change-transform"
                >
                  {item.role === 'next' ? (
                    <button type="button" onClick={() => selectIndex(item.index)} aria-label={`Lanjut ke ${item.object.name}`}
                      className="flex min-h-[44px] min-w-[44px] touch-manipulation flex-col items-center gap-1.5 rounded-2xl border border-white/12 bg-[#0B1120]/75 p-2 text-center transition-colors ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#3B82F6]/60">
                      <div style={{ width: `${item.sizePx}px`, height: `${item.sizePx}px` }} className="relative flex items-center justify-center">
                        <span aria-hidden="true" className="absolute inset-[6%] rounded-full bg-[#05070E]" />
                        <SpaceObjectVisual object={item.object} reducedMotion={reducedMotion} className="relative h-full w-full" />
                      </div>
                      <span className="max-w-[132px] truncate font-mono text-[10px] font-semibold text-[#E2E8F0]">{item.object.name}</span>
                      <span className="font-mono text-[10px] tabular-nums text-[#93C5FD]">{item.shortSizeLabel} · {item.ratioLabel}</span>
                    </button>
                  ) : item.isTinyMarker ? (
                    <button type="button" onClick={() => selectIndex(item.index)} aria-label={`Kembali ke ${item.object.name}`}
                      className="flex min-h-[44px] min-w-[44px] touch-manipulation flex-col items-center gap-1.5 p-1 text-center">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#3B82F6] shadow-[var(--shadow-sm)]" />
                      <span className="whitespace-nowrap font-mono text-[10px] font-semibold text-[#E2E8F0]">{item.object.name}</span>
                      <span className="whitespace-nowrap font-mono text-[10px] tabular-nums text-white/65">{item.shortSizeLabel}</span>
                    </button>
                  ) : (
                    <>
                      <div style={{ width: `${item.sizePx}px`, height: `${item.sizePx}px` }} className="pointer-events-none relative flex items-center justify-center">
                        <span aria-hidden="true" className="absolute inset-[6%] rounded-full bg-[#05070E]" />
                        <SpaceObjectVisual object={item.object} reducedMotion={reducedMotion} className="relative h-full w-full" />
                      </div>
                      {item.role === 'prev' && (
                        <button type="button" onClick={() => selectIndex(item.index)} className="flex min-h-[44px] min-w-[44px] touch-manipulation flex-col items-center justify-center text-center font-mono text-[10px] leading-tight text-white/75 transition-colors ease-[var(--ease-out-expo)] motion-reduce:transition-none">
                          <span className="font-semibold text-[#E2E8F0]">{item.object.name}</span>
                          <span className="tabular-nums text-white/60">{item.shortSizeLabel}</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
            <ComparisonHud currentIndex={targetIndex} heroSizePx={heroSizePx} onRestart={() => selectIndex(0)} />
            <TimelineScrubber currentIndex={targetIndex} autoTour={autoTour} onPrev={() => selectIndex(targetIndex - 1)}
              onNext={() => selectIndex(targetIndex + 1)} onToggleAutoTour={() => { setAutoTour((prev) => !prev); setTourPaused(false); }} onSelectIndex={(idx) => selectIndex(idx)}
              onPauseIntent={() => setTourPaused(true)} onResumeIntent={() => setTourPaused(false)} />
          </>
        )}
      </div>
    </ImmersiveShell>
  );
}
