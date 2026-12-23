import { useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { EASE_OUT_EXPO, SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import {
  GRID_SIZES,
  type GridSize,
  type LightsOutPuzzle,
  applyPlayerMove,
  generatePuzzle,
  pickHintCell,
} from './logic';

const SLUG = 'lights-out-grid';
const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:hover:';

export default function LightsOutGrid() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const spring = resolveTransition(SPRING_SNAPPY, reducedMotion);

  const [size, setSize] = useState<GridSize>(4);
  const [puzzle, setPuzzle] = useState<LightsOutPuzzle>(() => generatePuzzle(4));
  const [board, setBoard] = useState<boolean[]>(() => [...puzzle.board]);
  const [solutionSet, setSolutionSet] = useState<Set<number>>(() => new Set(puzzle.solutionSet));
  const [moves, setMoves] = useState<number>(0);
  const [hintIdx, setHintIdx] = useState<number | null>(null);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [solved, setSolved] = useState<boolean>(false);
  const [bestDelta, setBestDelta] = useState<number | null>(() => readBestScore(SLUG)?.value ?? null);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);
  const [liveMessage, setLiveMessage] = useState<string>('Puzzle Lights Out siap dimainkan.');

  const startNewPuzzle = useCallback(
    (targetSize: GridSize = size) => {
      sound.click();
      const next = generatePuzzle(targetSize);
      setSize(targetSize);
      setPuzzle(next);
      setBoard([...next.board]);
      setSolutionSet(new Set(next.solutionSet));
      setMoves(0);
      setHintIdx(null);
      setHintsUsed(0);
      setSolved(false);
      setIsNewBest(false);
      setLiveMessage(`Puzzle baru ${targetSize} kali ${targetSize} dimulai.`);
    },
    [size, sound],
  );

  const resetCurrent = useCallback(() => {
    sound.click();
    setBoard([...puzzle.board]);
    setSolutionSet(new Set(puzzle.solutionSet));
    setMoves(0);
    setHintIdx(null);
    setSolved(false);
    setLiveMessage('Papan dikembalikan ke posisi awal.');
  }, [puzzle, sound]);

  const handleCellClick = useCallback(
    (idx: number) => {
      if (solved) return;
      const result = applyPlayerMove(board, solutionSet, size, idx);
      const nextMoves = moves + 1;
      setBoard(result.board);
      setSolutionSet(result.solutionSet);
      setMoves(nextMoves);
      setHintIdx(null);

      if (result.solved) {
        sound.milestone();
        setSolved(true);
        const delta = Math.max(0, nextMoves - puzzle.optimalMoves);
        const saved = updateBestScore(SLUG, delta, {
          mode: 'lower',
          label: delta === 0 ? 'Optimal (0)' : `+${delta} langkah`,
        });
        setBestDelta(readBestScore(SLUG)?.value ?? delta);
        setIsNewBest(saved);
        setLiveMessage(`Selamat! Semua lampu padam dalam ${nextMoves} langkah.`);
      } else {
        const pitch = result.board[idx] ? 440 : 280;
        sound.tone({ frequency: pitch, endFrequency: pitch * 0.88, durationSec: 0.055, volume: 0.1, type: 'triangle' });
        setLiveMessage(`Langkah ${nextMoves}. Sisa langkah solusi ${result.solutionSet.size}.`);
      }
    },
    [board, moves, puzzle.optimalMoves, size, solutionSet, solved, sound],
  );

  const handleHint = useCallback(() => {
    if (solved) return;
    const cell = pickHintCell(solutionSet);
    if (cell === null) return;
    sound.click();
    setHintIdx(cell);
    setHintsUsed((prev) => prev + 1);
    setLiveMessage(`Hint disorot di baris ${Math.floor(cell / size) + 1} kolom ${(cell % size) + 1}.`);
  }, [size, solutionSet, solved, sound]);

  const litCount = useMemo(() => board.filter(Boolean).length, [board]);

  return (
    <div className="space-y-4">
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveMessage}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Langkah</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink)]">{moves}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Optimal</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--accent)]">{puzzle.optimalMoves}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Nyala</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink)]">{litCount}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Terbaik</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink)]">
              {bestDelta === null ? '-' : bestDelta === 0 ? '±0' : `+${bestDelta}`}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-0.5">
            {GRID_SIZES.map((s) => (
              <button key={s} type="button" onClick={() => startNewPuzzle(s)} aria-pressed={size === s}
                className={`min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-lg px-2.5 font-mono text-xs font-bold transition-colors duration-200 ease-[var(--ease-out-expo)] ${
                  size === s ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : `text-[var(--ink)] ${HOVER}bg-[var(--surface)]`
                }`}>
                {s}×{s}
              </button>
            ))}
          </div>
          <button type="button" onClick={handleHint} disabled={solved}
            className={`min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-xl bg-[#F59E0B] px-3.5 py-1.5 text-xs font-bold text-[#0F172A] shadow-[var(--shadow-sm)] transition-colors duration-200 ease-[var(--ease-out-expo)] ${HOVER}bg-[#D97706] disabled:opacity-50`}>
            Hint
          </button>
          <button type="button" onClick={resetCurrent}
            className={`min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-bold text-[var(--ink)] shadow-[var(--shadow-sm)] transition-colors duration-200 ease-[var(--ease-out-expo)] ${HOVER}bg-[var(--surface)]`}>
            Reset
          </button>
          <button type="button" onClick={() => startNewPuzzle(size)}
            className={`inline-flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] duration-200 ease-[var(--ease-out-expo)] ${HOVER}-translate-y-0.5 ${HOVER}bg-[var(--accent-hover)]`}>
            <ResetIcon className="h-3.5 w-3.5" />
            Acak Baru
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)] sm:p-6">
        <div
          className="mx-auto grid gap-2 sm:gap-2.5"
          style={{
            maxWidth: size <= 4 ? '380px' : '460px',
            gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
          }}
          role="group"
          aria-label={`Papan Lights Out ${size} kali ${size}`}
        >
          {board.map((isOn, idx) => {
            const isHint = hintIdx === idx;
            const row = Math.floor(idx / size);
            const col = idx % size;
            return (
              <motion.button
                key={idx}
                type="button"
                onClick={() => handleCellClick(idx)}
                whileTap={!solved && !reducedMotion ? { scale: 0.92 } : undefined}
                animate={solved && !reducedMotion ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                transition={solved && !reducedMotion
                  ? { delay: (row + col) * 0.04, duration: 0.35, ease: EASE_OUT_EXPO }
                  : spring}
                aria-pressed={isOn}
                aria-label={`Sel baris ${row + 1} kolom ${col + 1}, lampu ${isOn ? 'menyala' : 'mati'}${isHint ? ', disarankan hint' : ''}`}
                className={`flex aspect-square min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center justify-center rounded-2xl border transition-[transform,background-color,box-shadow,border-color,filter] duration-200 ease-[var(--ease-out-expo)] ${
                  isHint
                    ? 'border-[#FDE047] bg-gradient-to-br from-[#FCD34D] to-[#F59E0B] ring-4 ring-[#FCD34D]/50 shadow-[var(--shadow-md)]'
                    : isOn
                      ? `border-white/25 bg-gradient-to-br from-[#60A5FA] to-[#2563EB] shadow-[var(--shadow-md)] ${HOVER}brightness-110`
                      : solved
                        ? 'border-[#34D399]/60 bg-[#10B981]/20'
                        : 'border-slate-700/60 bg-gradient-to-br from-[#1E293B] to-[#0F172A] shadow-inner'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`block transition-colors duration-200 ease-[var(--ease-out-expo)] ${
                    isOn
                      ? 'h-3.5 w-3.5 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]'
                      : solved
                        ? 'h-2.5 w-2.5 rounded-full border border-[#6EE7B7] bg-transparent'
                        : 'h-2.5 w-2.5 rounded-full border border-slate-400/80 bg-transparent'
                  }`}
                />
              </motion.button>
            );
          })}
        </div>

        <p className="mt-4 text-center text-xs text-[var(--muted)]">
          Matikan semua lampu biru. Sisa langkah menurut solusi XOR aktif:{' '}
          <strong className="font-mono text-[var(--ink)]">{solutionSet.size}</strong>
          {hintsUsed > 0 ? ` · Hint dipakai: ${hintsUsed}` : ''}
        </p>

        {solved && (
          <motion.div initial={reducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring}
            className="mx-auto mt-5 max-w-md rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-center shadow-[var(--shadow-sm)]">
            <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--ink)]">
              <TrophyIcon className="h-5 w-5 text-[var(--accent)]" />
              {isNewBest ? 'Rekor Efisiensi Baru!' : 'Semua Lampu Padam!'}
            </div>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--accent)]">
              {moves} / {puzzle.optimalMoves} langkah
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {moves <= puzzle.optimalMoves
                ? 'Sempurna! Anda menyelesaikan secara optimal.'
                : `Selisih +${moves - puzzle.optimalMoves} langkah dari optimal.`}
            </p>
            <button type="button" onClick={() => startNewPuzzle(size)}
              className={`mt-4 inline-flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2 text-sm font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-colors duration-200 ease-[var(--ease-out-expo)] ${HOVER}bg-[var(--accent-hover)]`}>
              <ResetIcon className="h-4 w-4" />
              Puzzle Berikutnya
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
