import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

export default function HexTerritoryCapture() {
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
            className={`border-2 border-[var(--border)] px-3 py-1.5 text-xs font-bold shadow-[2px_2px_0px_var(--shadow)] ${
              mode === id ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--surface)] text-[var(--ink)]'
            }`}
          >
            {label}
          </button>
        ))}
        <button type="button" onClick={() => resetGame(mode)} className="ml-auto flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink)]">
          <ResetIcon className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 font-mono text-sm font-bold tabular-nums">
        <div className={`border-2 border-[var(--border)] bg-[#DBEAFE] px-3 py-2 text-[#1E3A8A] ${turn === 1 && !gameOver ? 'ring-2 ring-[#2563EB]' : ''}`}>
          Biru: {counts.p1}
        </div>
        <div className={`border-2 border-[var(--border)] bg-[#FEE2E2] px-3 py-2 text-[#991B1B] ${turn === 2 && !gameOver ? 'ring-2 ring-[#DC2626]' : ''}`}>
          Merah: {counts.p2}
        </div>
        <div className="flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]">
          <TrophyIcon className="h-3.5 w-3.5 text-[#EAB308]" /> +{bestDiff}
        </div>
      </div>

      <HexBoardSvg
        board={board}
        selected={selected}
        moves={moves}
        lastConverted={lastConverted}
        onCellClick={onCellClick}
      />

      {gameOver ? (
        <div className="flex items-center justify-between border-2 border-[var(--border)] bg-[#DCFCE7] p-4 text-[#14532D] shadow-[4px_4px_0px_var(--shadow)]">
          <div>
            <p className="font-display text-2xl font-extrabold">{winnerText}</p>
            <p className="font-mono text-xs">Skor akhir: Biru {counts.p1} — Merah {counts.p2}</p>
          </div>
          <button type="button" onClick={() => resetGame(mode)} className="border-2 border-[#14532D] bg-[#16A34A] px-4 py-2 font-bold text-white">
            Main Lagi
          </button>
        </div>
      ) : (
        <p className="text-center font-mono text-xs text-[var(--muted)]">
          Giliran: <strong>{turn === 1 ? 'Biru' : mode === '2p' ? 'Merah' : 'AI (Merah)'}</strong> • Hijau = kloning, Kuning = lompat.
        </p>
      )}
    </div>
  );
}
