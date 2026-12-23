import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import type { Difficulty } from './generator';
import { DIFFICULTY_LABEL, MAX_HINTS, formatTime } from './logic';

const DIFFS: Difficulty[] = ['easy', 'medium', 'hard'];

interface SudokuToolbarProps {
  difficulty: Difficulty;
  elapsedSec: number;
  mistakes: number;
  currentBest: number | null;
  onStartNew: (diff: Difficulty) => void;
}

export function SudokuToolbar({
  difficulty,
  elapsedSec,
  mistakes,
  currentBest,
  onStartNew,
}: SudokuToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5 shadow-[var(--shadow-sm)]">
      <div className="flex items-center gap-1.5">
        {DIFFS.map((d) => {
          const active = difficulty === d;
          return (
            <button
              key={d}
              type="button"
              aria-pressed={active}
              onClick={() => onStartNew(d)}
              className={`min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition-[transform,background-color,color] duration-200 ease-[var(--ease-out-expo)] active:scale-95 ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-sm)]'
                  : 'bg-transparent text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg)]'
              }`}
            >
              {DIFFICULTY_LABEL[d]}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-3 font-mono text-xs font-bold tabular-nums">
        <span title="Waktu" aria-label={`Waktu ${formatTime(elapsedSec)}`}>
          {formatTime(elapsedSec)}
        </span>
        <span className="text-[var(--muted)]" title="Salah">
          Salah: {mistakes}
        </span>
        {currentBest !== null && (
          <span className="inline-flex items-center gap-1 text-[var(--accent)]">
            <TrophyIcon className="h-3.5 w-3.5" />
            <span className="sr-only">Waktu terbaik</span>
            {formatTime(currentBest)}
          </span>
        )}
      </div>
    </div>
  );
}

interface SudokuControlsProps {
  canUndo: boolean;
  canErase: boolean;
  canHint: boolean;
  noteMode: boolean;
  hintsLeft: number;
  onUndo: () => void;
  onErase: () => void;
  onToggleNoteMode: () => void;
  onHint: () => void;
  onNewGame: () => void;
}

const CONTROL_BASE =
  'min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-xl border py-2.5 text-xs font-bold shadow-[var(--shadow-sm)] transition-[transform,background-color,color,border-color] duration-200 ease-[var(--ease-out-expo)] active:scale-95 disabled:opacity-50';

export function SudokuControls({
  canUndo,
  canErase,
  canHint,
  noteMode,
  hintsLeft,
  onUndo,
  onErase,
  onToggleNoteMode,
  onHint,
  onNewGame,
}: SudokuControlsProps) {
  return (
    <>
      <div className="grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo langkah terakhir"
          className={`${CONTROL_BASE} border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg)]`}
        >
          Undo
        </button>
        <button
          type="button"
          onClick={onErase}
          disabled={!canErase}
          aria-label="Hapus isi sel terpilih"
          className={`${CONTROL_BASE} border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg)]`}
        >
          Hapus
        </button>
        <button
          type="button"
          onClick={onToggleNoteMode}
          aria-pressed={noteMode}
          aria-label={`Mode catatan ${noteMode ? 'aktif' : 'nonaktif'}`}
          className={`${CONTROL_BASE} ${
            noteMode
              ? 'border-[var(--status-warning-solid)] bg-[var(--status-warning-solid)] text-[var(--status-solid-ink)]'
              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg)]'
          }`}
        >
          Catatan: {noteMode ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={onHint}
          disabled={!canHint}
          aria-label={`Hint, sisa ${hintsLeft} dari ${MAX_HINTS}`}
          className={`${CONTROL_BASE} border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg)]`}
        >
          Hint ({hintsLeft}/{MAX_HINTS})
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
        <span>Keyboard: 1-9, Panah, Backspace, N (Catatan), H (Hint)</span>
        <button
          type="button"
          onClick={onNewGame}
          aria-label="Acak puzzle baru"
          className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center gap-1.5 rounded-xl px-2 text-xs font-bold text-[var(--ink)] transition-colors duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent)]"
        >
          <ResetIcon className="h-3.5 w-3.5" />
          Acak Baru
        </button>
      </div>
    </>
  );
}

interface SudokuNumpadProps {
  remaining: readonly number[];
  noteMode: boolean;
  won: boolean;
  onDigit: (d: number) => void;
}

export function SudokuNumpad({ remaining, noteMode, won, onDigit }: SudokuNumpadProps) {
  return (
    <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-9" role="group" aria-label="Numpad angka 1 sampai 9">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
        const left = remaining[d] ?? 0;
        const disabled = won || (left === 0 && !noteMode);
        return (
          <button
            key={d}
            type="button"
            onClick={() => onDigit(d)}
            disabled={disabled}
            aria-label={`Angka ${d}, sisa ${left}`}
            className={`flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer flex-col items-center justify-center rounded-xl border border-[var(--border)] py-2 font-mono shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] duration-200 ease-[var(--ease-out-expo)] active:scale-95 ${
              left === 0
                ? 'bg-slate-200/70 opacity-45 dark:bg-slate-800'
                : 'bg-[var(--surface)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-blue-50 [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[var(--shadow-md)] [@media(hover:hover)_and_(pointer:fine)]:dark:hover:bg-slate-800'
            }`}
          >
            <span className="text-base font-extrabold text-[var(--ink)]">{d}</span>
            <span className="text-[10px] font-bold text-[var(--muted)]">{left}</span>
          </button>
        );
      })}
    </div>
  );
}
