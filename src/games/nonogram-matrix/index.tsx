import { useCallback, useMemo, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import {
  createEmptyGrid,
  getColClues,
  getRowClues,
  isColSatisfied,
  isRowSatisfied,
  isSolvedByClues,
  parseBitmap,
} from './logic';
import type { CellMark } from './logic';
import { NONOGRAM_PUZZLES } from './puzzles';

const SLUG = 'nonogram-matrix';

function validateSolved(raw: unknown): number[] | null {
  if (!Array.isArray(raw)) return null;
  return Array.from(new Set(raw.filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= NONOGRAM_PUZZLES.length)));
}

export default function NonogramMatrix() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [solvedIds, setSolvedIds] = useStorageState<number[]>('nono_solved', [], validateSolved);
  const [puzzleIdx, setPuzzleIdx] = useState<number>(0);
  const [mode, setMode] = useState<'fill' | 'cross'>('fill');
  const [board, setBoard] = useState<CellMark[][]>(() => createEmptyGrid(NONOGRAM_PUZZLES[0]!.size));
  const [won, setWon] = useState<boolean>(false);
  const dragMarkRef = useRef<CellMark | null>(null);

  const puzzle = NONOGRAM_PUZZLES[puzzleIdx] ?? NONOGRAM_PUZZLES[0]!;
  const solution = useMemo(() => parseBitmap(puzzle.rows), [puzzle]);
  const rowClues = useMemo(() => getRowClues(solution), [solution]);
  const colClues = useMemo(() => getColClues(solution), [solution]);

  const loadPuzzle = useCallback((idx: number) => {
    const pz = NONOGRAM_PUZZLES[idx] ?? NONOGRAM_PUZZLES[0]!;
    setPuzzleIdx(idx);
    setBoard(createEmptyGrid(pz.size));
    setWon(false);
    dragMarkRef.current = null;
    sound.click();
  }, [sound]);

  const applyCell = useCallback((r: number, c: number, mark: CellMark) => {
    if (won) return;
    setBoard((prev) => {
      if (prev[r]?.[c] === mark) return prev;
      const next = prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? mark : v)) : row));
      if (isSolvedByClues(next, rowClues, colClues)) {
        setWon(true);
        const nextSolved = solvedIds.includes(puzzle.id) ? solvedIds : [...solvedIds, puzzle.id];
        setSolvedIds(nextSolved);
        updateBestScore(SLUG, nextSolved.length);
        sound.milestone();
      } else {
        sound.tone({ frequency: mark === 1 ? 580 : mark === 2 ? 320 : 240, durationSec: 0.03, volume: 0.03, type: 'triangle' });
      }
      return next;
    });
  }, [colClues, puzzle.id, rowClues, setSolvedIds, solvedIds, sound, won]);

  const onCellDown = (r: number, c: number, e: MouseEvent): void => {
    e.preventDefault();
    if (won) return;
    const targetMark: CellMark = e.button === 2 || mode === 'cross' ? 2 : 1;
    const current = board[r]?.[c] ?? 0;
    const nextMark: CellMark = current === targetMark ? 0 : targetMark;
    dragMarkRef.current = nextMark;
    applyCell(r, c, nextMark);
  };

  const onCellEnter = (r: number, c: number): void => {
    if (dragMarkRef.current === null || won) return;
    applyCell(r, c, dragMarkRef.current);
  };

  const cellSize = puzzle.size === 10 ? 'w-7 h-7 sm:w-9 sm:h-9' : 'w-11 h-11 sm:w-12 sm:h-12';

  return (
    <div
      className="mx-auto max-w-3xl space-y-4 p-4"
      onMouseUp={() => { dragMarkRef.current = null; }}
      onMouseLeave={() => { dragMarkRef.current = null; }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold tabular-nums text-[var(--ink)]">
        <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">
          #{puzzle.id}/25 ({puzzle.size}x{puzzle.size}) — {won ? puzzle.title : 'Misteri'}
        </span>
        <span className="flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">
          <TrophyIcon className="h-3.5 w-3.5 text-[#EAB308]" /> {solvedIds.length}/25
        </span>
        <button type="button" onClick={() => loadPuzzle(puzzleIdx)} className="flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">
          <ResetIcon className="h-3.5 w-3.5" /> Ulangi
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-pressed={mode === 'fill'}
          onClick={() => setMode('fill')}
          className={`border-2 border-[var(--border)] py-2 text-sm font-bold shadow-[3px_3px_0px_var(--shadow)] ${
            mode === 'fill' ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--surface)] text-[var(--ink)]'
          }`}
        >
          Mode Isi Kotak
        </button>
        <button
          type="button"
          aria-pressed={mode === 'cross'}
          onClick={() => setMode('cross')}
          className={`border-2 border-[var(--border)] py-2 text-sm font-bold shadow-[3px_3px_0px_var(--shadow)] ${
            mode === 'cross' ? 'bg-[#0F172A] text-white' : 'bg-[var(--surface)] text-[var(--ink)]'
          }`}
        >
          Mode Silang (X)
        </button>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="mx-auto w-fit border-2 border-[var(--border)] bg-[var(--surface)] p-3 shadow-[4px_4px_0px_var(--shadow)]">
          <div className="flex">
            <div className="w-16 shrink-0 sm:w-20" />
            <div className="flex">
              {colClues.map((clue, ci) => {
                const ok = isColSatisfied(board, ci, clue);
                return (
                  <div
                    key={ci}
                    className={`flex flex-col items-center justify-end pb-1 font-mono text-[11px] font-bold leading-tight ${
                      puzzle.size === 10 ? 'w-7 sm:w-9' : 'w-11 sm:w-12'
                    } ${ok ? 'text-[var(--muted)]/40 line-through' : 'text-[var(--ink)]'}`}
                  >
                    {clue.map((n, k) => <span key={k}>{n}</span>)}
                  </div>
                );
              })}
            </div>
          </div>

          {board.map((row, ri) => {
            const rClue = rowClues[ri] ?? [0];
            const ok = isRowSatisfied(row, rClue);
            return (
              <div key={ri} className="flex items-center">
                <div className={`flex w-16 shrink-0 justify-end gap-1 pr-2 font-mono text-[11px] font-bold sm:w-20 ${ok ? 'text-[var(--muted)]/40 line-through' : 'text-[var(--ink)]'}`}>
                  {rClue.map((n, k) => <span key={k}>{n}</span>)}
                </div>
                <div className="flex">
                  {row.map((val, ci) => {
                    const thickTop = ri % 5 === 0 ? 'border-t-2 border-t-[#0F172A]' : '';
                    const thickLeft = ci % 5 === 0 ? 'border-l-2 border-l-[#0F172A]' : '';
                    const fillStyle = val === 1 ? { backgroundColor: won ? puzzle.color : '#0F172A' } : undefined;
                    return (
                      <motion.button
                        key={ci}
                        type="button"
                        aria-label={`Baris ${ri + 1} kolom ${ci + 1}`}
                        onMouseDown={(e) => onCellDown(ri, ci, e)}
                        onMouseEnter={() => onCellEnter(ri, ci)}
                        onContextMenu={(e) => e.preventDefault()}
                        animate={val === 1 && !reducedMotion ? { scale: [0.85, 1] } : { scale: 1 }}
                        transition={{ duration: 0.12 }}
                        style={fillStyle}
                        className={`flex items-center justify-center border border-[#94A3B8] select-none font-mono text-sm font-extrabold ${
                          won ? 'border-transparent' : ''
                        } ${cellSize} ${thickTop} ${thickLeft} ${val === 1 ? 'text-white' : 'bg-white text-[#DC2626]'}`}
                      >
                        {!won && val === 2 ? 'X' : null}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {won && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-[var(--border)] bg-[#DCFCE7] p-4 text-[#14532D] shadow-[4px_4px_0px_var(--shadow)]">
          <div>
            <p className="font-display text-xl font-extrabold">Terungkap: {puzzle.title}!</p>
            <p className="text-xs">Semua petunjuk baris dan kolom telah terpenuhi dengan akurat.</p>
          </div>
          <button
            type="button"
            onClick={() => loadPuzzle((puzzleIdx + 1) % NONOGRAM_PUZZLES.length)}
            className="border-2 border-[#14532D] bg-[#16A34A] px-4 py-2 font-bold text-white"
          >
            {puzzleIdx + 1 < NONOGRAM_PUZZLES.length ? 'Puzzle Berikutnya' : 'Kembali ke #1'}
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {NONOGRAM_PUZZLES.map((pz, idx) => (
          <button
            key={pz.id}
            type="button"
            onClick={() => loadPuzzle(idx)}
            className={`border-2 border-[var(--border)] px-2.5 py-1 font-mono text-xs font-bold ${
              idx === puzzleIdx ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : solvedIds.includes(pz.id) ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[var(--surface)] text-[var(--ink)]'
            }`}
          >
            {pz.id}
          </button>
        ))}
      </div>
    </div>
  );
}
