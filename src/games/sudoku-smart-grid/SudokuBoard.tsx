import { motion } from 'framer-motion';
import { TrophyIcon } from '../../app/components/Icons';
import { EASE_OUT_EXPO, resolveTransition } from '../../engine/motionPresets';
import { DIFFICULTY_LABEL, boxOf, colOf, formatTime, rowOf, type SudokuState } from './logic';

interface SudokuBoardProps {
  state: SudokuState;
  selected: number | null;
  conflicts: ReadonlySet<number>;
  flashCells: ReadonlySet<number>;
  shakeIdx: number | null;
  selectedVal: number;
  reducedMotion: boolean;
  isNewBest: boolean;
  onSelect: (idx: number) => void;
  onNewGame: () => void;
}

export function SudokuBoard({
  state,
  selected,
  conflicts,
  flashCells,
  shakeIdx,
  selectedVal,
  reducedMotion,
  isNewBest,
  onSelect,
  onNewGame,
}: SudokuBoardProps) {
  return (
    <div className="w-full overflow-x-auto">
    <div
      className="relative grid aspect-square w-full min-w-[324px] grid-cols-9 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-md)] select-none"
      role="grid"
      aria-label="Papan Sudoku 9x9, gunakan panah untuk berpindah sel"
    >
      {state.values.map((val, idx) => {
        const r = rowOf(idx);
        const c = colOf(idx);
        const b = boxOf(idx);
        const isGiven = (state.puzzle[idx] ?? 0) !== 0;
        const isSelected = selected === idx;
        const sameUnit =
          selected !== null &&
          (rowOf(selected) === r || colOf(selected) === c || boxOf(selected) === b);
        const sameVal = selectedVal !== 0 && val === selectedVal && !isSelected;
        const isConflict = conflicts.has(idx);
        const isFlash = flashCells.has(idx);
        const noteMask = state.notes[idx] ?? 0;

        const borderR =
          c === 2 || c === 5
            ? 'border-r border-r-[var(--ink)]'
            : c === 8
              ? ''
              : 'border-r border-r-[var(--border)]';
        const borderB =
          r === 2 || r === 5
            ? 'border-b border-b-[var(--ink)]'
            : r === 8
              ? ''
              : 'border-b border-b-[var(--border)]';

        let bg = 'bg-[var(--surface)]';
        if (isFlash) bg = 'bg-emerald-200 dark:bg-emerald-800/70';
        else if (isSelected) bg = 'bg-[var(--accent-soft)]';
        else if (isConflict) bg = 'bg-red-100 dark:bg-red-900/60';
        else if (sameVal) bg = 'bg-blue-100 dark:bg-blue-900/50';
        else if (sameUnit) bg = 'bg-slate-100 dark:bg-slate-800/70';

        const textColor = isConflict
          ? 'text-red-700 dark:text-red-200'
          : isSelected
            ? 'text-[var(--ink)]'
            : isGiven
              ? 'text-[var(--ink)]'
              : 'text-[var(--accent)]';

        const stateWord = isSelected ? ' terpilih' : '';
        const conflictWord = isConflict ? ' konflik dengan angka lain' : '';

        return (
          <motion.button
            key={idx}
            type="button"
            role="gridcell"
            aria-selected={isSelected}
            aria-invalid={isConflict || undefined}
            aria-label={`Baris ${r + 1} kolom ${c + 1}${val ? ` nilai ${val}` : ' kosong'}${stateWord}${conflictWord}`}
            animate={shakeIdx === idx && !reducedMotion ? { x: [0, -4, 4, -3, 3, 0] } : { x: 0 }}
            transition={resolveTransition({ duration: 0.28, ease: EASE_OUT_EXPO }, reducedMotion)}
            onClick={() => onSelect(idx)}
            className={`relative flex min-h-[36px] min-w-0 touch-manipulation items-center justify-center font-mono transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:z-10 focus:outline-none ${borderR} ${borderB} ${bg} ${textColor} ${
              isSelected ? 'z-[1] ring-2 ring-inset ring-[var(--accent)]' : ''
            }`}
          >
            {val !== 0 ? (
              <span className={`text-base sm:text-xl ${isGiven ? 'font-extrabold' : 'font-semibold'}`}>
                {val}
              </span>
            ) : noteMask !== 0 ? (
              <span className="grid h-full w-full grid-cols-3 grid-rows-3 p-0.5 text-[8px] leading-none text-[var(--muted)] sm:text-[10px]">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <span key={d} className="flex items-center justify-center font-semibold">
                    {(noteMask & (1 << d)) !== 0 ? d : ''}
                  </span>
                ))}
              </span>
            ) : null}
            {isConflict && (
              <span aria-hidden="true" className="absolute top-0 right-0.5 text-[9px] leading-none font-black text-red-700 dark:text-red-200">
                !
              </span>
            )}
            {isSelected && (
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 border border-[var(--accent)]" />
            )}
          </motion.button>
        );
      })}

      {state.won && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--surface)]/92 p-6 text-center">
          <TrophyIcon className="h-10 w-10 text-amber-600 dark:text-amber-400" />
          <h3 className="font-display text-2xl font-extrabold text-[var(--ink)]">
            {isNewBest ? 'Rekor Waktu Baru!' : 'Puzzle Selesai!'}
          </h3>
          <p className="font-mono text-sm font-bold text-[var(--muted)] tabular-nums">
            {DIFFICULTY_LABEL[state.difficulty]} · {formatTime(state.elapsedSec)} · {state.mistakes} salah
          </p>
          <button
            type="button"
            onClick={onNewGame}
            className="mt-1 min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-200 ease-[var(--ease-out-expo)] active:scale-95 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
          >
            Main Lagi
          </button>
        </div>
      )}
    </div>
    </div>
  );
}
