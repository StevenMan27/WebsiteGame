import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import { isRecord } from '../../engine/security';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { HanoiBoard } from './HanoiBoard';
import { HanoiToolbar } from './HanoiToolbar';
import {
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
const DEMO_DONE_NOTICE = 'Demo selesai: coba manual untuk mencatat Best Time!';

function validateBestMap(raw: unknown): Record<string, number> | null {
  if (!isRecord(raw)) return null;
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw)) {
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
          updateBestScore(SLUG, finalMs, { mode: 'lower', label: `${diskCount}D - ${formatSpeedrunMs(finalMs)}` });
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
        setNotice(DEMO_DONE_NOTICE);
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
        setNotice(DEMO_DONE_NOTICE);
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

  const handleSelectCount = useCallback(
    (count: number) => {
      sound.click();
      resetGame(count);
    },
    [resetGame, sound],
  );

  const handleReset = useCallback(() => {
    sound.click();
    resetGame(diskCount);
  }, [diskCount, resetGame, sound]);

  return (
    <div className="space-y-4">
      <HanoiToolbar
        elapsedMs={elapsedMs}
        moves={moves}
        optimal={optimal}
        diskCount={diskCount}
        bestForCurrent={bestForCurrent}
        isAutoSolving={isAutoSolving}
        onSelectCount={handleSelectCount}
        onAutoSolve={startAutoSolve}
        onReset={handleReset}
      />

      <HanoiBoard
        pegs={pegs}
        diskCount={diskCount}
        selectedPeg={selectedPeg}
        shakePeg={shakePeg}
        optimal={optimal}
        moves={moves}
        elapsedMs={elapsedMs}
        solved={solved}
        usedDemo={usedDemo}
        isAutoSolving={isAutoSolving}
        notice={notice}
        reducedMotion={reducedMotion}
        spring={spring}
        onPegInteract={handlePegInteract}
        onReset={() => resetGame(diskCount)}
      />
    </div>
  );
}
