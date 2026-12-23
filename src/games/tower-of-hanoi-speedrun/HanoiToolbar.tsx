import { ResetIcon } from '../../app/components/Icons';
import { DISK_COUNTS, formatSpeedrunMs } from './logic';

interface HanoiToolbarProps {
  elapsedMs: number;
  moves: number;
  optimal: number;
  diskCount: number;
  bestForCurrent: number | null;
  isAutoSolving: boolean;
  onSelectCount: (count: number) => void;
  onAutoSolve: () => void;
  onReset: () => void;
}

export function HanoiToolbar({
  elapsedMs,
  moves,
  optimal,
  diskCount,
  bestForCurrent,
  isAutoSolving,
  onSelectCount,
  onAutoSolve,
  onReset,
}: HanoiToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Timer</span>
          <span className="font-mono text-xl font-bold tabular-nums text-[var(--accent)]">
            {formatSpeedrunMs(elapsedMs)}
          </span>
        </div>
        <div>
          <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Langkah</span>
          <span className="font-mono text-xl font-bold tabular-nums">
            {moves}/{optimal}
          </span>
        </div>
        <div>
          <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Best ({diskCount}D)</span>
          <span className="font-mono text-xl font-bold tabular-nums">
            {bestForCurrent !== null ? formatSpeedrunMs(bestForCurrent) : '-'}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-0.5">
          {DISK_COUNTS.map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => onSelectCount(count)}
              aria-pressed={diskCount === count}
              aria-label={`Pilih ${count} cakram`}
              className={`min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-lg px-2.5 font-mono text-xs font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] ${
                diskCount === count
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--surface)]'
              }`}
            >
              {count}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onAutoSolve}
          disabled={isAutoSolving}
          className="min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-xl bg-[#F59E0B] px-3.5 py-1.5 text-xs font-bold text-[#0F172A] shadow-[var(--shadow-sm)] transition-colors duration-200 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#D97706] disabled:opacity-50"
        >
          Auto-Solve
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-colors duration-200 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
        >
          <ResetIcon className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>
    </div>
  );
}
