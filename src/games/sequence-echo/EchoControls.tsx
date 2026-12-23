import { ResetIcon } from '../../app/components/Icons';
import type { EchoPhase, PadCountMode } from './logic';

export interface EchoMetric {
  readonly label: string;
  readonly value: string;
  readonly accent: boolean;
}

export const PRIMARY_BTN =
  'inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-2 rounded-xl border border-transparent bg-[var(--accent)] text-sm font-semibold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-px [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[var(--shadow-md)]';

interface EchoControlsProps {
  readonly mode: PadCountMode;
  readonly phase: EchoPhase;
  readonly pausedByHidden: boolean;
  readonly metrics: readonly EchoMetric[];
  readonly onSwitchMode: (count: PadCountMode) => void;
  readonly onPrimary: () => void;
}

export default function EchoControls({
  mode,
  phase,
  pausedByHidden,
  metrics,
  onSwitchMode,
  onPrimary,
}: EchoControlsProps) {
  const primaryLabel = pausedByHidden ? 'Lanjutkan' : phase === 'idle' ? 'Mulai' : 'Ulangi';

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
      <div className="flex flex-wrap items-center gap-5">
        {metrics.map((item) => (
          <div key={item.label}>
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">{item.label}</span>
            <span className={`font-mono text-xl font-bold tabular-nums ${item.accent ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'}`}>{item.value}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Pilih jumlah pad" className="inline-flex rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-1">
          {([4, 6] as const).map((count) => (
            <button
              key={count}
              type="button"
              aria-pressed={mode === count}
              onClick={() => onSwitchMode(count)}
              className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-lg px-3.5 text-xs font-semibold transition-[background-color,color,box-shadow] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${
                mode === count ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-sm)]' : 'text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]'
              }`}
            >{count} Pad</button>
          ))}
        </div>
        <button type="button" onClick={onPrimary} className={`${PRIMARY_BTN} px-4 py-2`}>
          <ResetIcon className="h-4 w-4" />{primaryLabel}
        </button>
      </div>
    </div>
  );
}
