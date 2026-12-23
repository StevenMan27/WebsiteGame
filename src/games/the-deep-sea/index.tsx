import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { updateBestScore } from '../../engine/useStorage';
import { CreatureSvg } from './CreatureSvg';
import { MAX_DEPTH_M, OCEAN_ZONES, SEA_ENTRIES } from './data';
import { WINDOW_RADIUS_M, depthToY, oceanBgColor, pressureAtm, yToDepth, zoneForDepth } from './logic';

const SLUG = 'the-deep-sea';
const OCEAN_PHOTO_IDS = new Set([
  's1', 's2', 's5', 's6', 's7', 's10', 's12', 's15', 's19',
  's20', 's25', 's27', 's29', 's30', 's33', 's50', 's56',
]);
const BLEND_PHOTO_IDS = new Set(['s12', 's15', 's25', 's27']);

export default function TheDeepSea() {
  const { reducedMotion } = useAppContext();
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [depthM, setDepthM] = useState<number>(0);
  const [flashlight, setFlashlight] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  const totalHeight = depthToY(MAX_DEPTH_M) + 420;
  const zone = zoneForDepth(depthM);
  const atm = pressureAtm(depthM);
  const darkMode = depthM >= 3500;

  const visibleEntries = useMemo(
    () => SEA_ENTRIES.filter((entry) => Math.abs(entry.depthM - depthM) <= WINDOW_RADIUS_M),
    [depthM],
  );

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const onScroll = (): void => {
      const d = yToDepth(el.scrollTop);
      setDepthM(d);
      if (d > 0) updateBestScore(SLUG, d);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const jumpToDepth = useCallback((m: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ top: depthToY(m), behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);

  return (
    <div
      className="relative h-screen w-full overflow-hidden text-white"
      style={{ backgroundColor: oceanBgColor(depthM), transition: 'background-color 350ms ease' }}
      onPointerMove={(e) => {
        if (!darkMode) return;
        setFlashlight({
          x: (e.clientX / Math.max(1, window.innerWidth)) * 100,
          y: (e.clientY / Math.max(1, window.innerHeight)) * 100,
        });
      }}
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
          <span className="text-base font-extrabold text-[#38BDF8]">{depthM.toLocaleString('id-ID')} m</span>
          <span className="text-[#CBD5E1]">{zone.label}</span>
          <span className="text-[#FACC15]">{atm.toFixed(0)} ATM</span>
        </div>
        <div className="hidden flex-wrap gap-1.5 sm:flex">
          {OCEAN_ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => jumpToDepth(z.minM)}
              className={`rounded-full border px-3 py-1 font-mono text-[11px] font-bold backdrop-blur-md transition-colors cursor-pointer ${
                zone.id === z.id
                  ? 'border-[#38BDF8] bg-[#2563EB] text-white'
                  : 'border-white/20 bg-[#020617]/65 text-[#CBD5E1] hover:bg-[#0F172A]/85'
              }`}
            >
              {z.label}
            </button>
          ))}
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
                    className={`w-36 sm:w-44 aspect-[3/2] shrink-0 object-cover transition-transform duration-500 ${
                      blendScreen
                        ? 'mix-blend-screen rounded-full'
                        : 'rounded-2xl border border-white/20 shadow-[0_12px_28px_rgba(0,0,0,0.45)]'
                    }`}
                  />
                ) : (
                  <CreatureSvg shape={entry.shape} color={entry.color} reducedMotion={reducedMotion} />
                )}
                <div className="rounded-2xl border border-white/15 bg-[#020617]/60 px-4 py-3 backdrop-blur-md">
                  <p className="font-mono text-[11px] font-bold text-[#38BDF8]">{entry.depthM.toLocaleString('id-ID')} m</p>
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
              Tekanan mencapai 1.093 ATM. Anda telah menjelajahi seluruh 5 zona samudra Bumi.
            </p>
            <button
              type="button"
              onClick={() => jumpToDepth(0)}
              className="rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] px-6 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(37,99,235,0.35)] transition-colors cursor-pointer"
            >
              Kembali ke Permukaan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
