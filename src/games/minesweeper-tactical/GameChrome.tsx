import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { DIFFICULTIES } from './logic';
import type { BoardState, DifficultyConfig } from './logic';

export const BTN_BASE =
  'min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-xl border px-3.5 py-1.5 text-sm font-bold shadow-[var(--shadow-sm)] transition-[transform,background-color,border-color,color] duration-200 ease-[var(--ease-out-expo)] active:scale-95';
export const BTN_INACTIVE =
  'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg)]';
const ARMED = 'border-[var(--status-danger)] bg-[var(--status-danger)] text-[var(--status-solid-ink)]';

export function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${sec.toFixed(1)}s`;
}

interface TopBarProps {
  diff: DifficultyConfig;
  phase: BoardState['phase'];
  armReset: boolean;
  armDiffId: string | null;
  onDiffPress: (cfg: DifficultyConfig) => void;
  onResetPress: () => void;
}

export function TopBar({ diff, phase, armReset, armDiffId, onDiffPress, onResetPress }: TopBarProps) {
  const resetArmed = armReset && phase === 'playing';
  return (
    <div className="flex flex-wrap items-center gap-2">
      {DIFFICULTIES.map((cfg) => {
        const armed = armDiffId === cfg.id && phase === 'playing';
        const tone = armed
          ? ARMED
          : diff.id === cfg.id
            ? 'border-transparent bg-[var(--accent)] text-[var(--accent-ink)]'
            : BTN_INACTIVE;
        return (
          <button
            key={cfg.id}
            type="button"
            aria-pressed={diff.id === cfg.id}
            onClick={() => onDiffPress(cfg)}
            className={`${BTN_BASE} ${tone}`}
          >
            {armed ? (cfg.id === diff.id ? 'Yakin ulangi?' : `Yakin ganti ke ${cfg.label}?`) : cfg.label}
          </button>
        );
      })}
      <button
        type="button"
        onClick={onResetPress}
        className={`ml-auto flex items-center gap-1.5 ${BTN_BASE} ${resetArmed ? ARMED : BTN_INACTIVE}`}
      >
        <ResetIcon className="h-4 w-4" /> {resetArmed ? 'Yakin ulangi?' : 'Ulangi'}
      </button>
    </div>
  );
}

export function StatsRow({ minesLeft, elapsedSec, bestTime }: { minesLeft: number; elapsedSec: number; bestTime: number | null }) {
  const tile = 'rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-[var(--ink)] shadow-[var(--shadow-sm)]';
  const label = 'text-[11px] uppercase text-[var(--muted)]';
  return (
    <div className="grid grid-cols-3 gap-2.5 font-mono tabular-nums">
      <div className={tile}>
        <div className={label}>Ranjau</div>
        <div className="text-xl font-bold">{minesLeft}</div>
      </div>
      <div className={tile}>
        <div className={label}>Waktu</div>
        <div className="text-xl font-bold">{formatSec(elapsedSec)}</div>
      </div>
      <div className={tile}>
        <div className={`flex items-center gap-1 ${label}`}><TrophyIcon className="h-3 w-3" /> Terbaik</div>
        <div className="text-xl font-bold">{bestTime === null ? '--' : formatSec(bestTime)}</div>
      </div>
    </div>
  );
}

interface ToolRowProps {
  tool: 'dig' | 'flag';
  onToolChange: (tool: 'dig' | 'flag') => void;
}

export function ToolRow({ tool, onToolChange }: ToolRowProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        aria-pressed={tool === 'dig'}
        onClick={() => onToolChange('dig')}
        className={`${BTN_BASE} py-2.5 text-center ${tool === 'dig' ? 'border-transparent bg-[var(--accent)] text-[var(--accent-ink)]' : BTN_INACTIVE}`}
      >
        Mode Gali
      </button>
      <button
        type="button"
        aria-pressed={tool === 'flag'}
        onClick={() => onToolChange('flag')}
        className={`${BTN_BASE} py-2.5 text-center ${tool === 'flag' ? 'border-transparent bg-[#DC2626] text-white' : BTN_INACTIVE}`}
      >
        Mode Bendera
      </button>
    </div>
  );
}

interface GameOverBannerProps {
  phase: BoardState['phase'];
  elapsedSec: number;
  isNewBest: boolean;
  isDark: boolean;
  onPlayAgain: () => void;
}

export function GameOverBanner({ phase, elapsedSec, isNewBest, isDark, onPlayAgain }: GameOverBannerProps) {
  const isWon = phase === 'won';
  const wonTone = isDark
    ? 'border-[#166534] bg-[#052E16] text-[#DCFCE7]'
    : 'border-[#86EFAC] bg-[#DCFCE7] text-[#0F172A]';
  const lostTone = isDark
    ? 'border-[#7F1D1D] bg-[#450A0A] text-[#FEE2E2]'
    : 'border-[#FCA5A5] bg-[#FEE2E2] text-[#0F172A]';
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 shadow-[var(--shadow-md)] ${isWon ? wonTone : lostTone}`}>
      <div>
        <p className="font-display text-xl font-bold">
          {isWon ? 'Semua Ranjau Teridentifikasi!' : 'Ranjau Meledak!'}
        </p>
        <p className="font-mono text-sm tabular-nums">
          {isWon ? `Waktu selesai: ${formatSec(elapsedSec)}` : 'Klik Ulangi untuk mencoba lagi.'}
          {isWon && isNewBest ? ' - REKOR BARU!' : ''}
        </p>
      </div>
      <button
        type="button"
        onClick={onPlayAgain}
        className={`${BTN_BASE} bg-[var(--accent)] text-[var(--accent-ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]`}
      >
        Main Lagi
      </button>
    </div>
  );
}
