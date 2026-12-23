import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Transition } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { EASE_OUT_EXPO, resolveTransition } from '../../engine/motionPresets';
import { usePointer } from '../../engine/usePointer';
import type { SwipeDirection } from '../../engine/usePointer';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore, useStorageState } from '../../engine/useStorage';
import { Board } from './Board';
import { move, newGame, restore, serialize, undo, validateSaved } from './logic';
import type { BoardState, SavedBoard, Size } from './logic';

const SLUG = 'sliding-2048-plus';
const KEYS: Record<string, SwipeDirection> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
};

const GAIN_TRANSITION: Transition = { duration: 0.7, ease: EASE_OUT_EXPO };

const btn =
  'inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border border-[var(--border)] px-4 py-2 font-bold shadow-[var(--shadow-sm)] transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-out-expo)] active:translate-x-[1px] active:translate-y-[1px] disabled:opacity-40 motion-reduce:transition-none';

export default function Sliding2048Plus() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [saved4, setSaved4] = useStorageState<SavedBoard | null>('s2048_4', null, validateSaved);
  const [saved5, setSaved5] = useStorageState<SavedBoard | null>('s2048_5', null, validateSaved);
  const [size, setSize] = useState<Size>(4);
  const [board, setBoard] = useState<BoardState>(() => {
    return saved4 ? restore(saved4) : newGame(4);
  });
  const [bestTick, setBestTick] = useState<number>(0);
  const [gain, setGain] = useState<{ id: number; v: number } | null>(null);
  const [announce, setAnnounce] = useState<string>('');
  const boardRef = useRef<BoardState>(board);
  const gainId = useRef<number>(0);

  useEffect(() => {
    boardRef.current = board;
    const setter = board.size === 4 ? setSaved4 : setSaved5;
    setter(board.over ? null : serialize(board));
  }, [board, setSaved4, setSaved5]);

  const apply = useCallback(
    (dir: SwipeDirection) => {
      const cur = boardRef.current;
      if (cur.over || (cur.won && !cur.keepPlaying)) return;
      const res = move(cur, dir);
      if (!res.moved) return;
      boardRef.current = res.state;
      setBoard(res.state);
      if (res.reachedWin) {
        setAnnounce(`Kamu mencapai 2048! Skor ${res.state.score}.`);
      } else if (res.state.over) {
        setAnnounce(`Game over. Skor ${res.state.score}.`);
      } else if (res.gained > 0) {
        setAnnounce(`Skor ${res.state.score}. Tambah ${res.gained}.`);
      }
      if (res.gained > 0) {
        gainId.current += 1;
        setGain({ id: gainId.current, v: res.gained });
        sound.combo(Math.min(res.mergedCount, 6));
        if (updateBestScore(`${SLUG}-${res.state.size}`, res.state.score)) setBestTick((n) => n + 1);
        updateBestScore(SLUG, res.state.score);
      } else {
        sound.tone({ frequency: 260, durationSec: 0.03, volume: 0.03, type: 'triangle' });
      }
      if (res.reachedWin) sound.milestone();
      else if (res.state.over) sound.error();
    },
    [sound]
  );

  const doUndo = useCallback((): void => {
    const cur = boardRef.current;
    const next = undo(cur);
    if (next === cur) return;
    boardRef.current = next;
    setBoard(next);
    setAnnounce(`Undo. Skor ${next.score}.`);
    sound.click();
  }, [sound]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'u' || e.key === 'U') {
        doUndo();
        return;
      }
      const dir = KEYS[e.key];
      if (!dir) return;
      e.preventDefault();
      apply(dir);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [apply, doUndo]);

  // usePointer ignores events originating from buttons, so overlay buttons keep working.
  const { bind } = usePointer({ swipeThreshold: 24, onSwipe: (dir) => apply(dir) });

  const changeSize = (next: Size): void => {
    if (next === size) return;
    const s = next === 4 ? saved4 : saved5;
    const nextBoard = s ? restore(s) : newGame(next);
    boardRef.current = nextBoard;
    setSize(next);
    setBoard(nextBoard);
    setGain(null);
    setAnnounce(`Papan ${next}x${next} dipilih.`);
    sound.click();
  };

  const reset = (): void => {
    const nextBoard = newGame(size);
    boardRef.current = nextBoard;
    setBoard(nextBoard);
    setGain(null);
    setAnnounce('Game baru dimulai. Skor 0.');
    sound.click();
  };

  const keepGoing = (): void => {
    const nextBoard: BoardState = { ...boardRef.current, keepPlaying: true };
    boardRef.current = nextBoard;
    setBoard(nextBoard);
    setAnnounce('Mode endless dilanjutkan.');
    sound.click();
  };

  const best = bestTick >= 0 ? (readBestScore(`${SLUG}-${size}`)?.value ?? 0) : 0;

  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        {([4, 5] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={size === s}
            onClick={() => changeSize(s)}
            className={`${btn} font-mono ${size === s ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--surface)] text-[var(--ink)]'}`}
          >
            {s}x{s}
          </button>
        ))}
        <button type="button" onClick={doUndo} disabled={board.undoLeft === 0 || board.history.length === 0} className={`${btn} bg-[var(--surface)] text-[var(--ink)]`}>
          Undo ({board.undoLeft})
        </button>
        <button type="button" onClick={reset} className={`${btn} gap-2 bg-[var(--surface)] text-[var(--ink)]`}>
          <ResetIcon className="h-4 w-4" /> Baru
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
        <div className="relative border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--ink)]">
          <div className="text-xs uppercase text-[var(--muted)]">Skor</div>
          <div className="text-2xl font-bold">{board.score}</div>
          <AnimatePresence>
            {gain && (
              <motion.span
                key={gain.id}
                initial={{ opacity: 1, y: 0 }}
                animate={{ opacity: 0, y: -24 }}
                exit={{ opacity: 0 }}
                transition={resolveTransition(GAIN_TRANSITION, reducedMotion)}
                className="pointer-events-none absolute right-2 top-2 font-bold text-[var(--accent)]"
              >
                +{gain.v}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <div className="border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--ink)]">
          <div className="flex items-center gap-1 text-xs uppercase text-[var(--muted)]"><TrophyIcon className="h-3 w-3" /> Terbaik {size}x{size}</div>
          <div className="text-2xl font-bold">{Math.max(best, board.score)}</div>
        </div>
      </div>

      <div className="relative touch-none select-none" {...bind}>
        <Board size={board.size} tiles={board.tiles} reducedMotion={reducedMotion} />
        {board.over && (
          <div
            role="alertdialog"
            aria-modal="false"
            aria-labelledby="s2048-over-title"
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 border border-[var(--border)] bg-[#0F172A]/85 text-white"
          >
            <p id="s2048-over-title" className="font-display text-3xl font-bold">Game Over</p>
            <p className="font-mono tabular-nums">Skor {board.score}</p>
            <div className="flex gap-2">
              {board.undoLeft > 0 && board.history.length > 0 && (
                <button type="button" onClick={doUndo} className={`${btn} bg-[var(--surface)] text-[var(--ink)]`}>Undo</button>
              )}
              <button type="button" onClick={reset} className={`${btn} bg-[var(--accent)] text-[var(--accent-ink)]`}>Main Lagi</button>
            </div>
          </div>
        )}
        {board.won && !board.keepPlaying && !board.over && (
          <div
            role="dialog"
            aria-modal="false"
            aria-labelledby="s2048-win-title"
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 border border-[var(--border)] bg-[#FBBF24]/90 text-[#0F172A]"
          >
            <p id="s2048-win-title" className="font-display text-3xl font-bold">2048!</p>
            <p className="px-4 text-center text-sm">Kamu menang. Lanjut ke 4096 dan seterusnya?</p>
            <div className="flex gap-2">
              <button type="button" onClick={keepGoing} className={`${btn} bg-[var(--accent)] text-[var(--accent-ink)]`}>Lanjut Endless</button>
              <button type="button" onClick={reset} className={`${btn} bg-[var(--surface)] text-[var(--ink)]`}>Game Baru</button>
            </div>
          </div>
        )}
      </div>
      <p className="text-center text-xs text-[var(--muted)]">Panah / WASD / swipe. Tekan U untuk undo.</p>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{announce}</div>
    </div>
  );
}
