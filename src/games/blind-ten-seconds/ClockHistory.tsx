import { formatDeltaMs, formatStopwatch } from './logic';
import type { ClockAttempt } from './logic';

interface ClockHistoryProps {
  history: ClockAttempt[];
}

export function ClockHistory({ history }: ClockHistoryProps) {
  if (history.length === 0) return null;

  return (
    <section
      aria-label="Riwayat 5 percobaan terakhir"
      className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] p-4 space-y-2.5"
    >
      <h2 className="text-sm font-bold">5 Percobaan Terakhir</h2>
      <div className="divide-y divide-[var(--bg-subtle)]">
        {history.map((item) => (
          <div key={item.id} className="py-2 flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
            <span className="text-[var(--text-secondary)]">Target {item.targetSec}s</span>
            <span className="font-bold">{formatStopwatch(item.actualMs)}s</span>
            <span
              className={`font-bold ${
                item.absDeltaMs <= 50
                  ? 'text-[var(--status-success)]'
                  : item.absDeltaMs <= 250
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--status-danger)]'
              }`}
            >
              {formatDeltaMs(item.deltaMs)}
            </span>
            <span className="hidden sm:inline font-sans font-semibold text-[var(--text-secondary)]">
              {item.grade}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
