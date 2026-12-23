import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { ScreenShake } from '../../engine/juice';
import { ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import {
  DIFFICULTIES,
  chordReveal,
  createEmptyBoard,
  revealCell,
  toggleFlag,
} from './logic';
import type { ActionResult, BoardState, Cell, DifficultyConfig } from './logic';

const SLUG = 'minesweeper-tactical';
type ToolMode = 'dig' | 'flag';

const NUM_COLORS: Record<number, string> = {
  1: '#2563EB', 2: '#15803D', 3: '#DC2626', 4: '#1E3A8A',
  5: '#991B1B', 6: '#0F766E', 7: '#0F172A', 8: '#475569',
};

function FlagSvg() {
  return (
    <svg viewBox="0 0 24 24" className="h-[64%] w-[64%]" aria-hidden>
      <path d="M7.5 19.5V5.5" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M8 5.2L19 9.5L8 13.8Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="1" strokeLinejoin="round" />
      <path d="M5 20H11" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function MineSvg({ exploded }: { exploded: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[68%] w-[68%]" aria-hidden>
      <path d="M12 3V21M3 12H21M5.6 5.6L18.4 18.4M18.4 5.6L5.6 18.4" stroke={exploded ? '#FEF9C3' : '#1E293B'} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="12" r="5.8" fill={exploded ? '#FEF08A' : '#0F172A'} stroke={exploded ? '#F59E0B' : '#334155'} strokeWidth="1.2" />
      <circle cx="10" cy="10" r="1.5" fill="#FFFFFF" opacity="0.9" />
    </svg>
  );
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${sec.toFixed(1)}s`;
}

export default function MinesweeperTactical() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [diff, setDiff] = useState<DifficultyConfig>(DIFFICULTIES[0]!);
  const [board, setBoard] = useState<BoardState>(() => createEmptyBoard(DIFFICULTIES[0]!));
  const [tool, setTool] = useState<ToolMode>('dig');
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);
  const [bestTime, setBestTime] = useState<number | null>(() => readBestScore(`${SLUG}-${DIFFICULTIES[0]!.id}`)?.value ?? null);

  const startMsRef = useRef<number>(0);
  const boardWrapRef = useRef<HTMLDivElement | null>(null);
  const shakeRef = useRef<ScreenShake>(new ScreenShake());
  const poolRef = useRef<ParticlePool>(new ParticlePool());
  const { canvasRef, metrics, getContext, clear } = useCanvas();

  const refreshBest = useCallback((id: string) => {
    setBestTime(readBestScore(`${SLUG}-${id}`)?.value ?? null);
  }, []);

  const resetBoard = useCallback((nextDiff: DifficultyConfig) => {
    sound.click();
    setDiff(nextDiff);
    setBoard(createEmptyBoard(nextDiff));
    setElapsedSec(0);
    setIsNewBest(false);
    refreshBest(nextDiff.id);
    poolRef.current.clear();
  }, [sound, refreshBest]);

  useEffect(() => {
    if (board.phase !== 'playing') return;
    const id = window.setInterval(() => {
      setElapsedSec((performance.now() - startMsRef.current) / 1000);
    }, 100);
    return () => window.clearInterval(id);
  }, [board.phase]);

  useGameLoop((dt) => {
    const shake = shakeRef.current.update(dt);
    const wrap = boardWrapRef.current;
    if (wrap) {
      wrap.style.transform = reducedMotion || (shake.x === 0 && shake.y === 0)
        ? ''
        : `translate(${shake.x.toFixed(1)}px, ${shake.y.toFixed(1)}px)`;
    }
    const ctx = getContext();
    if (ctx && metrics.width > 0) {
      poolRef.current.update(dt);
      clear();
      poolRef.current.render(ctx);
    }
  });

  const emitAtCell = useCallback((r: number, c: number, kind: 'explode' | 'win') => {
    if (reducedMotion || metrics.width === 0) return;
    const x = ((c + 0.5) / diff.cols) * metrics.width;
    const y = ((r + 0.5) / diff.rows) * metrics.height;
    if (kind === 'explode') {
      poolRef.current.sparkImpact(x, y, '#EF4444', 24);
      poolRef.current.rippleRing(x, y, '#DC2626', 64);
      shakeRef.current.trigger(6, 0.24);
    } else {
      poolRef.current.confettiBurst(metrics.width / 2, metrics.height / 3, 36);
    }
  }, [diff.cols, diff.rows, metrics.height, metrics.width, reducedMotion]);

  const applyResult = useCallback((res: ActionResult, prevPhase: BoardState['phase'], r: number, c: number) => {
    if (!res.changed) return;
    if (prevPhase === 'ready' && res.state.phase === 'playing') {
      startMsRef.current = performance.now();
    }
    setBoard(res.state);
    if (res.flaggedNow !== null) {
      sound.tone({ frequency: res.flaggedNow ? 640 : 420, durationSec: 0.04, volume: 0.04, type: 'triangle' });
      return;
    }
    if (res.hitMine) {
      setElapsedSec(prevPhase === 'ready' ? 0 : (performance.now() - startMsRef.current) / 1000);
      sound.explosion();
      emitAtCell(r, c, 'explode');
      return;
    }
    if (res.wonNow) {
      const secs = Math.round(((performance.now() - startMsRef.current) / 1000) * 10) / 10;
      setElapsedSec(secs);
      const best = updateBestScore(`${SLUG}-${diff.id}`, secs, { mode: 'lower' });
      updateBestScore(SLUG, secs, { mode: 'lower', label: diff.label });
      setIsNewBest(best);
      refreshBest(diff.id);
      sound.milestone();
      emitAtCell(r, c, 'win');
      return;
    }
    sound.tone({ frequency: res.revealedNow > 3 ? 560 : 480, durationSec: 0.04, volume: 0.035, type: 'sine' });
  }, [diff.id, diff.label, emitAtCell, refreshBest, sound]);

  const onCellClick = useCallback((cell: Cell) => {
    if (board.phase === 'won' || board.phase === 'lost') return;
    if (cell.revealed) {
      applyResult(chordReveal(board, cell.row, cell.col), board.phase, cell.row, cell.col);
      return;
    }
    const res = tool === 'flag' ? toggleFlag(board, cell.row, cell.col) : revealCell(board, cell.row, cell.col);
    applyResult(res, board.phase, cell.row, cell.col);
  }, [applyResult, board, tool]);

  const onCellContext = useCallback((e: MouseEvent, cell: Cell) => {
    e.preventDefault();
    if (board.phase === 'won' || board.phase === 'lost' || cell.revealed) return;
    applyResult(toggleFlag(board, cell.row, cell.col), board.phase, cell.row, cell.col);
  }, [applyResult, board]);

  const minesLeft = board.config.mines - board.flagsUsed;
  const cellPx = diff.id === 'expert' ? 'min-w-[26px] text-xs' : diff.id === 'intermediate' ? 'min-w-[26px] text-sm' : 'min-w-[34px] text-base';

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        {DIFFICULTIES.map((cfg) => (
          <button
            key={cfg.id}
            type="button"
            aria-pressed={diff.id === cfg.id}
            onClick={() => resetBoard(cfg)}
            className={`cursor-pointer rounded-xl border px-3.5 py-1.5 text-sm font-bold shadow-[var(--shadow-sm)] transition-all active:scale-95 ${
              diff.id === cfg.id ? 'border-transparent bg-[var(--accent)] text-[var(--accent-ink)]' : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--bg)]'
            }`}
          >
            {cfg.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => resetBoard(diff)}
          className="ml-auto flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-sm font-bold text-[var(--ink)] shadow-[var(--shadow-sm)] hover:bg-[var(--bg)]"
        >
          <ResetIcon className="h-4 w-4" /> Ulangi
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2.5 font-mono tabular-nums">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-[var(--ink)] shadow-[var(--shadow-sm)]">
          <div className="text-[11px] uppercase text-[var(--muted)]">Ranjau</div>
          <div className="text-xl font-bold">{minesLeft}</div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-[var(--ink)] shadow-[var(--shadow-sm)]">
          <div className="text-[11px] uppercase text-[var(--muted)]">Waktu</div>
          <div className="text-xl font-bold">{formatSec(elapsedSec)}</div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-[var(--ink)] shadow-[var(--shadow-sm)]">
          <div className="flex items-center gap-1 text-[11px] uppercase text-[var(--muted)]"><TrophyIcon className="h-3 w-3" /> Terbaik</div>
          <div className="text-xl font-bold">{bestTime === null ? '--' : formatSec(bestTime)}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-pressed={tool === 'dig'}
          onClick={() => setTool('dig')}
          className={`cursor-pointer rounded-xl border py-2.5 text-sm font-bold shadow-[var(--shadow-sm)] transition-all ${
            tool === 'dig' ? 'border-transparent bg-[var(--accent)] text-[var(--accent-ink)]' : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--bg)]'
          }`}
        >
          Mode Gali
        </button>
        <button
          type="button"
          aria-pressed={tool === 'flag'}
          onClick={() => setTool('flag')}
          className={`cursor-pointer rounded-xl border py-2.5 text-sm font-bold shadow-[var(--shadow-sm)] transition-all ${
            tool === 'flag' ? 'border-transparent bg-[#DC2626] text-white' : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--bg)]'
          }`}
        >
          Mode Bendera
        </button>
      </div>

      <div className="overflow-x-auto pb-2">
        <div ref={boardWrapRef} className="relative mx-auto w-fit rounded-2xl border border-[var(--border)] bg-[#CBD5E1] p-2 shadow-[var(--shadow-md)] dark:bg-[#1E293B]">
          <div
            className="grid gap-[2px]"
            style={{ gridTemplateColumns: `repeat(${diff.cols}, minmax(0, 1fr))` }}
          >
            {board.cells.map((cell) => {
              const bg = cell.exploded
                ? 'bg-[#DC2626]'
                : cell.wrongFlag
                  ? 'bg-[#FECACA]'
                  : cell.revealed
                    ? 'bg-[#FFFFFF]'
                    : 'bg-[#E2E8F0] hover:bg-[#DBEAFE]';
              return (
                <motion.button
                  key={`${diff.id}-${cell.row}-${cell.col}`}
                  type="button"
                  aria-label={`Sel ${cell.row + 1},${cell.col + 1}`}
                  onClick={() => onCellClick(cell)}
                  onContextMenu={(e) => onCellContext(e, cell)}
                  initial={false}
                  animate={cell.revealed && !reducedMotion ? { scale: [0.88, 1] } : { scale: 1 }}
                  transition={{ duration: 0.14, delay: cell.revealDelay / 1000 }}
                  className={`flex aspect-square items-center justify-center rounded-[5px] border border-slate-400/45 font-mono font-extrabold leading-none select-none transition-colors ${cellPx} ${bg}`}
                >
                  {cell.revealed ? (
                    cell.mine ? (
                      <MineSvg exploded={cell.exploded} />
                    ) : cell.adjacent > 0 ? (
                      <span style={{ color: NUM_COLORS[cell.adjacent] ?? '#0F172A' }}>{cell.adjacent}</span>
                    ) : null
                  ) : cell.wrongFlag ? (
                    <span className="text-[#DC2626]">X</span>
                  ) : cell.flagged ? (
                    <FlagSvg />
                  ) : null}
                </motion.button>
              );
            })}
          </div>
          <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
        </div>
      </div>

      {(board.phase === 'won' || board.phase === 'lost') && (
        <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 shadow-[var(--shadow-md)] ${
          board.phase === 'won' ? 'border-[#86EFAC] bg-[#DCFCE7] text-[#0F172A]' : 'border-[#FCA5A5] bg-[#FEE2E2] text-[#0F172A]'
        }`}>
          <div>
            <p className="font-display text-xl font-bold">
              {board.phase === 'won' ? 'Semua Ranjau Teridentifikasi!' : 'Ranjau Meledak!'}
            </p>
            <p className="font-mono text-sm tabular-nums">
              {board.phase === 'won' ? `Waktu selesai: ${formatSec(elapsedSec)}` : 'Klik Ulangi untuk mencoba lagi.'}
              {board.phase === 'won' && isNewBest ? ' — REKOR BARU!' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() => resetBoard(diff)}
            className="cursor-pointer rounded-xl bg-[var(--accent)] px-4 py-2 font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)]"
          >
            Main Lagi
          </button>
        </div>
      )}
    </div>
  );
}
