import { applyHexMove, countPieces, getAllLegalMoves, hexDist } from './hexMath';
import type { HexBoard, HexMove } from './hexMath';

export type AiDifficulty = 'normal' | 'tactical';

/**
 * Evaluasi AI 1-ply + heuristik posisi (cepat < 10ms).
 * Normal: pilih dari 3 langkah terbaik secara acak agar terasa manusiawi.
 * Tactical: maksimalkan selisih pion + bonus kontrol pusat & kloning.
 */
export function pickAiMove(board: HexBoard, owner: 1 | 2, diff: AiDifficulty): HexMove | null {
  const moves = getAllLegalMoves(board, owner);
  if (moves.length === 0) return null;

  const scored = moves.map((move) => {
    const { board: next, converted } = applyHexMove(board, move, owner);
    const counts = countPieces(next);
    const myCount = owner === 1 ? counts.p1 : counts.p2;
    const oppCount = owner === 1 ? counts.p2 : counts.p1;
    let score = (myCount - oppCount) * 10 + converted.length * 3;
    if (move.kind === 'clone') score += 4;
    if (diff === 'tactical') {
      const centerBonus = Math.max(0, 3 - hexDist({ q: 0, r: 0 }, move.to));
      score += centerBonus * 1.5;
    } else {
      score += Math.random() * 5;
    }
    return { move, score };
  });

  scored.sort((a, b) => b.score - a.score);
  if (diff === 'tactical') return scored[0]?.move ?? null;
  const topPool = scored.slice(0, Math.min(3, scored.length));
  return topPool[Math.floor(Math.random() * topPool.length)]?.move ?? null;
}
