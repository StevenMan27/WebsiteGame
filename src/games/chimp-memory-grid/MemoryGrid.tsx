import { motion, type Transition } from 'framer-motion';
import type { ChimpPhase } from './logic';

interface MemoryGridProps {
  phase: ChimpPhase;
  levelCount: number;
  nextExpected: number;
  board: Map<number, number>;
  clearedCells: Set<number>;
  wrongCell: number | null;
  reducedMotion: boolean;
  spring: Transition;
  cellIndices: number[];
  onCellClick: (cellIdx: number) => void;
}

const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:';

export function MemoryGrid({
  phase,
  levelCount,
  nextExpected,
  board,
  clearedCells,
  wrongCell,
  reducedMotion,
  spring,
  cellIndices,
  onCellClick,
}: MemoryGridProps) {
  const isBoardInteractive = phase === 'showing' || phase === 'hidden';

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-md)] sm:p-4">
      <div className="mb-3 flex items-center justify-between gap-3 text-xs font-semibold text-[var(--muted)]">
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
          const isCleared = clearedCells.has(cellIdx);

          if (!isActive) {
            return (
              <div
                key={cellIdx}
                className="aspect-square min-h-[46px] rounded-lg border border-dashed border-[var(--border)]/15 bg-[var(--bg)]/40"
                aria-hidden="true"
              />
            );
          }

          const stateClasses = isWrong
            ? 'border-[#991B1B] bg-[#DC2626] text-white shadow-[var(--shadow-md)]'
            : isHiddenCover
              ? `border-transparent bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-sm)] ${HOVER}hover:-translate-y-0.5 ${HOVER}hover:shadow-[var(--shadow-md)]`
              : `border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-sm)] ${HOVER}hover:-translate-y-0.5 ${HOVER}hover:bg-[var(--bg)] ${HOVER}hover:shadow-[var(--shadow-md)]`;

          return (
            <motion.button
              key={`${levelCount}-${cellIdx}`}
              type="button"
              disabled={!isBoardInteractive}
              onClick={() => onCellClick(cellIdx)}
              initial={reducedMotion ? false : { scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={spring}
              aria-pressed={isCleared}
              aria-label={
                showNumber
                  ? `Angka ${value}`
                  : isWrong
                    ? `Salah, angka ${value}`
                    : 'Kotak tersembunyi bertanda tanya'
              }
              className={`flex aspect-square min-h-[46px] touch-manipulation cursor-pointer items-center justify-center rounded-xl border font-mono text-lg font-bold tabular-nums transition-[transform,background-color,color,border-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] sm:text-xl ${stateClasses} disabled:cursor-default`}
            >
              <span aria-hidden="true">{showNumber ? value : isWrong ? value : '?'}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
