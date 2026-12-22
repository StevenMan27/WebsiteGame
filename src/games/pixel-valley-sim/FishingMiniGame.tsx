import { useCallback, useEffect, useRef, useState } from 'react';
import { FISH_LIST, type FishDef, type SeasonId } from './data';

interface FishingMiniGameProps {
  season: SeasonId;
  energy: number;
  energyCost: number;
  onCast: () => boolean;
  onCatch: (fish: FishDef) => void;
  onMiss: () => void;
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
  const [fishPos, setFishPos] = useState(50);
  const [barPos, setBarPos] = useState(40);
  const [progress, setProgress] = useState(32);
  const [status, setStatus] = useState('Lempar kail untuk menangkap ikan musim ini.');

  const holdingRef = useRef(false);
  const fishRef = useRef<FishDef | null>(null);
  const simRef = useRef({ fishPos: 50, fishTarget: 65, barPos: 40, barVel: 0, progress: 32, timer: 0 });
  const cbRef = useRef({ onCatch, onMiss });
  cbRef.current = { onCatch, onMiss };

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
    setActiveFish(picked);
    setFishPos(50);
    setBarPos(36);
    setProgress(34);
    setStatus(`Strike! Jaga kotak hijau tetap mengenai ikan (${picked.difficulty}/5).`);
  }, [energyCost, onCast, seasonalFish]);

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
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    if (!activeFish) return;
    const barSize = Math.max(18, 30 - activeFish.difficulty * 2);
    let last = performance.now();
    let rafId = 0;

    const tick = (now: number): void => {
      const fish = fishRef.current;
      if (!fish) return;
      const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000));
      last = now;
      const s = simRef.current;

      // Update fish target periodically
      s.timer -= dt;
      if (s.timer <= 0) {
        s.timer = Math.max(0.45, 1.35 - fish.difficulty * 0.16) + Math.random() * 0.4;
        s.fishTarget = 8 + Math.random() * 84;
      }
      const speed = 20 + fish.difficulty * 14;
      const diff = s.fishTarget - s.fishPos;
      s.fishPos += Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);

      // Player bar physics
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

      setFishPos(s.fishPos);
      setBarPos(s.barPos);
      setProgress(s.progress);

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

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [activeFish]);

  const barSize = activeFish ? Math.max(18, 30 - activeFish.difficulty * 2) : 26;

  return (
    <div className="rounded-[12px] border-2 border-[var(--border-strong)] bg-[var(--surface-card)] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-sm font-extrabold text-[var(--text-primary)]">Dermaga Pancing</span>
        <span className="text-xs font-bold text-[var(--text-muted)]">Biaya: {energyCost} energi · Sisa: {energy}</span>
      </div>
      <p className="text-xs font-semibold text-[var(--text-secondary)]">{status}</p>

      <div className="flex items-stretch gap-4">
        <div className="relative h-56 w-14 rounded-[10px] border-2 border-[var(--border-strong)] bg-[#0C4A6E] overflow-hidden shrink-0">
          <div
            className="absolute left-1 right-1 rounded-[6px] border-2 border-[#DCFCE7] bg-[#22C55E]/70"
            style={{ bottom: `${barPos}%`, height: `${barSize}%` }}
          />
          <div
            className="absolute left-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-[#0F172A]"
            style={{ bottom: `calc(${fishPos}% - 10px)`, backgroundColor: activeFish?.color ?? '#38BDF8' }}
            aria-label="Posisi ikan"
          />
        </div>

        <div className="flex flex-col justify-between flex-1 gap-3">
          <div>
            <div className="flex justify-between text-xs font-bold text-[var(--text-secondary)] mb-1">
              <span>Progres Tarikan</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-3 w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] overflow-hidden">
              <div className="h-full bg-[#22C55E]" style={{ width: `${progress}%` }} />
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
              className="rounded-[10px] border-2 border-[var(--border-strong)] bg-[#0284C7] px-4 py-2.5 text-sm font-extrabold text-white cursor-pointer"
            >
              Lempar Kail ({energyCost} Energi)
            </button>
          ) : (
            <button
              type="button"
              onPointerDown={() => { holdingRef.current = true; }}
              onPointerUp={() => { holdingRef.current = false; }}
              onPointerLeave={() => { holdingRef.current = false; }}
              onPointerCancel={() => { holdingRef.current = false; }}
              className="rounded-[10px] border-2 border-[var(--border-strong)] bg-[#16A34A] px-4 py-2.5 text-sm font-extrabold text-white cursor-pointer select-none touch-none"
            >
              TAHAN (atau Spasi) untuk Naik
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
