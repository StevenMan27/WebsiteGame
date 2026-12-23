import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ScreenShake } from '../../engine/juice';
import { ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { GameOverBanner, StatsRow, ToolRow, TopBar, formatSec } from './GameChrome';
import { MineBoard } from './MineBoard';
import { getCellPalette } from './palette';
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

export default function MinesweeperTactical() {
  const { reducedMotion, theme } = useAppContext();
  const sound = useSound();
  const [diff, setDiff] = useState<DifficultyConfig>(DIFFICULTIES[0]!);
  const [board, setBoard] = useState<BoardState>(() => createEmptyBoard(DIFFICULTIES[0]!));
  const [tool, setTool] = useState<ToolMode>('dig');
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);
  const [bestTime, setBestTime] = useState<number | null>(() => readBestScore(`${SLUG}-${DIFFICULTIES[0]!.id}`)?.value ?? null);
  const [announcement, setAnnouncement] = useState<string>('');
  const [armReset, setArmReset] = useState<boolean>(false);
  const [armDiffId, setArmDiffId] = useState<string | null>(null);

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
    setArmReset(false);
    setArmDiffId(null);
    refreshBest(nextDiff.id);
    poolRef.current.clear();
    shakeRef.current.reset();
    setAnnouncement(`Papan ${nextDiff.label} dimulai.`);
  }, [sound, refreshBest]);

  // Arm timer auto-disarm 3 detik; dibersihkan saat unmount atau saat arm berubah.
  useEffect(() => {
    if (!armReset && armDiffId === null) return;
    const id = window.setTimeout(() => {
      setArmReset(false);
      setArmDiffId(null);
    }, 3000);
    return () => window.clearTimeout(id);
  }, [armReset, armDiffId]);

  // Timer waktu: jeda saat tab tersembunyi, bersihkan interval + listener saat unmount.
  useEffect(() => {
    if (board.phase !== 'playing') return;
    let hidden = document.hidden;
    let hiddenAt = hidden ? performance.now() : 0;
    const id = window.setInterval(() => {
      if (hidden) return;
      setElapsedSec((performance.now() - startMsRef.current) / 1000);
    }, 100);
    const onVisibility = (): void => {
      if (document.hidden) {
        hidden = true;
        hiddenAt = performance.now();
      } else if (hidden) {
        hidden = false;
        startMsRef.current += performance.now() - hiddenAt;
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [board.phase]);

  // Cleanup unmount: hentikan partikel dan shake.
  useEffect(() => {
    return () => {
      poolRef.current.clear();
      shakeRef.current.reset();
    };
  }, []);

  useGameLoop((dt) => {
    const shake = shakeRef.current.update(dt, reducedMotion);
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
      shakeRef.current.trigger(6, 0.24, 0, 0, reducedMotion);
    } else {
      poolRef.current.confettiBurst(metrics.width / 2, metrics.height / 3, 36);
    }
  }, [diff.cols, diff.rows, metrics.height, metrics.width, reducedMotion]);

  const applyResult = useCallback((res: ActionResult, prevPhase: BoardState['phase'], r: number, c: number) => {
    if (!res.changed) return;
    if (prevPhase === 'ready' && res.state.phase === 'playing') {
      startMsRef.current = performance.now();
      setAnnouncement('Permainan dimulai. Papan ranjau dibuat.');
    }
    setBoard(res.state);
    if (res.flaggedNow !== null) {
      sound.tone({ frequency: res.flaggedNow ? 640 : 420, durationSec: 0.04, volume: 0.04, type: 'triangle' });
      if (res.flaggedNow && res.state.flagsUsed >= res.state.config.mines) {
        setAnnouncement(`Semua ${res.state.config.mines} bendera terpasang.`);
      }
      return;
    }
    if (res.hitMine) {
      setElapsedSec(prevPhase === 'ready' ? 0 : (performance.now() - startMsRef.current) / 1000);
      sound.explosion();
      emitAtCell(r, c, 'explode');
      setAnnouncement('Ranjau meledak. Permainan berakhir.');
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
      setAnnouncement(best
        ? `Semua ranjau teridentifikasi. Waktu ${formatSec(secs)}. Rekor baru!`
        : `Semua ranjau teridentifikasi. Waktu ${formatSec(secs)}.`);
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

  const handleResetPress = useCallback(() => {
    if (board.phase !== 'playing' || armReset) {
      resetBoard(diff);
      return;
    }
    setArmReset(true);
    setArmDiffId(null);
    sound.tone({ frequency: 300, durationSec: 0.05, volume: 0.03, type: 'square' });
    setAnnouncement('Tekan Ulangi sekali lagi untuk memulai ulang.');
  }, [armReset, board.phase, diff, resetBoard, sound]);

  const handleDiffPress = useCallback((cfg: DifficultyConfig) => {
    if (board.phase === 'playing' && armDiffId !== cfg.id) {
      setArmDiffId(cfg.id);
      setArmReset(false);
      sound.tone({ frequency: 300, durationSec: 0.05, volume: 0.03, type: 'square' });
      setAnnouncement(
        cfg.id === diff.id
          ? 'Tekan lagi untuk memulai ulang papan ini.'
          : `Tekan lagi untuk beralih ke ${cfg.label} dan membuang permainan berjalan.`,
      );
      return;
    }
    resetBoard(cfg);
  }, [armDiffId, board.phase, diff.id, resetBoard, sound]);

  const palette = getCellPalette(theme === 'dark');
  const minesLeft = board.config.mines - board.flagsUsed;
  const finished = board.phase === 'won' || board.phase === 'lost';

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4">
      <p role="status" aria-live="polite" className="sr-only">{announcement}</p>
      <TopBar
        diff={diff}
        phase={board.phase}
        armReset={armReset}
        armDiffId={armDiffId}
        onDiffPress={handleDiffPress}
        onResetPress={handleResetPress}
      />
      <StatsRow minesLeft={minesLeft} elapsedSec={elapsedSec} bestTime={bestTime} />
      <ToolRow tool={tool} onToolChange={setTool} />
      <MineBoard
        board={board}
        diff={diff}
        palette={palette}
        reducedMotion={reducedMotion}
        boardWrapRef={boardWrapRef}
        canvasRef={canvasRef}
        onCellClick={onCellClick}
        onCellContext={onCellContext}
      />
      {finished && (
        <GameOverBanner
          phase={board.phase}
          elapsedSec={elapsedSec}
          isNewBest={isNewBest}
          isDark={theme === 'dark'}
          onPlayAgain={() => resetBoard(diff)}
        />
      )}
    </div>
  );
}
