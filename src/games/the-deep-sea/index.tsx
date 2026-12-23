import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { clampFinite } from '../../engine/security';
import { updateBestScore } from '../../engine/useStorage';
import { CreatureSvg } from './CreatureSvg';
import { MAX_DEPTH_M, OCEAN_ZONES, SEA_ENTRIES } from './data';
import type { SeaEntry } from './data';
import { WINDOW_RADIUS_M, depthToY, oceanBgColor, pressureAtm, yToDepth, zoneForDepth } from './logic';

const SLUG = 'the-deep-sea';
const OCEAN_PHOTO_IDS = new Set([
  's1', 's2', 's5', 's6', 's7', 's10', 's12', 's15', 's19',
  's20', 's25', 's27', 's29', 's30', 's33', 's50', 's56',
]);
const BLEND_PHOTO_IDS = new Set(['s12', 's15', 's25', 's27']);
const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:';

function formatMeters(m: number): string {
  return `${Math.round(m).toLocaleString('id-ID')} m`;
}

export default function TheDeepSea() {
  const { reducedMotion } = useAppContext();
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingPointerRef = useRef<{ x: number; y: number } | null>(null);
  const prevZoneRef = useRef<string>('sunlight');
  const prevEntryRef = useRef<string | null>(null);
  const [depthM, setDepthM] = useState<number>(0);
  const [flashlight, setFlashlight] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [announcement, setAnnouncement] = useState<string>(
    'Permukaan laut, zona Sunlight, 0 m.',
  );

  const totalHeight = depthToY(MAX_DEPTH_M) + 420;
  const zone = zoneForDepth(depthM);
  const atm = pressureAtm(depthM);
  const darkMode = depthM >= 3500;

  const visibleEntries = useMemo(
    () => SEA_ENTRIES.filter((entry) => Math.abs(entry.depthM - depthM) <= WINDOW_RADIUS_M),
    [depthM],
  );

  const nearestEntry = useMemo<SeaEntry | null>(() => {
    let best: SeaEntry | null = null;
    for (const entry of visibleEntries) {
      if (!best || Math.abs(entry.depthM - depthM) < Math.abs(best.depthM - depthM)) {
        best = entry;
      }
    }
    return best;
  }, [visibleEntries, depthM]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const onScroll = (): void => {
      const d = clampFinite(yToDepth(el.scrollTop), 0, MAX_DEPTH_M, 0);
      setDepthM(d);
      if (d > 0) updateBestScore(SLUG, d);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  useEffect(() => {
    if (prevZoneRef.current === zone.id) return;
    prevZoneRef.current = zone.id;
    setAnnouncement(`Zona ${zone.label}, kedalaman ${formatMeters(depthM)}.`);
  }, [zone.id, zone.label, depthM]);

  useEffect(() => {
    if (!nearestEntry || prevEntryRef.current === nearestEntry.id) return;
    prevEntryRef.current = nearestEntry.id;
    setAnnouncement(
      `${nearestEntry.name}, ${formatMeters(nearestEntry.depthM)}. ${nearestEntry.fact}`,
    );
  }, [nearestEntry]);

  const jumpToDepth = useCallback(
    (m: number, label: string) => {
      const target = clampFinite(m, 0, MAX_DEPTH_M, 0);
      setAnnouncement(label);
      const el = scrollerRef.current;
      if (!el) return;
      el.scrollTo({ top: depthToY(target), behavior: reducedMotion ? 'auto' : 'smooth' });
    },
    [reducedMotion],
  );

  const handlePointer = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    pendingPointerRef.current = {
      x: clampFinite((e.clientX / Math.max(1, window.innerWidth)) * 100, 0, 100, 50),
      y: clampFinite((e.clientY / Math.max(1, window.innerHeight)) * 100, 0, 100, 50),
    };
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const next = pendingPointerRef.current;
      if (next) setFlashlight(next);
    });
  }, []);

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!darkMode) return;
      handlePointer(e);
    },
    [darkMode, handlePointer],
  );

  return (
    <div
      className="relative h-[100dvh] w-full overflow-hidden text-white"
      style={{
        backgroundColor: oceanBgColor(depthM),
        transition: reducedMotion ? 'none' : 'background-color 350ms var(--ease-out-expo)',
      }}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerMove}
    >
      {/* Flashlight radial mask active below 3,500m */}
      {darkMode && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background: `radial-gradient(circle 220px at ${flashlight.x}% ${flashlight.y}%, rgba(255,255,255,0) 0%, rgba(1,2,5,0.82) 100%)`,
          }}
        />
      )}

      {/* Sticky Depth HUD */}
      <div className="pointer-events-auto fixed inset-x-0 top-3 z-30 mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 pl-28 sm:pl-4">
        <div className="flex items-center gap-3 rounded-full border border-white/20 bg-[#020617]/75 px-4 py-1.5 font-mono text-xs tabular-nums backdrop-blur-md">
          <span className="text-base font-extrabold text-[#38BDF8]">{formatMeters(depthM)}</span>
          <span className="text-[#CBD5E1]">{zone.label}</span>
          <span className="text-[#FACC15]">{atm.toFixed(0)} ATM</span>
        </div>
        <div className="hidden flex-wrap gap-1.5 sm:flex">
          {OCEAN_ZONES.map((z) => {
            const active = zone.id === z.id;
            return (
              <button
                key={z.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  jumpToDepth(z.minM, `Menuju zona ${z.label}, mulai ${formatMeters(z.minM)}.`)
                }
                className={`min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] font-bold transition-colors duration-200 ease-[var(--ease-out-expo)] ${
                  active
                    ? 'border-[#38BDF8] bg-[#2563EB] text-white underline underline-offset-2'
                    : `border-white/20 bg-[#020617]/82 text-[#CBD5E1] ${HOVER}hover:bg-[#0F172A]/95`
                }`}
              >
                {z.label}
                {active && <span className="sr-only"> (aktif)</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable ocean shaft */}
      <div ref={scrollerRef} className="h-full w-full overflow-y-auto overflow-x-hidden">
        <div className="relative mx-auto w-full max-w-4xl" style={{ height: totalHeight }}>
          {/* Surface sky & waves */}
          <div className="flex h-[260px] flex-col items-center justify-end bg-gradient-to-b from-[#BAE6FD] to-[#38BDF8] pb-10 text-center text-[#0F172A]">
            <h1 className="font-display text-4xl font-extrabold sm:text-5xl">The Deep Sea</h1>
            <p className="mt-2 font-mono text-xs font-bold uppercase tracking-widest text-[#0C4A6E]">
              Scroll ke bawah untuk menyelam hingga 10.924 m
            </p>
          </div>

          {/* Windowed creatures */}
          {visibleEntries.map((entry) => {
            const top = 260 + depthToY(entry.depthM);
            const hasPhoto = OCEAN_PHOTO_IDS.has(entry.id);
            const blendScreen = BLEND_PHOTO_IDS.has(entry.id);
            return (
              <div
                key={entry.id}
                style={{ top }}
                className={`absolute flex w-[92%] max-w-lg items-center gap-3.5 px-4 ${
                  entry.side === 'right' ? 'right-4 flex-row-reverse text-right' : 'left-4'
                }`}
              >
                {hasPhoto ? (
                  <img
                    src={`./images/ocean/${entry.id}.jpg`}
                    alt={entry.name}
                    width={168}
                    height={112}
                    loading="lazy"
                    decoding="async"
                    className={`w-36 sm:w-44 aspect-[3/2] shrink-0 object-cover transition-transform duration-500 ease-[var(--ease-out-expo)] ${
                      blendScreen
                        ? 'mix-blend-screen rounded-full'
                        : 'rounded-2xl border border-white/20 shadow-[var(--shadow-sm)]'
                    }`}
                  />
                ) : (
                  <CreatureSvg shape={entry.shape} color={entry.color} reducedMotion={reducedMotion} />
                )}
                <div className="rounded-2xl border border-white/15 bg-[#020617]/82 px-4 py-3">
                  <p className="font-mono text-[11px] font-bold text-[#38BDF8]">{formatMeters(entry.depthM)}</p>
                  <h2 className="font-display text-base sm:text-lg font-extrabold text-white">{entry.name}</h2>
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">{entry.fact}</p>
                </div>
              </div>
            );
          })}

          {/* Ocean floor: Challenger Deep */}
          <div className="absolute inset-x-0 bottom-0 flex h-[240px] flex-col items-center justify-center gap-3 border-t border-white/15 bg-[#0B1120] p-6 text-center">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#FACC15]">
              Dasar Samudra · 10.924 Meter
            </p>
            <h2 className="font-display text-3xl font-extrabold">Challenger Deep (Trieste, 1960)</h2>
            <p className="max-w-md text-xs text-[#94A3B8]">
              Tekanan mencapai {Math.round(pressureAtm(MAX_DEPTH_M)).toLocaleString('id-ID')} ATM (estimasi hidrostatik air laut). Anda telah menjelajahi seluruh 5 zona samudra Bumi.
            </p>
            <button
              type="button"
              onClick={() => jumpToDepth(0, 'Kembali ke permukaan laut, zona Sunlight, 0 m.')}
              className={`min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-full bg-[#2563EB] px-6 py-2.5 text-sm font-bold text-white shadow-[var(--shadow-sm)] transition-colors duration-200 ease-[var(--ease-out-expo)] ${HOVER}hover:bg-[#1D4ED8]`}
            >
              Kembali ke Permukaan
            </button>
          </div>
        </div>
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </div>
  );
}
