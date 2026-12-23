import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { useSound } from '../../engine/useSound';
import { readStorageJson, updateBestScore, writeStorageJson } from '../../engine/useStorage';
import type { Difficulty } from './generator';
import {
  DIFFICULTY_LABEL,
  STATE_KEY,
  applyHint,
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
import { SudokuBoard } from './SudokuBoard';
import { SudokuControls, SudokuNumpad, SudokuToolbar } from './SudokuPanels';

const SLUG = 'sudoku-smart-grid';
const BEST_KEY_PREFIX = 'sudoku_best_';
const ALL_CELLS: number[] = Array.from({ length: 81 }, (_, i) => i);

function readBestFor(diff: Difficulty): number | null {
  return readStorageJson<number | null>(`${BEST_KEY_PREFIX}${diff}`, null, (v) =>
    typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null,
  );
}

function isTypingTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
}

export default function SudokuSmartGrid() {
  const sound = useSound();
  const { reducedMotion } = useAppContext();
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
  const [status, setStatus] = useState<string>('');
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
      setStatus(`Puzzle selesai dalam ${formatTime(timeSec)}, ${finalState.mistakes} kesalahan.`);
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
        setStatus(`Angka ${digit} bentrok dengan angka lain di baris, kolom, atau kotak.`);
      } else if (res.justWon) {
        triggerFlash(ALL_CELLS);
        handleWin(res.state);
      } else if (res.completedCells.length > 0) {
        sound.combo(2, 440);
        triggerFlash(res.completedCells);
        setStatus(`Satu baris, kolom, atau kotak lengkap dengan angka ${digit}.`);
      } else {
        sound.click();
        setStatus(noteMode ? `Catatan ${digit} diperbarui.` : `Angka ${digit} ditempatkan.`);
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
      setStatus('Sel dibersihkan.');
    }
  }, [selected, sound, state]);

  const handleUndo = useCallback(() => {
    const next = undoMove(state);
    if (next !== state) {
      sound.click();
      setState(next);
      setStatus('Langkah terakhir dibatalkan.');
    }
  }, [sound, state]);

  const handleHint = useCallback(() => {
    if (state.won || state.hintsLeft <= 0) return;
    const res = applyHint(state, selected);
    if (!res.changed) return;
    setSelected(res.hintIdx);
    setState(res.state);
    if (res.justWon) {
      triggerFlash(ALL_CELLS);
      handleWin(res.state);
    } else if (res.completedCells.length > 0) {
      sound.combo(3, 440);
      triggerFlash(res.completedCells);
      setStatus('Hint mengisi sel dan melengkapi satu unit.');
    } else {
      sound.success();
      triggerFlash([res.hintIdx]);
      setStatus('Hint mengisi satu sel yang benar.');
    }
  }, [handleWin, selected, sound, state, triggerFlash]);

  const startNew = useCallback(
    (diff: Difficulty) => {
      sound.click();
      setState(createNewGame(diff));
      setSelected(null);
      setIsNewBest(false);
      setFlashCells(new Set());
      setStatus(`Puzzle ${DIFFICULTY_LABEL[diff]} baru dimulai.`);
    },
    [sound],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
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
      <SudokuToolbar
        difficulty={state.difficulty}
        elapsedSec={state.elapsedSec}
        mistakes={state.mistakes}
        currentBest={currentBest}
        onStartNew={startNew}
      />

      <SudokuBoard
        state={state}
        selected={selected}
        conflicts={conflicts}
        flashCells={flashCells}
        shakeIdx={shakeIdx}
        selectedVal={selectedVal}
        reducedMotion={reducedMotion}
        isNewBest={isNewBest}
        onSelect={setSelected}
        onNewGame={() => startNew(state.difficulty)}
      />

      <SudokuControls
        canUndo={state.history.length > 0 && !state.won}
        canErase={selected !== null && !state.won}
        canHint={state.hintsLeft > 0 && !state.won}
        noteMode={noteMode}
        hintsLeft={state.hintsLeft}
        onUndo={handleUndo}
        onErase={handleErase}
        onToggleNoteMode={() => setNoteMode((m) => !m)}
        onHint={handleHint}
        onNewGame={() => startNew(state.difficulty)}
      />

      <SudokuNumpad remaining={remaining} noteMode={noteMode} won={state.won} onDigit={handleDigit} />

      <p role="status" aria-live="polite" className="min-h-[18px] text-xs font-semibold text-[var(--muted)]">
        {status}
      </p>
    </div>
  );
}
