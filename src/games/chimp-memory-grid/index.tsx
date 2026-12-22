import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import {
  CHIMP_BENCHMARK,
  GRID_TOTAL_CELLS,
  MAX_COUNT,
  MAX_LIVES,
  REVEAL_DURATION_MS,
  START_COUNT,
  type ChimpPhase,
  generateChimpBoard,
  getChimpComparison,
} from './logic';

const SLUG = 'chimp-memory-grid';

export default function ChimpMemoryGrid() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const spring = resolveTransition(SPRING_SNAPPY, reducedMotion);

  const [phase, setPhase] = useState<ChimpPhase>('idle');
  const [levelCount, setLevelCount] = useState<number>(START_COUNT);
  const [lives, setLives] = useState<number>(MAX_LIVES);
  const [nextExpected, setNextExpected] = useState<number>(1);
  const [highestCleared, setHighestCleared] = useState<number>(0);
  const [board, setBoard] = useState<Map<number, number>>(() => generateChimpBoard(START_COUNT));
  const [clearedCells, setClearedCells] = useState<Set<number>>(() => new Set());
  const [wrongCell, setWrongCell] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);
  const [bestScore, setBestScore] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);

  const revealTimerRef = useRef<number | null>(null);
  const nextTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    if (nextTimerRef.current !== null) {
      window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const startLevel = useCallback(
    (count: number, currentLives: number) => {
      clearTimers();
      setLevelCount(count);
      setLives(currentLives);
      setNextExpected(1);
      setBoard(generateChimpBoard(count));
      setClearedCells(new Set());
      setWrongCell(null);
      setPhase('showing');
    },
    [clearTimers],
  );

  const startGame = useCallback(() => {
    sound.click();
    setHighestCleared(0);
    setIsNewBest(false);
    startLevel(START_COUNT, MAX_LIVES);
  }, [sound, startLevel]);

  const finalizeGame = useCallback(
    (cleared: number) => {
      const savedNewBest = updateBestScore(SLUG, cleared, {
        mode: 'higher',
        label: `${cleared} angka`,
      });
      setBestScore(readBestScore(SLUG)?.value ?? cleared);
      setIsNewBest(savedNewBest && cleared > 0);
      setPhase('gameover');
    },
    [],
  );

  const handleCellClick = useCallback(
    (cellIdx: number) => {
      if (phase !== 'showing' && phase !== 'hidden') return;
      const value = board.get(cellIdx);
      if (value === undefined || clearedCells.has(cellIdx)) return;

      if (value === nextExpected) {
        sound.combo(value - 1, 311.13);
        const updatedCleared = new Set(clearedCells);
        updatedCleared.add(cellIdx);
        setClearedCells(updatedCleared);

        if (value === levelCount) {
          const newHighest = Math.max(highestCleared, levelCount);
          setHighestCleared(newHighest);
          if (levelCount >= MAX_COUNT) {
            sound.milestone();
            finalizeGame(newHighest);
            return;
          }
          sound.success();
          setPhase('cleared');
          nextTimerRef.current = window.setTimeout(() => {
            nextTimerRef.current = null;
            startLevel(levelCount + 1, lives);
          }, 650);
          return;
        }

        if (value === 1) {
          setPhase('hidden');
        }
        setNextExpected(value + 1);
        return;
      }

      sound.error();
      const remainingLives = lives - 1;
      setLives(remainingLives);
      setWrongCell(cellIdx);
      setPhase('reveal');

      revealTimerRef.current = window.setTimeout(() => {
        revealTimerRef.current = null;
        if (remainingLives <= 0) {
          finalizeGame(highestCleared);
        } else {
          startLevel(levelCount, remainingLives);
        }
      }, REVEAL_DURATION_MS);
    },
    [
      board,
      clearedCells,
      finalizeGame,
      highestCleared,
      levelCount,
      lives,
      nextExpected,
      phase,
      sound,
      startLevel,
    ],
  );

  const cellIndices = useMemo(
    () => Array.from({ length: GRID_TOTAL_CELLS }, (_, idx) => idx),
    [],
  );

  const isBoardInteractive = phase === 'showing' || phase === 'hidden';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[4px_4px_0px_var(--shadow)]">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              Level Angka
            </span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink)]">
              {levelCount}
            </span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              Target
            </span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--accent)]">
              {phase === 'idle' ? '-' : nextExpected}
            </span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              Nyawa
            </span>
            <div className="mt-1 flex items-center gap-1.5" aria-label={`Sisa ${lives} nyawa`}>
              {Array.from({ length: MAX_LIVES }, (_, idx) => (
                <span
                  key={idx}
                  className={`h-3.5 w-3.5 rounded-full border-2 border-[var(--border)] transition-colors ${
                    idx < lives ? 'bg-[#EF4444]' : 'bg-[var(--bg)] opacity-40'
                  }`}
                />
              ))}
            </div>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              Terbaik
            </span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink)]">
              {bestScore > 0 ? `${bestScore}` : '-'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={startGame}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border-2 border-[var(--border)] bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--accent-ink)] shadow-[3px_3px_0px_var(--shadow)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-hover)] active:translate-x-0.5 active:translate-y-0.5"
        >
          <ResetIcon className="h-4 w-4" />
          {phase === 'idle' ? 'Mulai Tes' : 'Ulangi'}
        </button>
      </div>

      {phase === 'idle' && (
        <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-[4px_4px_0px_var(--shadow)] sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[var(--ink)]">
            Uji Memori Visual Jangka Pendek
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--muted)]">
            Angka 1 sampai N akan muncul acak di papan. Begitu Anda menekan angka <strong>1</strong>,
            semua angka lain langsung tertutup. Klik sisanya secara berurutan. Rekor simpanse
            Ayumu adalah <strong className="font-mono">{CHIMP_BENCHMARK} angka</strong>.
          </p>
          <button
            type="button"
            onClick={startGame}
            className="mt-5 inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl border-2 border-[var(--border)] bg-[var(--accent)] px-7 py-3 font-display text-base font-bold text-[var(--accent-ink)] shadow-[4px_4px_0px_var(--shadow)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-hover)] active:translate-x-0.5 active:translate-y-0.5"
          >
            Mulai dari {START_COUNT} Angka
          </button>
        </div>
      )}

      {phase !== 'idle' && phase !== 'gameover' && (
        <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-3 shadow-[4px_4px_0px_var(--shadow)] sm:p-4">
          <div className="mb-3 flex items-center justify-between text-xs font-semibold text-[var(--muted)]">
            <span>
              {phase === 'showing' && 'Klik angka 1 untuk mulai menyembunyikan angka lain.'}
              {phase === 'hidden' && `Lanjutkan ke angka ${nextExpected} dari ${levelCount}.`}
              {phase === 'reveal' && 'Salah langkah! Mengingat ulang posisi selama 1,2 detik...'}
              {phase === 'cleared' && `Lulus level ${levelCount}! Menyiapkan ${levelCount + 1} angka...`}
            </span>
            <span className="font-mono tabular-nums">
              {clearedCells.size}/{levelCount}
            </span>
          </div>

          <div
            className="mx-auto grid max-w-[680px] grid-cols-5 gap-2 sm:grid-cols-8 sm:gap-2.5"
            role="grid"
            aria-label="Papan memori angka"
          >
            {cellIndices.map((cellIdx) => {
              const value = board.get(cellIdx);
              const isActive = value !== undefined && !clearedCells.has(cellIdx);
              const isWrong = wrongCell === cellIdx;
              const showNumber = isActive && (phase === 'showing' || phase === 'reveal');
              const isHiddenCover = isActive && phase === 'hidden';

              if (!isActive) {
                return (
                  <div
                    key={cellIdx}
                    className="aspect-square min-h-[46px] rounded-lg border border-dashed border-[var(--border)]/15 bg-[var(--bg)]/40"
                    aria-hidden="true"
                  />
                );
              }

              return (
                <motion.button
                  key={`${levelCount}-${cellIdx}`}
                  type="button"
                  disabled={!isBoardInteractive}
                  onClick={() => handleCellClick(cellIdx)}
                  initial={reducedMotion ? false : { scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={spring}
                  aria-label={showNumber ? `Angka ${value}` : 'Kotak tersembunyi'}
                  className={`flex aspect-square min-h-[46px] cursor-pointer items-center justify-center rounded-lg border-2 font-mono text-lg font-bold tabular-nums transition-transform sm:text-xl ${
                    isWrong
                      ? 'border-[#991B1B] bg-[#EF4444] text-white shadow-[2px_2px_0px_#7F1D1D]'
                      : isHiddenCover
                        ? 'border-[var(--border)] bg-[var(--accent)] text-transparent shadow-[3px_3px_0px_var(--shadow)] hover:-translate-x-0.5 hover:-translate-y-0.5'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] shadow-[3px_3px_0px_var(--shadow)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--bg)]'
                  } disabled:cursor-default`}
                >
                  {showNumber ? value : isWrong ? value : '?'}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {phase === 'gameover' && (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
          className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-[4px_4px_0px_var(--shadow)] sm:p-8"
        >
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[var(--border)] bg-[var(--accent)] text-[var(--accent-ink)] shadow-[3px_3px_0px_var(--shadow)]">
            <TrophyIcon className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold text-[var(--ink)]">
            {isNewBest ? 'Rekor Baru Tercapai!' : 'Sesi Selesai'}
          </h2>
          <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-[var(--accent)]">
            {highestCleared} angka
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">
            {getChimpComparison(highestCleared)}
          </p>
          <div className="mx-auto mt-5 grid max-w-sm grid-cols-2 gap-3 text-left">
            <div className="rounded-lg border-2 border-[var(--border)] bg-[var(--bg)] p-3">
              <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">
                Patokan Ayumu
              </span>
              <span className="font-mono text-lg font-bold tabular-nums text-[var(--ink)]">
                {CHIMP_BENCHMARK} angka
              </span>
            </div>
            <div className="rounded-lg border-2 border-[var(--border)] bg-[var(--bg)] p-3">
              <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">
                Rekor Anda
              </span>
              <span className="font-mono text-lg font-bold tabular-nums text-[var(--ink)]">
                {bestScore} angka
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={startGame}
            className="mt-6 inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border-2 border-[var(--border)] bg-[var(--accent)] px-6 py-3 font-display text-base font-bold text-[var(--accent-ink)] shadow-[4px_4px_0px_var(--shadow)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-hover)] active:translate-x-0.5 active:translate-y-0.5"
          >
            <ResetIcon className="h-4 w-4" />
            Main Lagi
          </button>
        </motion.div>
      )}
    </div>
  );
}
