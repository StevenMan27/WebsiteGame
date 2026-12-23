import type { Result } from './logic';
import { BUCKET_SEC } from './logic';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';

interface Props {
  result: Result;
  best: number;
  isNewBest: boolean;
  onRetry: () => void;
  onMenu: () => void;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)]">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">{label}</div>
      <div className="mt-0.5 font-mono text-3xl font-bold tabular-nums text-[var(--text-primary)]">{value}</div>
    </div>
  );
}

function Chart({ series }: { series: number[] }) {
  const W = 320;
  const H = 110;
  const max = Math.max(20, ...series);
  const bw = W / Math.max(1, series.length);
  return (
    <svg viewBox={`0 0 ${W} ${H + 20}`} className="w-full" role="img" aria-label="Grafik WPM per 5 detik">
      <line x1="0" y1={H} x2={W} y2={H} stroke="var(--border-strong)" strokeWidth="1" />
      {series.map((v, i) => {
        const h = Math.max(2, (v / max) * (H - 16));
        return (
          <g key={i}>
            <rect
              x={i * bw + 4}
              y={H - h}
              width={Math.max(4, bw - 8)}
              height={h}
              rx="4"
              fill="var(--accent)"
            />
            <text
              x={i * bw + bw / 2}
              y={H + 14}
              textAnchor="middle"
              fontSize="9"
              fill="var(--text-secondary)"
              fontFamily="monospace"
            >
              {(i + 1) * BUCKET_SEC}s
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function ResultsPanel({ result, best, isNewBest, onRetry, onMenu }: Props) {
  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Hasil</h2>
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Net WPM" value={result.wpm.toFixed(1)} />
        <Stat label="Akurasi" value={`${result.accuracy.toFixed(1)}%`} />
      </div>
      <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)]">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          WPM per {BUCKET_SEC} detik
        </div>
        <Chart series={result.series} />
      </div>
      <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)]">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Huruf paling sering salah
        </div>
        {result.topTypos.length === 0 ? (
          <p className="text-sm text-[var(--text-primary)]">Tidak ada typo. Bersih!</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {result.topTypos.map((t) => (
              <li
                key={t.ch}
                className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-1.5 font-mono tabular-nums text-[var(--text-primary)]"
              >
                <span className="text-base font-bold">{t.ch}</span>{' '}
                <span className="text-xs text-[var(--text-secondary)]">×{t.n}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="flex flex-wrap items-center gap-2 font-mono text-sm tabular-nums text-[var(--text-primary)]">
        <TrophyIcon aria-hidden="true" className="h-4 w-4 text-[#B45309]" /> Best WPM mode ini: <strong>{best.toFixed(1)}</strong>
        {isNewBest ? (
          <span className="rounded-full bg-[#047857] px-2.5 py-0.5 text-[11px] font-semibold text-white">
            REKOR BARU
          </span>
        ) : null}
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-px [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
        >
          <ResetIcon aria-hidden="true" className="h-4 w-4" /> Ulangi
        </button>
        <button
          type="button"
          onClick={onMenu}
          className="min-h-[44px] min-w-[44px] touch-manipulation rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
        >
          Ganti Mode
        </button>
      </div>
    </div>
  );
}
