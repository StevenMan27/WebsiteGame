import { TARGET_OPTIONS } from './logic';
import type { Phase, TargetSeconds } from './logic';

interface TargetSelectorProps {
  targetSec: TargetSeconds;
  phase: Phase;
  bestMs: number | undefined;
  onSelect: (next: TargetSeconds) => void;
}

export function TargetSelector({ targetSec, phase, bestMs, onSelect }: TargetSelectorProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div role="group" aria-label="Pilih target durasi" className="inline-flex gap-2">
        {TARGET_OPTIONS.map((sec) => {
          const active = targetSec === sec;
          return (
            <button
              key={sec}
              type="button"
              disabled={phase === 'running'}
              aria-pressed={active}
              onClick={() => onSelect(sec)}
              className={`tactile-btn-flat min-h-[44px] touch-manipulation px-4 text-sm font-mono font-bold tabular-nums transition-[transform,background-color,color] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {sec}s
            </button>
          );
        })}
      </div>

      <div className="font-mono text-xs sm:text-sm font-bold text-[var(--text-secondary)] tabular-nums">
        Best {targetSec}s:{' '}
        <span className="text-[var(--status-success)]">
          {bestMs !== undefined ? `±${bestMs} ms` : '-'}
        </span>
      </div>
    </div>
  );
}
