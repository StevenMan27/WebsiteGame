import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { FISH_LIST, type FishDef, type SeasonId } from './data';

interface FishingMiniGameProps {
  season: SeasonId;
  energy: number;
  energyCost: number;
  onCast: () => boolean;
  onCatch: (fish: FishDef) => void;
  onMiss: () => void;
}

interface SimState {
  fishPos: number;
  fishTarget: number;
  barPos: number;
  barVel: number;
  progress: number;
  timer: number;
}

export function FishingMiniGame({
  season,
  energy,
  energyCost,
  onCast,
  onCatch,
  onMiss,
}: FishingMiniGameProps) {
  const seasonalFish = FISH_LIST.filter((f) => f.season === season);
  const [activeFish, setActiveFish] = useState<FishDef | null>(null);
  const [status, setStatus] = useState('Lempar kail untuk menangkap ikan musim ini.');

  const holdingRef = useRef(false);
  const fishRef = useRef<FishDef | null>(null);
  const simRef = useRef<SimState>({ fishPos: 50, fishTarget: 65, barPos: 40, barVel: 0, progress: 32, timer: 0 });
  const cbRef = useRef({ onCatch, onMiss });
  cbRef.current = { onCatch, onMiss };
  const barElRef = useRef<HTMLDivElement | null>(null);
  const fishElRef = useRef<HTMLDivElement | null>(null);
  const progressElRef = useRef<HTMLDivElement | null>(null);
  const progressTextRef = useRef<HTMLSpanElement | null>(null);

  const paint = useCallback((): void => {
    const s = simRef.current;
    if (barElRef.current) barElRef.current.style.bottom = `${s.barPos}%`;
    if (fishElRef.current) fishElRef.current.style.bottom = `calc(${s.fishPos}% - 10px)`;
    if (progressElRef.current) progressElRef.current.style.width = `${s.progress}%`;
    if (progressTextRef.current) progressTextRef.current.textContent = `${Math.round(s.progress)}%`;
  }, []);

  const startCast = useCallback((): void => {
    if (fishRef.current) return;
    if (!onCast()) {
      setStatus(`Energi tidak cukup (butuh ${energyCost}). Tidur untuk memulihkan.`);
      return;
    }
    const pool = seasonalFish.length > 0 ? seasonalFish : FISH_LIST;
    const picked = pool[Math.floor(Math.random() * pool.length)] ?? FISH_LIST[0];
    if (!picked) return;
    fishRef.current = picked;
    simRef.current = { fishPos: 50, fishTarget: 25 + Math.random() * 50, barPos: 36, barVel: 0, progress: 34, timer: 0 };
    paint();
    setActiveFish(picked);
    setStatus(`Strike! Jaga kotak hijau tetap mengenai ikan (${picked.difficulty}/5).`);
  }, [energyCost, onCast, paint, seasonalFish]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.code === 'Space' && fishRef.current) {
        e.preventDefault();
        holdingRef.current = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent): void => {
      if (e.code === 'Space') holdingRef.current = false;
    };
    const onBlur = (): void => {
      holdingRef.current = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useEffect(() => {
    if (!activeFish) return;
    const barSize = Math.max(18, 30 - activeFish.difficulty * 2);
    let last = performance.now();
    let rafId = 0;
    let disposed = false;

    const tick = (now: number): void => {
      rafId = 0;
      if (disposed || document.hidden) return;
      const fish = fishRef.current;
      if (!fish) return;
      const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000));
      last = now;
      const s = simRef.current;

      s.timer -= dt;
      if (s.timer <= 0) {
        s.timer = Math.max(0.45, 1.35 - fish.difficulty * 0.16) + Math.random() * 0.4;
        s.fishTarget = 8 + Math.random() * 84;
      }
      const speed = 20 + fish.difficulty * 14;
      const diff = s.fishTarget - s.fishPos;
      s.fishPos += Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);

      const accel = holdingRef.current ? 155 : -135;
      s.barVel = Math.max(-75, Math.min(75, s.barVel + accel * dt));
      s.barPos += s.barVel * dt;
      const maxBar = 100 - barSize;
      if (s.barPos < 0) {
        s.barPos = 0;
        s.barVel = 0;
      } else if (s.barPos > maxBar) {
        s.barPos = maxBar;
        s.barVel = 0;
      }

      const inside = s.fishPos >= s.barPos && s.fishPos <= s.barPos + barSize;
      s.progress = Math.max(0, Math.min(100, s.progress + (inside ? 34 : -22) * dt));
      paint();

      if (s.progress >= 100) {
        fishRef.current = null;
        holdingRef.current = false;
        setActiveFish(null);
        setStatus(`Berhasil menangkap ${fish.name} (+${fish.sellPrice}g)!`);
        cbRef.current.onCatch(fish);
        return;
      }
      if (s.progress <= 0) {
        fishRef.current = null;
        holdingRef.current = false;
        setActiveFish(null);
        setStatus(`${fish.name} lepas! Coba lempar kail lagi.`);
        cbRef.current.onMiss();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = (): void => {
      if (rafId === 0 && !disposed && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    const onVisibility = (): void => {
      if (document.hidden) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        holdingRef.current = false;
      } else {
        last = performance.now();
        schedule();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    schedule();
    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      holdingRef.current = false;
    };
  }, [activeFish, paint]);

  const barSize = activeFish ? Math.max(18, 30 - activeFish.difficulty * 2) : 26;

  const releaseHold = (): void => {
    holdingRef.current = false;
  };

  const handleHoldDown = (e: PointerEvent<HTMLButtonElement>): void => {
    holdingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture error.
    }
  };

  return (
    <div className="rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-sm font-extrabold text-[var(--text-primary)]">Dermaga Pancing</span>
        <span className="text-xs font-bold text-[var(--text-muted)]">Biaya: {energyCost} energi · Sisa: {energy}</span>
      </div>
      <p role="status" aria-live="polite" className="text-xs font-semibold text-[var(--text-secondary)]">{status}</p>

      <div className="flex items-stretch gap-4">
        <div className="relative h-56 w-14 rounded-[10px] border border-[var(--border-strong)] bg-[#0C4A6E] overflow-hidden shrink-0">
          <div
            ref={barElRef}
            className="absolute left-1 right-1 rounded-[6px] border border-[#DCFCE7] bg-[#22C55E]/70"
            style={{ bottom: '36%', height: `${barSize}%` }}
          />
          <div
            ref={fishElRef}
            className="absolute left-1/2 -translate-x-1/2 w-5 h-5 rounded-full border border-[#0F172A]"
            style={{ bottom: 'calc(50% - 10px)', backgroundColor: activeFish?.color ?? '#38BDF8' }}
            aria-label="Posisi ikan"
          />
        </div>

        <div className="flex flex-col justify-between flex-1 gap-3">
          <div>
            <div className="flex justify-between text-xs font-bold text-[var(--text-secondary)] mb-1">
              <span>Progres Tarikan</span>
              <span ref={progressTextRef}>34%</span>
            </div>
            <div className="h-3 w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] overflow-hidden">
              <div ref={progressElRef} className="h-full bg-[#22C55E]" style={{ width: '34%' }} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
            {seasonalFish.map((f) => (
              <div key={f.id} className="rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 flex items-center justify-between gap-1">
                <span className="truncate text-[var(--text-primary)]">{f.name}</span>
                <span className="text-[#F59E0B]">{f.sellPrice}g</span>
              </div>
            ))}
          </div>

          {!activeFish ? (
            <button
              type="button"
              onClick={startCast}
              className="rounded-[10px] border border-[var(--border-strong)] bg-[#0284C7] min-h-[44px] touch-manipulation px-4 py-2.5 text-sm font-extrabold text-white cursor-pointer"
            >
              Lempar Kail ({energyCost} Energi)
            </button>
          ) : (
            <button
              type="button"
              onPointerDown={handleHoldDown}
              onPointerUp={releaseHold}
              onPointerLeave={releaseHold}
              onPointerCancel={releaseHold}
              onLostPointerCapture={releaseHold}
              className="rounded-[10px] border border-[var(--border-strong)] bg-[#16A34A] min-h-[44px] touch-manipulation px-4 py-2.5 text-sm font-extrabold text-white cursor-pointer select-none touch-none"
            >
              TAHAN (atau Spasi) untuk Naik
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
