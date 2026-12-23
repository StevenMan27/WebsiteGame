import { motion } from 'framer-motion';
import type { MouseEvent, RefObject } from 'react';
import { SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import type { BoardState, Cell, DifficultyConfig } from './logic';
import type { CellPalette, FlagColors, MineColors } from './palette';

function FlagSvg({ colors }: { colors: FlagColors }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[64%] w-[64%]" aria-hidden="true" focusable="false">
      <path d="M7.5 19.5V5.5" stroke={colors.pole} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M8 5.2L19 9.5L8 13.8Z" fill={colors.cloth} stroke={colors.clothStroke} strokeWidth="1" strokeLinejoin="round" />
      <path d="M5 20H11" stroke={colors.pole} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function MineSvg({ exploded, colors }: { exploded: boolean; colors: MineColors }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[68%] w-[68%]" aria-hidden="true" focusable="false">
      <path
        d="M12 3V21M3 12H21M5.6 5.6L18.4 18.4M18.4 5.6L5.6 18.4"
        stroke={exploded ? colors.explodedCross : colors.cross}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle
        cx="12"
        cy="12"
        r="5.8"
        fill={exploded ? colors.explodedBody : colors.body}
        stroke={exploded ? colors.explodedRim : colors.rim}
        strokeWidth="1.2"
      />
      <circle cx="10" cy="10" r="1.5" fill={colors.highlight} opacity="0.9" />
    </svg>
  );
}

export function describeCell(cell: Cell): string {
  const pos = `Baris ${cell.row + 1}, kolom ${cell.col + 1}`;
  if (cell.exploded) return `${pos}: ranjau meledak`;
  if (cell.wrongFlag) return `${pos}: bendera salah`;
  if (cell.revealed) {
    if (cell.mine) return `${pos}: ranjau`;
    if (cell.adjacent > 0) return `${pos}: terbuka angka ${cell.adjacent}`;
    return `${pos}: kosong`;
  }
  if (cell.flagged) return `${pos}: ditandai bendera`;
  return `${pos}: tertutup`;
}

export interface MineBoardProps {
  board: BoardState;
  diff: DifficultyConfig;
  palette: CellPalette;
  reducedMotion: boolean;
  boardWrapRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onCellClick: (cell: Cell) => void;
  onCellContext: (e: MouseEvent, cell: Cell) => void;
}

export function MineBoard({
  board,
  diff,
  palette,
  reducedMotion,
  boardWrapRef,
  canvasRef,
  onCellClick,
  onCellContext,
}: MineBoardProps) {
  const cellText = diff.id === 'expert' ? 'text-xs' : diff.id === 'intermediate' ? 'text-sm' : 'text-base';
  const revealTransition = resolveTransition(SPRING_SNAPPY, reducedMotion);

  return (
    <div className="overflow-x-auto pb-2">
      <div
        ref={boardWrapRef}
        className={`relative mx-auto w-fit rounded-2xl border border-[var(--border)] p-2 shadow-[var(--shadow-md)] ${palette.board}`}
      >
        <div
          className="grid gap-[3px]"
          style={{ gridTemplateColumns: `repeat(${diff.cols}, minmax(44px, 1fr))` }}
        >
          {board.cells.map((cell) => {
            const bg = cell.exploded
              ? palette.exploded
              : cell.wrongFlag
                ? palette.wrongFlag
                : cell.revealed
                  ? palette.revealed
                  : palette.hidden;
            return (
              <motion.button
                key={`${diff.id}-${cell.row}-${cell.col}`}
                type="button"
                aria-label={describeCell(cell)}
                onClick={() => onCellClick(cell)}
                onContextMenu={(e) => onCellContext(e, cell)}
                initial={false}
                animate={cell.revealed && !reducedMotion ? { scale: [0.88, 1] } : { scale: 1 }}
                transition={{
                  ...revealTransition,
                  delay: reducedMotion ? 0 : cell.revealDelay / 1000,
                }}
                className={`flex aspect-square min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-[6px] border font-mono font-extrabold leading-none select-none transition-colors duration-150 ease-[var(--ease-out-expo)] ${cellText} ${bg}`}
              >
                {cell.revealed ? (
                  cell.mine ? (
                    <MineSvg exploded={cell.exploded} colors={palette.mine} />
                  ) : cell.adjacent > 0 ? (
                    <span style={{ color: palette.numbers[cell.adjacent] ?? palette.fallbackNumber }}>
                      {cell.adjacent}
                    </span>
                  ) : null
                ) : cell.wrongFlag ? (
                  <span className={palette.wrongFlagText}>X</span>
                ) : cell.flagged ? (
                  <FlagSvg colors={palette.flag} />
                ) : null}
              </motion.button>
            );
          })}
        </div>
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
      </div>
    </div>
  );
}
