import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { useSound } from '../../engine/useSound';
import { readStorageJson, updateBestScore, writeStorageJson } from '../../engine/useStorage';
import type { Difficulty } from './generator';
import {
  DIFFICULTY_LABEL,
  MAX_HINTS,
  STATE_KEY,
  applyHint,
  boxOf,
  clearCell,
  colOf,
  computeConflicts,
  countRemainingDigits,
  createNewGame,
  formatTime,
  isValidSudokuState,
  placeDigit,
  rowOf,
  undoMove,
  type SudokuState,
} from './logic';

const SLUG = 'sudoku-smart-grid';
const BEST_KEY_PREFIX = 'sudoku_best_';
const DIFFS: Difficulty[] = ['easy', 'medium', 'hard'];

function readBestFor(diff: Difficulty): number | null {
  return readStorageJson<number | null>(`${BEST_KEY_PREFIX}${diff}`, null, (v) =>
    typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null,
  );
}

export default function SudokuSmartGrid() {
  const sound = useSound();
  const [state, setState] = useState<SudokuState>(() => {
    const saved = readStorageJson<SudokuState | null>(STATE_KEY, null, (v) =>
      isValidSudokuState(v) ? v : null,
    );
    return saved ?? createNewGame('easy');
  });
  const [selected, setSelected] = useState<number | null>(null);
  const [noteMode, setNoteMode] = useState<boolean>(false);
  const [shakeIdx, setShakeIdx] = useState<number | null>(null);
  const [flashCells, setFlashCells] = useState<Set<number>>(() => new Set());
  const [bestByDiff, setBestByDiff] = useState<Record<Difficulty, number | null>>(() => ({
    easy: readBestFor('easy'),
    medium: readBestFor('medium'),
    hard: readBestFor('hard'),
  }));
  const [isNewBest, setIsNewBest] = useState<boolean>(false);
  const flashTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const conflicts = useMemo(() => computeConflicts(state.values), [state.values]);
  const remaining = useMemo(() => countRemainingDigits(state.values), [state.values]);
  const selectedVal = selected !== null ? (state.values[selected] ?? 0) : 0;

  useEffect(() => {
    writeStorageJson(STATE_KEY, {
      ...state,
      history: [],
    });
  }, [state]);

  useEffect(() => {
    if (state.won) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setState((prev) => (prev.won ? prev : { ...prev, elapsedSec: prev.elapsedSec + 1 }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.won]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const triggerFlash = useCallback((cells: number[]) => {
    if (cells.length === 0) return;
    setFlashCells(new Set(cells));
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setFlashCells(new Set()), 650);
  }, []);

  const triggerShake = useCallback((idx: number) => {
    setShakeIdx(idx);
    if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => setShakeIdx(null), 320);
  }, []);

  const handleWin = useCallback(
    (finalState: SudokuState) => {
      sound.milestone();
      const prevBest = readBestFor(finalState.difficulty);
      const timeSec = Math.max(1, finalState.elapsedSec);
      if (prevBest === null || timeSec < prevBest) {
        writeStorageJson(`${BEST_KEY_PREFIX}${finalState.difficulty}`, timeSec);
        setBestByDiff((b) => ({ ...b, [finalState.difficulty]: timeSec }));
        setIsNewBest(true);
      } else {
        setIsNewBest(false);
      }
      updateBestScore(SLUG, timeSec, {
        mode: 'lower',
        label: `${formatTime(timeSec)} (${DIFFICULTY_LABEL[finalState.difficulty]})`,
      });
    },
    [sound],
  );

  const handleDigit = useCallback(
    (digit: number) => {
      if (selected === null || state.won) return;
      const res = placeDigit(state, selected, digit, noteMode);
      if (!res.changed) return;
      setState(res.state);
      if (res.isConflict) {
        sound.error();
        triggerShake(selected);
      } else if (res.justWon) {
        triggerFlash(Array.from({ length: 81 }, (_, i) => i));
        handleWin(res.state);
      } else if (res.completedCells.length > 0) {
        sound.combo(2, 440);
        triggerFlash(res.completedCells);
      } else {
        sound.click();
      }
    },
    [handleWin, noteMode, selected, sound, state, triggerFlash, triggerShake],
  );

  const handleErase = useCallback(() => {
    if (selected === null || state.won) return;
    const next = clearCell(state, selected);
    if (next !== state) {
      sound.click();
      setState(next);
    }
  }, [selected, sound, state]);

  const handleUndo = useCallback(() => {
    const next = undoMove(state);
    if (next !== state) {
      sound.click();
      setState(next);
    }
  }, [sound, state]);

  const handleHint = useCallback(() => {
    if (state.won || state.hintsLeft <= 0) return;
    const res = applyHint(state, selected);
    if (!res.changed) return;
    setSelected(res.hintIdx);
    setState(res.state);
    if (res.justWon) {
      triggerFlash(Array.from({ length: 81 }, (_, i) => i));
      handleWin(res.state);
    } else if (res.completedCells.length > 0) {
      sound.combo(3, 440);
      triggerFlash(res.completedCells);
    } else {
      sound.success();
      triggerFlash([res.hintIdx]);
    }
  }, [handleWin, selected, sound, state, triggerFlash]);

  const startNew = useCallback(
    (diff: Difficulty) => {
      sound.click();
      setState(createNewGame(diff));
      setSelected(null);
      setIsNewBest(false);
      setFlashCells(new Set());
    },
    [sound],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        handleDigit(Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        handleErase();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setNoteMode((m) => !m);
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        handleHint();
      } else if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleUndo();
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        setSelected((cur) => {
          const base = cur ?? 40;
          let r = rowOf(base);
          let c = colOf(base);
          if (e.key === 'ArrowUp') r = (r + 8) % 9;
          if (e.key === 'ArrowDown') r = (r + 1) % 9;
          if (e.key === 'ArrowLeft') c = (c + 8) % 9;
          if (e.key === 'ArrowRight') c = (c + 1) % 9;
          return r * 9 + c;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleDigit, handleErase, handleHint, handleUndo]);

  const currentBest = bestByDiff[state.difficulty];

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5 shadow-[var(--shadow-sm)]">
        <div className="flex items-center gap-1.5">
          {DIFFS.map((d) => {
            const active = state.difficulty === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => startNew(d)}
                className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition-all active:scale-95 ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-sm)]'
                    : 'bg-transparent text-[var(--ink)] hover:bg-[var(--bg)]'
                }`}
              >
                {DIFFICULTY_LABEL[d]}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-3 font-mono text-xs font-bold tabular-nums">
          <span title="Waktu">{formatTime(state.elapsedSec)}</span>
          <span className="text-[var(--muted)]" title="Salah">
            Salah: {state.mistakes}
          </span>
          {currentBest !== null && (
            <span className="inline-flex items-center gap-1 text-[var(--accent)]">
              <TrophyIcon className="h-3.5 w-3.5" />
              {formatTime(currentBest)}
            </span>
          )}
        </div>
      </div>

      {/* Sudoku 9x9 Grid */}
      <div
        className="relative grid aspect-square w-full grid-cols-9 overflow-hidden rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-md)] select-none"
        role="grid"
        aria-label="Papan Sudoku 9x9"
      >
        {state.values.map((val, idx) => {
          const r = rowOf(idx);
          const c = colOf(idx);
          const b = boxOf(idx);
          const isGiven = (state.puzzle[idx] ?? 0) !== 0;
          const isSelected = selected === idx;
          const sameUnit =
            selected !== null &&
            (rowOf(selected) === r || colOf(selected) === c || boxOf(selected) === b);
          const sameVal = selectedVal !== 0 && val === selectedVal && !isSelected;
          const isConflict = conflicts.has(idx);
          const isFlash = flashCells.has(idx);
          const noteMask = state.notes[idx] ?? 0;

          const borderR = c === 2 || c === 5 ? 'border-r-[2.5px] border-r-[var(--border)]' : c === 8 ? '' : 'border-r border-r-slate-300 dark:border-r-slate-600';
          const borderB = r === 2 || r === 5 ? 'border-b-[2.5px] border-b-[var(--border)]' : r === 8 ? '' : 'border-b border-b-slate-300 dark:border-b-slate-600';

          let bg = 'bg-[var(--surface)]';
          if (isFlash) bg = 'bg-emerald-200 dark:bg-emerald-800/70';
          else if (isSelected) bg = 'bg-blue-200 dark:bg-blue-700/70';
          else if (isConflict) bg = 'bg-red-100 dark:bg-red-900/60';
          else if (sameVal) bg = 'bg-blue-100 dark:bg-blue-900/50';
          else if (sameUnit) bg = 'bg-slate-100 dark:bg-slate-800/70';

          const textColor = isConflict
            ? 'text-red-600 dark:text-red-300'
            : isGiven
              ? 'text-[var(--ink)]'
              : 'text-[var(--accent)]';

          return (
            <motion.button
              key={idx}
              type="button"
              role="gridcell"
              aria-selected={isSelected}
              aria-label={`Baris ${r + 1} kolom ${c + 1}${val ? ` nilai ${val}` : ' kosong'}`}
              animate={shakeIdx === idx ? { x: [0, -4, 4, -3, 3, 0] } : { x: 0 }}
              transition={{ duration: 0.28 }}
              onClick={() => setSelected(idx)}
              className={`relative flex items-center justify-center font-mono transition-colors focus:outline-none ${borderR} ${borderB} ${bg} ${textColor}`}
            >
              {val !== 0 ? (
                <span className={`text-base sm:text-xl ${isGiven ? 'font-extrabold' : 'font-semibold'}`}>
                  {val}
                </span>
              ) : noteMask !== 0 ? (
                <span className="grid h-full w-full grid-cols-3 grid-rows-3 p-0.5 text-[8px] leading-none text-[var(--muted)] sm:text-[10px]">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                    <span key={d} className="flex items-center justify-center font-semibold">
                      {(noteMask & (1 << d)) !== 0 ? d : ''}
                    </span>
                  ))}
                </span>
              ) : null}
            </motion.button>
          );
        })}

        {state.won && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--surface)]/92 p-6 text-center">
            <TrophyIcon className="h-10 w-10 text-amber-500" />
            <h3 className="font-display text-2xl font-extrabold text-[var(--ink)]">
              {isNewBest ? 'Rekor Waktu Baru!' : 'Puzzle Selesai!'}
            </h3>
            <p className="font-mono text-sm font-bold text-[var(--muted)] tabular-nums">
              {DIFFICULTY_LABEL[state.difficulty]} · {formatTime(state.elapsedSec)} · {state.mistakes} salah
            </p>
            <button
              type="button"
              onClick={() => startNew(state.difficulty)}
              className="mt-1 cursor-pointer rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-all hover:bg-[var(--accent-hover)] active:scale-95"
            >
              Main Lagi
            </button>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={handleUndo}
          disabled={state.history.length === 0 || state.won}
          className="cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 text-xs font-bold shadow-[var(--shadow-sm)] transition-all hover:bg-[var(--bg)] active:scale-95 disabled:opacity-40"
        >
          Undo
        </button>
        <button
          type="button"
          onClick={handleErase}
          disabled={selected === null || state.won}
          className="cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 text-xs font-bold shadow-[var(--shadow-sm)] transition-all hover:bg-[var(--bg)] active:scale-95 disabled:opacity-40"
        >
          Hapus
        </button>
        <button
          type="button"
          onClick={() => setNoteMode((m) => !m)}
          className={`cursor-pointer rounded-xl border py-2.5 text-xs font-bold shadow-[var(--shadow-sm)] transition-all active:scale-95 ${
            noteMode ? 'border-[#F59E0B] bg-[#FEF3C7] text-[#78350F]' : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--bg)]'
          }`}
        >
          Catatan: {noteMode ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={handleHint}
          disabled={state.hintsLeft <= 0 || state.won}
          className="cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 text-xs font-bold shadow-[var(--shadow-sm)] transition-all hover:bg-[var(--bg)] active:scale-95 disabled:opacity-40"
        >
          Hint ({state.hintsLeft}/{MAX_HINTS})
        </button>
      </div>

      {/* Numpad 1-9 */}
      <div className="grid grid-cols-9 gap-1.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
          const left = remaining[d] ?? 0;
          return (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              disabled={state.won || (left === 0 && !noteMode)}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-[var(--border)] py-2 font-mono shadow-[var(--shadow-sm)] transition-all active:scale-95 ${
                left === 0 ? 'bg-slate-200/70 opacity-45 dark:bg-slate-800' : 'bg-[var(--surface)] hover:-translate-y-0.5 hover:bg-blue-50 hover:shadow-[var(--shadow-md)] dark:hover:bg-slate-800'
              }`}
            >
              <span className="text-base font-extrabold">{d}</span>
              <span className="text-[10px] font-bold text-[var(--muted)]">{left}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs text-[var(--muted)]">
        <span>Keyboard: 1–9, Panah, Backspace, N (Catatan), H (Hint)</span>
        <button
          type="button"
          onClick={() => startNew(state.difficulty)}
          className="inline-flex items-center gap-1 font-bold text-[var(--ink)] hover:text-[var(--accent)]"
        >
          <ResetIcon className="h-3.5 w-3.5" />
          Acak Baru
        </button>
      </div>
    </div>
  );
}
