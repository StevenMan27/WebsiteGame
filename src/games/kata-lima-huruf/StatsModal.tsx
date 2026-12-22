import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import type { GuessStats } from './logic';

interface Props {
  stats: GuessStats;
  target: string;
  phase: 'won' | 'lost' | 'stats';
  onClose: () => void;
  onPlayAgain: () => void;
  isDaily: boolean;
}

export function StatsModal({ stats, target, phase, onClose, onPlayAgain, isDaily }: Props) {
  const winRate = stats.played === 0 ? 0 : Math.round((stats.won / stats.played) * 100);
  const maxBar = Math.max(1, ...stats.dist);

  return (
    <div className="space-y-4 border-2 border-[var(--border)] bg-[var(--surface)] p-4 shadow-[4px_4px_0px_var(--shadow)]">
      {phase !== 'stats' && (
        <div className="border-2 border-[var(--border)] bg-[var(--bg)] p-3 text-center">
          <p className="font-display text-xl font-bold text-[var(--ink)]">
            {phase === 'won' ? 'Luar biasa! Tebakan tepat.' : 'Kesempatan habis'}
          </p>
          <p className="mt-1 font-mono text-sm tracking-widest text-[var(--muted)]">
            KATA: <span className="font-bold text-[var(--ink)]">{target}</span>
          </p>
        </div>
      )}

      <div className="grid grid-cols-4 gap-2 text-center font-mono tabular-nums text-[var(--ink)]">
        <div className="border-2 border-[var(--border)] p-2">
          <div className="text-xl font-bold">{stats.played}</div>
          <div className="text-[10px] uppercase text-[var(--muted)]">Main</div>
        </div>
        <div className="border-2 border-[var(--border)] p-2">
          <div className="text-xl font-bold">{winRate}%</div>
          <div className="text-[10px] uppercase text-[var(--muted)]">Menang</div>
        </div>
        <div className="border-2 border-[var(--border)] p-2">
          <div className="text-xl font-bold">{stats.streak}</div>
          <div className="text-[10px] uppercase text-[var(--muted)]">Streak</div>
        </div>
        <div className="border-2 border-[var(--border)] p-2">
          <div className="flex items-center justify-center gap-0.5 text-xl font-bold">
            <TrophyIcon className="h-4 w-4 text-[#EAB308]" />
            {stats.maxStreak}
          </div>
          <div className="text-[10px] uppercase text-[var(--muted)]">Terbaik</div>
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Distribusi Tebakan</p>
        {stats.dist.map((count, i) => {
          const pct = Math.max(8, Math.round((count / maxBar) * 100));
          return (
            <div key={i} className="flex items-center gap-2 font-mono text-xs tabular-nums">
              <span className="w-3 font-bold text-[var(--ink)]">{i + 1}</span>
              <div className="flex-1 bg-[var(--bg)]">
                <div
                  className="bg-[var(--accent)] px-2 py-0.5 text-right font-bold text-[var(--accent-ink)]"
                  style={{ width: `${pct}%` }}
                >
                  {count}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        {phase !== 'stats' && (
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex items-center gap-1.5 border-2 border-[var(--border)] bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--accent-ink)] shadow-[3px_3px_0px_var(--shadow)]"
          >
            <ResetIcon className="h-4 w-4" />
            {isDaily ? 'Coba Mode Bebas' : 'Kata Baru'}
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-bold text-[var(--ink)] shadow-[3px_3px_0px_var(--shadow)]"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}
