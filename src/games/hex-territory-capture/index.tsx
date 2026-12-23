import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { HexBoardSvg } from './HexBoardSvg';
import { pickAiMove } from './ai';
import {
  HEX_KEY,
  applyHexMove,
  countPieces,
  createInitialBoard,
  fillRemainingForWinner,
  getAllLegalMoves,
  getLegalMovesForCell,
} from './hexMath';
import type { Axial, HexBoard } from './hexMath';

const SLUG = 'hex-territory-capture';
type GameMode = 'ai-normal' | 'ai-tactical' | '2p';

const BTN_BASE =
  'inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--border)] px-3 text-xs font-bold touch-manipulation transition-colors duration-150 ease-[var(--ease-out-expo)]';
const HOVER_SURFACE = '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]';

export default function HexTerritoryCapture() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [mode, setMode] = useState<GameMode>('ai-normal');
  const [board, setBoard] = useState<HexBoard>(() => createInitialBoard());
  const [turn, setTurn] = useState<1 | 2>(1);
  const [selected, setSelected] = useState<Axial | null>(null);
  const [lastConverted, setLastConverted] = useState<Set<string>>(new Set());
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [bestDiff, setBestDiff] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);
  const aiTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (aiTimerRef.current !== null) window.clearTimeout(aiTimerRef.current);
    };
  }, []);

  const counts = useMemo(() => countPieces(board), [board]);
  const moves = useMemo(
    () => (selected && !gameOver ? getLegalMovesForCell(board, selected, turn) : []),
    [board, gameOver, selected, turn],
  );

  const resetGame = useCallback((nextMode: GameMode) => {
    if (aiTimerRef.current !== null) window.clearTimeout(aiTimerRef.current);
    setMode(nextMode);
    setBoard(createInitialBoard());
    setTurn(1);
    setSelected(null);
    setLastConverted(new Set());
    setGameOver(false);
    sound.click();
  }, [sound]);

  const finishIfNeeded = useCallback((nextBoard: HexBoard, nextTurn: 1 | 2): boolean => {
    const opp: 1 | 2 = nextTurn === 1 ? 2 : 1;
    const c = countPieces(nextBoard);
    if (c.empty === 0 || c.p1 === 0 || c.p2 === 0) {
      setBoard(nextBoard);
      setGameOver(true);
      const diff = c.p1 - c.p2;
      if (diff > 0) {
        updateBestScore(SLUG, diff);
        setBestDiff(Math.max(bestDiff, diff));
        sound.milestone();
      } else {
        sound.error();
      }
      return true;
    }
    const nextMoves = getAllLegalMoves(nextBoard, nextTurn);
    if (nextMoves.length === 0) {
      const filled = fillRemainingForWinner(nextBoard, opp);
      const fc = countPieces(filled);
      setBoard(filled);
      setGameOver(true);
      const diff = fc.p1 - fc.p2;
      if (diff > 0) {
        updateBestScore(SLUG, diff);
        setBestDiff(Math.max(bestDiff, diff));
        sound.milestone();
      } else {
        sound.error();
      }
      return true;
    }
    return false;
  }, [bestDiff, sound]);

  const onCellClick = useCallback((cell: Axial) => {
    if (gameOver) return;
    if (mode !== '2p' && turn === 2) return;
    const k = HEX_KEY(cell.q, cell.r);
    if (board[k] === turn) {
      setSelected(cell);
      sound.tone({ frequency: 520, durationSec: 0.025, volume: 0.025, type: 'triangle' });
      return;
    }
    if (!selected) return;
    const chosen = moves.find((m) => m.to.q === cell.q && m.to.r === cell.r);
    if (!chosen) return;
    const res = applyHexMove(board, chosen, turn);
    setSelected(null);
    setLastConverted(new Set(res.converted));
    sound.combo(Math.max(1, res.converted.length), 360);
    const nextTurn: 1 | 2 = turn === 1 ? 2 : 1;
    if (finishIfNeeded(res.board, nextTurn)) return;
    setBoard(res.board);
    setTurn(nextTurn);
  }, [board, finishIfNeeded, gameOver, mode, moves, selected, sound, turn]);

  useEffect(() => {
    if (gameOver || mode === '2p' || turn !== 2) return;
    aiTimerRef.current = window.setTimeout(() => {
      const move = pickAiMove(board, 2, mode === 'ai-tactical' ? 'tactical' : 'normal');
      if (!move) {
        finishIfNeeded(board, 2);
        return;
      }
      const res = applyHexMove(board, move, 2);
      setLastConverted(new Set(res.converted));
      sound.tone({ frequency: 340, durationSec: 0.06, volume: 0.035, type: 'square' });
      if (finishIfNeeded(res.board, 1)) return;
      setBoard(res.board);
      setTurn(1);
    }, 350);
    return () => {
      if (aiTimerRef.current !== null) window.clearTimeout(aiTimerRef.current);
    };
  }, [board, finishIfNeeded, gameOver, mode, sound, turn]);

  const winnerText = counts.p1 > counts.p2 ? 'Biru Menang!' : counts.p2 > counts.p1 ? 'Merah Menang!' : 'Seri!';
  const turnLabel = turn === 1 ? 'Biru' : mode === '2p' ? 'Merah' : 'AI (Merah)';

  return (
    <div className="mx-auto max-w-xl space-y-3 p-4">
      <div className="flex flex-wrap items-center gap-2">
        {([
          ['ai-normal', 'vs AI Normal'],
          ['ai-tactical', 'vs AI Taktis'],
          ['2p', '2 Pemain'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            onClick={() => resetGame(id)}
            className={`${BTN_BASE} shadow-[var(--shadow-sm)] ${
              mode === id
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : `bg-[var(--surface)] text-[var(--ink)] ${HOVER_SURFACE}`
            }`}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          aria-label="Reset permainan"
          onClick={() => resetGame(mode)}
          className={`ml-auto ${BTN_BASE} bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-sm)] ${HOVER_SURFACE}`}
        >
          <ResetIcon className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 font-mono text-sm font-bold tabular-nums">
        <div
          className={`border border-[var(--border)] bg-[#DBEAFE] px-3 py-2 text-[#1E3A8A] ${
            turn === 1 && !gameOver ? 'ring-2 ring-[#2563EB]' : ''
          }`}
        >
          Biru: {counts.p1}
        </div>
        <div
          className={`border border-[var(--border)] bg-[#FEE2E2] px-3 py-2 text-[#991B1B] ${
            turn === 2 && !gameOver ? 'ring-2 ring-[#DC2626]' : ''
          }`}
        >
          Merah: {counts.p2}
        </div>
        <div className="flex items-center gap-1 border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]">
          <TrophyIcon className="h-3.5 w-3.5 text-[#B45309]" /> +{bestDiff}
        </div>
      </div>

      <HexBoardSvg
        board={board}
        selected={selected}
        moves={moves}
        lastConverted={lastConverted}
        onCellClick={onCellClick}
        reducedMotion={reducedMotion}
      />

      <div role="status" aria-live="polite">
        {gameOver ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border)] bg-[#DCFCE7] p-4 text-[#14532D] shadow-[var(--shadow-md)]">
            <div>
              <p className="font-display text-2xl font-extrabold">{winnerText}</p>
              <p className="font-mono text-xs">Skor akhir: Biru {counts.p1} - Merah {counts.p2}</p>
            </div>
            <button
              type="button"
              onClick={() => resetGame(mode)}
              className={`${BTN_BASE} border-[#14532D] bg-[#15803D] px-4 text-white shadow-[var(--shadow-sm)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#166534]`}
            >
              Main Lagi
            </button>
          </div>
        ) : (
          <p className="text-center font-mono text-xs text-[var(--muted)]">
            Giliran: <strong>{turnLabel}</strong> - Hijau (tanda plus) = kloning, Kuning (wajik) = lompat.
          </p>
        )}
      </div>
    </div>
  );
}
