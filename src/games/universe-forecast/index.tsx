import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon } from '../../app/components/Icons';
import { updateBestScore } from '../../engine/useStorage';
import { CanvasCosmos } from './CanvasCosmos';
import { COSMIC_ERAS } from './data';

const SLUG = 'universe-forecast';

function cosmicPhotoForEra(eraId: number, total: number): string {
  const ratio = eraId / Math.max(1, total);
  if (ratio <= 0.16) return './images/space/earth.jpg';
  if (ratio <= 0.34) return './images/space/sun.jpg';
  if (ratio <= 0.52) return './images/space/andromeda.jpg';
  if (ratio <= 0.72) return './images/space/milky_way.jpg';
  if (ratio <= 0.88) return './images/space/m87.jpg';
  return './images/space/universe.jpg';
}

export default function UniverseForecast() {
  const { reducedMotion } = useAppContext();
  const [idx, setIdx] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const era = COSMIC_ERAS[idx] ?? COSMIC_ERAS[0]!;
  const isEnd = idx === COSMIC_ERAS.length - 1;

  const goTo = useCallback((nextIdx: number) => {
    const clamped = Math.max(0, Math.min(COSMIC_ERAS.length - 1, nextIdx));
    setIdx(clamped);
    updateBestScore(SLUG, clamped + 1);
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      setIdx((prev) => {
        if (prev + 1 >= COSMIC_ERAS.length) {
          setAutoPlay(false);
          return prev;
        }
        const next = prev + 1;
        updateBestScore(SLUG, next + 1);
        return next;
      });
    }, 3200);
    return () => window.clearInterval(id);
  }, [autoPlay]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowRight') goTo(idx + 1);
      else if (e.key === 'ArrowLeft') goTo(idx - 1);
      else if (e.code === 'Space') {
        e.preventDefault();
        setAutoPlay((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, idx]);

  return (
    <div className="relative flex h-screen w-full flex-col justify-between overflow-hidden bg-[#05070E] text-white">
      <CanvasCosmos visual={era.visual} />
      <img
        key={cosmicPhotoForEra(era.id, COSMIC_ERAS.length)}
        src={cosmicPhotoForEra(era.id, COSMIC_ERAS.length)}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-1/2 w-[58vmin] max-w-[520px] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full object-cover mix-blend-screen opacity-40 transition-opacity duration-700"
        style={{
          maskImage: 'radial-gradient(circle, #000 62%, transparent 98%)',
          WebkitMaskImage: 'radial-gradient(circle, #000 62%, transparent 98%)',
        }}
      />

      <div className="relative z-10 mx-auto mt-5 flex w-full max-w-4xl items-center justify-between px-4 pl-28 sm:pl-4">
        <span className="rounded-full border border-white/20 bg-[#020617]/70 px-3.5 py-1 font-mono text-xs font-bold tabular-nums text-[#CBD5E1] backdrop-blur-md">
          ERA {era.id} / {COSMIC_ERAS.length}
        </span>
        <span className="rounded-full border border-[#FACC15]/40 bg-[#020617]/70 px-3.5 py-1 font-mono text-xs font-bold tabular-nums text-[#FACC15] backdrop-blur-md">
          log10 = {era.log10Years.toFixed(1)}
        </span>
      </div>

      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-6 text-center">
        <motion.div
          key={era.id}
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-3 rounded-3xl border border-white/15 bg-[#020617]/65 p-6 backdrop-blur-md sm:p-8"
        >
          <p className="font-mono text-sm font-extrabold uppercase tracking-widest text-[#38BDF8] sm:text-base">
            {era.yearLabel}
          </p>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{era.title}</h1>
          <p className="text-sm leading-relaxed text-[#E2E8F0] sm:text-base">{era.desc}</p>
          {isEnd && (
            <button
              type="button"
              onClick={() => { setAutoPlay(false); goTo(0); }}
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] px-6 py-2.5 text-sm font-bold text-white shadow-[0_8px_22px_rgba(37,99,235,0.35)] cursor-pointer transition-colors"
            >
              <ResetIcon className="h-4 w-4" /> Mulai Ulang dari 2026
            </button>
          )}
        </motion.div>
      </div>

      <div className="relative z-10 mx-auto mb-6 w-full max-w-3xl space-y-3 px-4">
        <input
          type="range"
          min={0}
          max={COSMIC_ERAS.length - 1}
          value={idx}
          aria-label="Garis waktu alam semesta"
          onChange={(e) => { setAutoPlay(false); goTo(Number(e.target.value)); }}
          className="w-full accent-[#38BDF8]"
        />
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => { setAutoPlay(false); goTo(idx - 1); }}
            className="rounded-full border border-white/25 bg-[#020617]/75 px-4 py-2 font-mono text-xs font-bold disabled:opacity-35 cursor-pointer"
          >
            Sebelumnya
          </button>
          <button
            type="button"
            aria-pressed={autoPlay}
            onClick={() => {
              if (isEnd) goTo(0);
              setAutoPlay((v) => !v);
            }}
            className={`rounded-full border px-5 py-2 font-mono text-xs font-bold cursor-pointer ${
              autoPlay ? 'border-[#FACC15] bg-[#FACC15] text-[#0F172A]' : 'border-[#38BDF8] bg-[#2563EB] text-white'
            }`}
          >
            {autoPlay ? 'Jeda Auto-Play' : 'Auto-Play'}
          </button>
          <button
            type="button"
            disabled={isEnd}
            onClick={() => { setAutoPlay(false); goTo(idx + 1); }}
            className="rounded-full border border-white/25 bg-[#020617]/75 px-4 py-2 font-mono text-xs font-bold disabled:opacity-35 cursor-pointer"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  );
}
