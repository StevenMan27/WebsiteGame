import { useCallback, useMemo, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { TRANSITION_FAST, resolveTransition } from '../../engine/motionPresets';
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
const FALLBACK_PUZZLE = NONOGRAM_PUZZLES[0] ?? { id: 1, title: 'Mini', size: 5 as const, color: '#2563EB', rows: ['#####', '#...#', '#.#.#', '#...#', '#####'] };

function validateSolved(raw: unknown): number[] | null {
  if (!Array.isArray(raw)) return null;
  return Array.from(new Set(raw.filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= NONOGRAM_PUZZLES.length)));
}

function markLabel(val: CellMark): string {
  return val === 1 ? 'terisi' : val === 2 ? 'silang' : 'kosong';
}

export default function NonogramMatrix() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [solvedIds, setSolvedIds] = useStorageState<number[]>('nono_solved', [], validateSolved);
  const [puzzleIdx, setPuzzleIdx] = useState<number>(0);
  const [mode, setMode] = useState<'fill' | 'cross'>('fill');
  const [board, setBoard] = useState<CellMark[][]>(() => createEmptyGrid(FALLBACK_PUZZLE.size));
  const [won, setWon] = useState<boolean>(false);
  const [announce, setAnnounce] = useState<string>('');
  const dragMarkRef = useRef<CellMark | null>(null);

  const puzzle = NONOGRAM_PUZZLES[puzzleIdx] ?? FALLBACK_PUZZLE;
  const solution = useMemo(() => parseBitmap(puzzle.rows), [puzzle]);
  const rowClues = useMemo(() => getRowClues(solution), [solution]);
  const colClues = useMemo(() => getColClues(solution), [solution]);
  const cellTransition = useMemo(
    () => resolveTransition(TRANSITION_FAST, reducedMotion),
    [reducedMotion],
  );

  const loadPuzzle = useCallback((idx: number) => {
    const pz = NONOGRAM_PUZZLES[idx] ?? FALLBACK_PUZZLE;
    setPuzzleIdx(idx);
    setBoard(createEmptyGrid(pz.size));
    setWon(false);
    setAnnounce(`Puzzle ${pz.id} dimulai. Papan ${pz.size} kali ${pz.size} kosong.`);
    dragMarkRef.current = null;
    sound.click();
  }, [sound]);

  const applyCell = useCallback((r: number, c: number, mark: CellMark) => {
    if (won) return;
    setBoard((prev) => {
      if (prev[r]?.[c] === mark) return prev;
      const next = prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? mark : v)) : row));
      const cellText = `Baris ${r + 1} kolom ${c + 1} ${markLabel(mark)}.`;
      if (isSolvedByClues(next, rowClues, colClues)) {
        setWon(true);
        setAnnounce(`Puzzle ${puzzle.title} terungkap! Semua petunjuk terpenuhi.`);
        const nextSolved = solvedIds.includes(puzzle.id) ? solvedIds : [...solvedIds, puzzle.id];
        setSolvedIds(nextSolved);
        updateBestScore(SLUG, nextSolved.length);
        sound.milestone();
      } else {
        const prevRow = prev[r] ?? [];
        const nextRow = next[r] ?? [];
        const rClue = rowClues[r] ?? [0];
        const rowDone = isRowSatisfied(nextRow, rClue) && !isRowSatisfied(prevRow, rClue);
        const cClue = colClues[c] ?? [0];
        const colDone = isColSatisfied(next, c, cClue) && !isColSatisfied(prev, c, cClue);
        const extra = rowDone ? ` Petunjuk baris ${r + 1} terpenuhi.` : colDone ? ` Petunjuk kolom ${c + 1} terpenuhi.` : '';
        setAnnounce(`${cellText}${extra}`);
        sound.tone({ frequency: mark === 1 ? 580 : mark === 2 ? 320 : 240, durationSec: 0.03, volume: 0.03, type: 'triangle' });
      }
      return next;
    });
  }, [colClues, puzzle.id, puzzle.title, rowClues, setSolvedIds, solvedIds, sound, won]);

  const toggleFromMode = useCallback((r: number, c: number): void => {
    const targetMark: CellMark = mode === 'cross' ? 2 : 1;
    const current = board[r]?.[c] ?? 0;
    applyCell(r, c, current === targetMark ? 0 : targetMark);
  }, [applyCell, board, mode]);

  const onCellDown = (r: number, c: number, e: PointerEvent): void => {
    if (won) return;
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
    e.preventDefault();
    const targetMark: CellMark = e.button === 2 || mode === 'cross' ? 2 : 1;
    const current = board[r]?.[c] ?? 0;
    const nextMark: CellMark = current === targetMark ? 0 : targetMark;
    dragMarkRef.current = nextMark;
    applyCell(r, c, nextMark);
  };

  const onCellClick = (r: number, c: number, e: MouseEvent): void => {
    if (e.detail !== 0) return;
    dragMarkRef.current = null;
    toggleFromMode(r, c);
  };

  const onCellEnter = (r: number, c: number): void => {
    if (dragMarkRef.current === null || won) return;
    applyCell(r, c, dragMarkRef.current);
  };

  const clearDrag = (): void => { dragMarkRef.current = null; };

  return (
    <div
      className="mx-auto max-w-3xl space-y-4 p-4"
      onPointerUp={clearDrag}
      onPointerLeave={clearDrag}
      onPointerCancel={clearDrag}
    >
      <p role="status" aria-live="polite" className="sr-only">{announce}</p>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)] shadow-[var(--shadow-sm)]">
        <span>#{puzzle.id}/25 ({puzzle.size}x{puzzle.size}) · {won ? puzzle.title : 'Misteri'}</span>
        <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1">
          <TrophyIcon className="h-3.5 w-3.5 text-[#D97706]" /> {solvedIds.length}/25
        </span>
        <button
          type="button"
          onClick={() => loadPuzzle(puzzleIdx)}
          className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors duration-200 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]"
        >
          <ResetIcon className="h-3.5 w-3.5" /> Ulangi
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-pressed={mode === 'fill'}
          onClick={() => setMode('fill')}
          className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-xl border py-2 text-sm font-semibold shadow-[var(--shadow-sm)] transition-colors duration-200 ease-[var(--ease-out-expo)] ${
            mode === 'fill'
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
          }`}
        >
          Mode Isi Kotak
        </button>
        <button
          type="button"
          aria-pressed={mode === 'cross'}
          onClick={() => setMode('cross')}
          className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-xl border py-2 text-sm font-semibold shadow-[var(--shadow-sm)] transition-colors duration-200 ease-[var(--ease-out-expo)] ${
            mode === 'cross'
              ? 'border-[#0F172A] bg-[#0F172A] text-white'
              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
          }`}
        >
          Mode Silang (X)
        </button>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="mx-auto w-fit rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-md)]">
          <div className="flex">
            <div className="w-16 shrink-0 sm:w-20" />
            <div className="flex">
              {colClues.map((clue, ci) => {
                const ok = isColSatisfied(board, ci, clue);
                return (
                  <div
                    key={ci}
                    className={`flex w-11 flex-col items-center justify-end pb-1.5 font-mono text-[11px] font-bold leading-tight ${
                      ok ? 'text-[var(--text-secondary)]/45 line-through' : 'text-[var(--text-primary)]'
                    }`}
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
                <div className={`flex w-16 shrink-0 justify-end gap-1 pr-2 font-mono text-[11px] font-bold sm:w-20 ${ok ? 'text-[var(--text-secondary)]/45 line-through' : 'text-[var(--text-primary)]'}`}>
                  {rClue.map((n, k) => <span key={k}>{n}</span>)}
                </div>
                <div className="flex">
                  {row.map((val, ci) => {
                    const isTopEdge = ri % 5 === 0;
                    const isLeftEdge = ci % 5 === 0;
                    const inset: string[] = [];
                    if (isTopEdge) inset.push('inset 0 2px 0 #334155');
                    if (isLeftEdge) inset.push('inset 2px 0 0 #334155');
                    const cellStyle = {
                      backgroundColor: val === 1 ? (won ? puzzle.color : '#0F172A') : undefined,
                      boxShadow: inset.length > 0 ? inset.join(', ') : undefined,
                    };
                    return (
                      <motion.button
                        key={ci}
                        type="button"
                        aria-pressed={val !== 0}
                        aria-label={`Baris ${ri + 1} kolom ${ci + 1} ${markLabel(val)}`}
                        onPointerDown={(e) => onCellDown(ri, ci, e)}
                        onPointerEnter={() => onCellEnter(ri, ci)}
                        onClick={(e) => onCellClick(ri, ci, e)}
                        onContextMenu={(e) => e.preventDefault()}
                        animate={val === 1 && !reducedMotion ? { scale: [0.86, 1] } : { scale: 1 }}
                        transition={cellTransition}
                        style={cellStyle}
                        className={`flex min-h-[44px] min-w-[44px] touch-manipulation select-none items-center justify-center border border-[#CBD5E1] font-mono text-sm font-bold transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-out-expo)] ${
                          won ? 'border-transparent' : ''
                        } ${val === 1 ? 'text-white' : 'bg-white text-[#B91C1C]'}`}
                      >
                        {val === 1 && <span aria-hidden="true" className="block h-2.5 w-2.5 rounded-[2px] bg-white" />}
                        {!won && val === 2 && <span aria-hidden="true">X</span>}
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
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#047857]/30 bg-[#DCFCE7] p-4 text-[#14532D] shadow-[var(--shadow-sm)]">
          <div>
            <p className="font-display text-xl font-bold">Terungkap: {puzzle.title}!</p>
            <p className="text-xs">Semua petunjuk baris dan kolom telah terpenuhi dengan akurat.</p>
          </div>
          <button
            type="button"
            onClick={() => loadPuzzle((puzzleIdx + 1) % NONOGRAM_PUZZLES.length)}
            className="min-h-[44px] min-w-[44px] touch-manipulation rounded-xl bg-[#047857] px-4 py-2 text-sm font-semibold text-white shadow-[var(--shadow-sm)] transition-colors duration-200 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#065F46]"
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
            aria-pressed={idx === puzzleIdx}
            onClick={() => loadPuzzle(idx)}
            className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-lg border px-2 font-mono text-xs font-bold transition-colors duration-200 ease-[var(--ease-out-expo)] ${
              idx === puzzleIdx
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                : solvedIds.includes(pz.id)
                  ? 'border-[#047857]/40 bg-[#047857] text-white'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {pz.id}
          </button>
        ))}
      </div>
    </div>
  );
}
