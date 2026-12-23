import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import {
  DISK_COLORS,
  DISK_COUNTS,
  type PegIndex,
  type PegsState,
  applyDiskMove,
  buildAutoSolveMoves,
  createInitialPegs,
  formatSpeedrunMs,
  getOptimalMoves,
  isSolved,
} from './logic';

const SLUG = 'tower-of-hanoi-speedrun';

function validateBestMap(raw: unknown): Record<string, number> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (/^[3-8]$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      out[k] = v;
    }
  }
  return out;
}

export default function TowerOfHanoiSpeedrun() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const spring = resolveTransition(SPRING_SNAPPY, reducedMotion);

  const [diskCount, setDiskCount] = useState<number>(4);
  const [pegs, setPegs] = useState<PegsState>(() => createInitialPegs(4));
  const [selectedPeg, setSelectedPeg] = useState<PegIndex | null>(null);
  const [moves, setMoves] = useState<number>(0);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [solved, setSolved] = useState<boolean>(false);
  const [isAutoSolving, setIsAutoSolving] = useState<boolean>(false);
  const [usedDemo, setUsedDemo] = useState<boolean>(false);
  const [notice, setNotice] = useState<string>('');
  const [shakePeg, setShakePeg] = useState<PegIndex | null>(null);
  const [bestTimes, setBestTimes] = useStorageState<Record<string, number>>('hanoi_best_times', {}, validateBestMap);

  const autoTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const elapsedRef = useRef<number>(0);
  const optimal = useMemo(() => getOptimalMoves(diskCount), [diskCount]);
  const bestForCurrent = bestTimes[String(diskCount)] ?? null;

  const stopAutoSolve = useCallback(() => {
    if (autoTimerRef.current !== null) {
      window.clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    setIsAutoSolving(false);
  }, []);

  useEffect(() => {
    return () => {
      stopAutoSolve();
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    };
  }, [stopAutoSolve]);

  useGameLoop(
    (dt) => {
      if (!timerActive || solved || isAutoSolving) return;
      elapsedRef.current += dt * 1000;
      setElapsedMs(elapsedRef.current);
    },
    { paused: !timerActive || solved || isAutoSolving },
  );

  const resetGame = useCallback(
    (count: number = diskCount) => {
      stopAutoSolve();
      setDiskCount(count);
      setPegs(createInitialPegs(count));
      setSelectedPeg(null);
      setMoves(0);
      elapsedRef.current = 0;
      setElapsedMs(0);
      setTimerActive(false);
      setSolved(false);
      setUsedDemo(false);
      setNotice('');
      setShakePeg(null);
    },
    [diskCount, stopAutoSolve],
  );

  const handlePegInteract = useCallback(
    (pegIdx: PegIndex) => {
      if (isAutoSolving || solved) return;
      setNotice('');

      if (selectedPeg === null) {
        if (pegs[pegIdx].length === 0) return;
        sound.click();
        setSelectedPeg(pegIdx);
        return;
      }

      if (selectedPeg === pegIdx) {
        setSelectedPeg(null);
        return;
      }

      const movingDisk = pegs[selectedPeg][pegs[selectedPeg].length - 1];
      const nextPegs = applyDiskMove(pegs, selectedPeg, pegIdx);
      if (!nextPegs || movingDisk === undefined) {
        sound.error();
        setNotice('Cakram besar tidak boleh diletakkan di atas cakram kecil.');
        setShakePeg(pegIdx);
        if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
        shakeTimerRef.current = window.setTimeout(() => setShakePeg(null), 320);
        setSelectedPeg(null);
        return;
      }

      if (!timerActive) setTimerActive(true);
      const nextMoves = moves + 1;
      setPegs(nextPegs);
      setSelectedPeg(null);
      setMoves(nextMoves);
      sound.tone({ frequency: 620 - movingDisk * 42, durationSec: 0.08, volume: 0.11, type: 'triangle' });

      if (isSolved(nextPegs, diskCount)) {
        sound.milestone();
        setSolved(true);
        setTimerActive(false);
        if (!usedDemo) {
          const finalMs = Math.round(elapsedRef.current);
          const key = String(diskCount);
          const prev = bestTimes[key];
          if (prev === undefined || finalMs < prev) {
            setBestTimes((curr) => ({ ...curr, [key]: finalMs }));
          }
          updateBestScore(SLUG, finalMs, { mode: 'lower', label: `${diskCount}D · ${formatSpeedrunMs(finalMs)}` });
        }
      }
    },
    [bestTimes, diskCount, isAutoSolving, moves, pegs, selectedPeg, setBestTimes, solved, sound, timerActive, usedDemo],
  );

  const startAutoSolve = useCallback(() => {
    stopAutoSolve();
    const fresh = createInitialPegs(diskCount);
    const plan = buildAutoSolveMoves(diskCount);
    setPegs(fresh);
    setSelectedPeg(null);
    setMoves(0);
    elapsedRef.current = 0;
    setElapsedMs(0);
    setTimerActive(false);
    setSolved(false);
    setUsedDemo(true);
    setIsAutoSolving(true);
    setNotice('Menjalankan Demo Auto-Solve rekursif...');

    let currentPegs: PegsState = fresh;
    let step = 0;
    const intervalMs = diskCount >= 7 ? 95 : diskCount >= 6 ? 160 : 280;

    autoTimerRef.current = window.setInterval(() => {
      const mv = plan[step];
      if (!mv) {
        stopAutoSolve();
        setSolved(true);
        setNotice('Demo selesai — coba manual untuk mencatat Best Time!');
        return;
      }
      const next = applyDiskMove(currentPegs, mv.from, mv.to);
      if (next) {
        currentPegs = next;
        setPegs(next);
        setMoves(step + 1);
        sound.tone({ frequency: 340 + (step % 7) * 35, durationSec: 0.05, volume: 0.06, type: 'sine' });
      }
      step += 1;
      if (step >= plan.length) {
        stopAutoSolve();
        setSolved(true);
        setNotice('Demo selesai — coba manual untuk mencatat Best Time!');
      }
    }, intervalMs);
  }, [diskCount, sound, stopAutoSolve]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isAutoSolving || solved || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.key === '1') handlePegInteract(0);
      else if (event.key === '2') handlePegInteract(1);
      else if (event.key === '3') handlePegInteract(2);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePegInteract, isAutoSolving, solved]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Timer</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--accent)]">{formatSpeedrunMs(elapsedMs)}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Langkah</span>
            <span className="font-mono text-xl font-bold tabular-nums">{moves}/{optimal}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Best ({diskCount}D)</span>
            <span className="font-mono text-xl font-bold tabular-nums">{bestForCurrent !== null ? formatSpeedrunMs(bestForCurrent) : '-'}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-0.5">
            {DISK_COUNTS.map((count) => (
              <button key={count} type="button" onClick={() => { sound.click(); resetGame(count); }}
                className={`min-h-[34px] cursor-pointer rounded-lg px-2.5 font-mono text-xs font-bold transition-colors ${
                  diskCount === count ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'text-[var(--ink)] hover:bg-[var(--surface)]'
                }`}>
                {count}
              </button>
            ))}
          </div>
          <button type="button" onClick={startAutoSolve} disabled={isAutoSolving}
            className="min-h-[38px] cursor-pointer rounded-xl bg-[#F59E0B] px-3.5 py-1.5 text-xs font-bold text-[#0F172A] shadow-[var(--shadow-sm)] transition-all hover:bg-[#D97706] disabled:opacity-50">
            Auto-Solve
          </button>
          <button type="button" onClick={() => { sound.click(); resetGame(diskCount); }}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-all hover:bg-[var(--accent-hover)]">
            <ResetIcon className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)] sm:p-6">
        <div className="mb-3 flex min-h-[20px] items-center justify-between text-xs font-semibold">
          <span className={shakePeg !== null ? 'text-[#EF4444]' : 'text-[var(--muted)]'}>
            {notice || 'Pindahkan semua cakram ke Tiang 3 (Tujuan).'}
          </span>
          <span className="font-mono text-[var(--muted)]">Optimal: 2^{diskCount}-1 = {optimal}</span>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {([0, 1, 2] as const).map((pegIdx) => {
            const stack = pegs[pegIdx];
            const isSelected = selectedPeg === pegIdx;
            return (
              <motion.button key={pegIdx} type="button" onClick={() => handlePegInteract(pegIdx)} disabled={isAutoSolving}
                animate={shakePeg === pegIdx && !reducedMotion ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
                transition={{ duration: 0.25 }}
                aria-label={`Tiang ${pegIdx + 1}, berisi ${stack.length} cakram`}
                className={`relative flex h-[240px] cursor-pointer flex-col items-center justify-end rounded-2xl border pb-4 pt-8 transition-all sm:h-[268px] ${
                  isSelected ? 'border-[var(--accent)] bg-[var(--accent)]/8 shadow-[var(--shadow-md)]' : 'border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--surface)]'
                } disabled:cursor-default`}>
                <span className="absolute top-2.5 font-mono text-[11px] font-bold text-[var(--muted)]">
                  [{pegIdx + 1}] {pegIdx === 2 ? 'Tujuan' : pegIdx === 0 ? 'Asal' : 'Bantu'}
                </span>
                <div className="absolute bottom-3.5 top-9 w-2.5 rounded-full bg-gradient-to-r from-slate-400 via-slate-300 to-slate-500 shadow-inner dark:from-slate-600 dark:via-slate-500 dark:to-slate-700" aria-hidden="true" />
                <div className="relative z-10 flex w-full flex-col-reverse items-center gap-1 px-2">
                  {stack.map((diskSize, idx) => {
                    const isLifted = isSelected && idx === stack.length - 1;
                    const widthPct = 28 + (diskSize / diskCount) * 66;
                    const color = DISK_COLORS[(diskSize - 1) % DISK_COLORS.length] ?? '#2563EB';
                    return (
                      <motion.div key={diskSize} layout transition={spring}
                        style={{ width: `${widthPct}%`, backgroundColor: color }}
                        animate={{ y: isLifted ? -20 : 0 }}
                        className="flex h-5 items-center justify-center rounded-full border border-white/40 font-mono text-[10px] font-bold text-white shadow-[inset_0_2px_4px_rgba(255,255,255,0.4),0_3px_8px_rgba(15,23,42,0.28)] sm:h-6">
                        {diskSize}
                      </motion.div>
                    );
                  })}
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-3 rounded-b-2xl bg-gradient-to-b from-slate-600 to-slate-800" aria-hidden="true" />
              </motion.button>
            );
          })}
        </div>

        {solved && (
          <motion.div initial={reducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring}
            className="mx-auto mt-5 max-w-md rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-center shadow-[var(--shadow-sm)]">
            <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--ink)]">
              <TrophyIcon className="h-5 w-5 text-[var(--accent)]" />
              {usedDemo ? 'Demo Auto-Solve Selesai' : `Selesai dalam ${formatSpeedrunMs(elapsedMs)}!`}
            </div>
            <p className="mt-1 font-mono text-sm text-[var(--muted)]">{moves} / {optimal} langkah</p>
            <button type="button" onClick={() => resetGame(diskCount)}
              className="mt-3 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2 text-sm font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)]">
              <ResetIcon className="h-4 w-4" />
              Main Manual
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
