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
    <div className="border-2 border-[var(--border)] bg-[var(--surface)] p-3 shadow-[4px_4px_0px_var(--shadow)]">
      <div className="text-xs uppercase tracking-wider text-[var(--muted)]">{label}</div>
      <div className="font-mono text-3xl font-bold tabular-nums text-[var(--ink)]">{value}</div>
    </div>
  );
}

function Chart({ series }: { series: number[] }) {
  const W = 320;
  const H = 110;
  const max = Math.max(20, ...series);
  const bw = W / series.length;
  return (
    <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full" role="img" aria-label="Grafik WPM per 5 detik">
      <line x1="0" y1={H} x2={W} y2={H} stroke="var(--border)" strokeWidth="2" />
      {series.map((v, i) => {
        const h = (v / max) * (H - 14);
        return (
          <g key={i}>
            <rect x={i * bw + 3} y={H - h} width={bw - 6} height={h} fill="var(--accent)" />
            <text x={i * bw + bw / 2} y={H + 13} textAnchor="middle" fontSize="9" fill="var(--muted)" fontFamily="monospace">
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
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Net WPM" value={result.wpm.toFixed(1)} />
        <Stat label="Akurasi" value={`${result.accuracy.toFixed(1)}%`} />
      </div>
      <div className="border-2 border-[var(--border)] bg-[var(--surface)] p-3">
        <div className="mb-2 text-xs uppercase tracking-wider text-[var(--muted)]">WPM per 5 detik</div>
        <Chart series={result.series} />
      </div>
      <div className="border-2 border-[var(--border)] bg-[var(--surface)] p-3">
        <div className="mb-2 text-xs uppercase tracking-wider text-[var(--muted)]">Huruf paling sering salah</div>
        {result.topTypos.length === 0 ? (
          <p className="text-sm text-[var(--ink)]">Tidak ada typo. Bersih!</p>
        ) : (
          <ul className="flex gap-3">
            {result.topTypos.map((t) => (
              <li key={t.ch} className="border-2 border-[var(--border)] px-3 py-1 font-mono tabular-nums text-[var(--ink)]">
                <span className="text-lg font-bold">{t.ch}</span> <span className="text-xs text-[var(--muted)]">×{t.n}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="flex items-center gap-2 font-mono text-sm tabular-nums text-[var(--ink)]">
        <TrophyIcon className="h-4 w-4" /> Best WPM mode ini: {best.toFixed(1)}
        {isNewBest ? <span className="bg-[var(--accent)] px-2 text-[var(--accent-ink)]">REKOR BARU</span> : null}
      </p>
      <div className="flex gap-3">
        <button type="button" onClick={onRetry} className="flex items-center gap-2 border-2 border-[var(--border)] bg-[var(--accent)] px-4 py-2 font-bold text-[var(--accent-ink)] shadow-[4px_4px_0px_var(--shadow)] hover:bg-[var(--accent-hover)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_var(--shadow)]">
          <ResetIcon className="h-4 w-4" /> Ulangi
        </button>
        <button type="button" onClick={onMenu} className="border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-bold text-[var(--ink)] shadow-[4px_4px_0px_var(--shadow)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_var(--shadow)]">
          Ganti Mode
        </button>
      </div>
    </div>
  );
}
