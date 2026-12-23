import { motion, type Transition } from 'framer-motion';
import type { KeyboardEvent } from 'react';
import { EASE_OUT_EXPO, resolveTransition } from '../../engine/motionPresets';
import type { LevelDef } from './levels';
import { GRID_SIZE } from './raycast';
import type { CellState, MirrorAngle, TraceResult } from './raycast';

const CELL = 56;
const BOARD_PX = GRID_SIZE * CELL;

export function angleWords(angle: MirrorAngle): string {
  return angle === 'slash' ? 'miring kanan (/)' : 'miring kiri (\\)';
}

function cellLabel(cell: CellState, x: number, y: number): string {
  const kind = cell.kind === 'splitter' ? 'Splitter' : 'Cermin';
  return `${kind} baris ${y + 1} kolom ${x + 1}, ${angleWords(cell.angle)}. Tekan untuk memutar.`;
}

function center(v: number): number {
  return v * CELL + CELL / 2;
}

interface BoardProps {
  level: LevelDef;
  grid: CellState[][];
  trace: TraceResult;
  clicks: number;
  nextLabel: string;
  reducedMotion: boolean;
  onRotate: (x: number, y: number) => void;
  onNext: () => void;
}

const WIN_TRANSITION: Transition = { duration: 0.22, ease: EASE_OUT_EXPO };

export function Board({ level, grid, trace, clicks, nextLabel, reducedMotion, onRotate, onNext }: BoardProps) {
  const winTransition = resolveTransition(WIN_TRANSITION, reducedMotion);
  const handleKey = (event: KeyboardEvent<SVGGElement>, x: number, y: number) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      onRotate(x, y);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[460px] overflow-x-auto overflow-y-hidden rounded-2xl border border-slate-700/70 bg-gradient-to-b from-[#0C1426] to-[#050911] shadow-[var(--shadow-md)]">
      <div className="relative min-w-[448px]">
        <svg viewBox={`0 0 ${BOARD_PX} ${BOARD_PX}`} className="block w-full select-none" role="group" aria-label={`Labirin laser ${level.name}`}>
          <defs>
            <filter id="lml-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <linearGradient id="lml-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
          </defs>
          {/* Subtle optical bench grid */}
          {Array.from({ length: GRID_SIZE + 1 }, (_, i) => (
            <g key={i} stroke="rgba(148,163,184,0.12)" strokeWidth="1">
              <line x1={i * CELL} y1={0} x2={i * CELL} y2={BOARD_PX} />
              <line x1={0} y1={i * CELL} x2={BOARD_PX} y2={i * CELL} />
            </g>
          ))}

          {/* Laser beam glow + core */}
          {trace.segments.map((seg, i) => (
            <g key={i} pointerEvents="none" filter="url(#lml-glow)">
              <line x1={center(seg.x1)} y1={center(seg.y1)} x2={center(seg.x2)} y2={center(seg.y2)} stroke="rgba(239,68,68,0.42)" strokeWidth="10" strokeLinecap="round" />
              <line x1={center(seg.x1)} y1={center(seg.y1)} x2={center(seg.x2)} y2={center(seg.y2)} stroke="#FCA5A5" strokeWidth="3.2" strokeLinecap="round" />
              <line x1={center(seg.x1)} y1={center(seg.y1)} x2={center(seg.x2)} y2={center(seg.y2)} stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
            </g>
          ))}

          {/* Cells */}
          {grid.map((row, y) =>
            row.map((cell, x) => {
              const cx = center(x);
              const cy = center(y);
              const interactive = cell.kind === 'mirror' || cell.kind === 'splitter';
              const lit = cell.kind === 'target' && trace.litTargets.has(`${x},${y}`);
              return (
                <g
                  key={`${x},${y}`}
                  role={interactive ? 'button' : undefined}
                  tabIndex={interactive ? 0 : undefined}
                  aria-label={interactive ? cellLabel(cell, x, y) : undefined}
                  data-orientation={interactive ? cell.angle : undefined}
                  onClick={interactive ? () => onRotate(x, y) : undefined}
                  onKeyDown={interactive ? (event) => handleKey(event, x, y) : undefined}
                  className={interactive ? 'cursor-pointer touch-manipulation focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DD3FC]' : undefined}
                  style={{ cursor: interactive ? 'pointer' : 'default' }}
                >
                  <rect x={x * CELL + 1} y={y * CELL + 1} width={CELL - 2} height={CELL - 2} fill="transparent" />
                  {cell.kind === 'wall' && (
                    <rect x={x * CELL + 5} y={y * CELL + 5} width={CELL - 10} height={CELL - 10} rx="7" fill="url(#lml-wall)" stroke="rgba(148,163,184,0.3)" strokeWidth="1.2" />
                  )}
                  {cell.kind === 'emitter' && (
                    <g filter="url(#lml-glow)">
                      <rect x={x * CELL + 11} y={y * CELL + 11} width={CELL - 22} height={CELL - 22} rx="9" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.6" />
                      <circle cx={cx} cy={cy} r="5.5" fill="#FEF08A" />
                    </g>
                  )}
                  {cell.kind === 'target' && (
                    <g filter={lit ? 'url(#lml-glow)' : undefined}>
                      {lit && <circle cx={cx} cy={cy} r="20" fill="#4ADE80" opacity="0.24" />}
                      <circle cx={cx} cy={cy} r={lit ? 15 : 13.5} fill={lit ? '#22C55E' : '#0F172A'} stroke={lit ? '#DCFCE7' : '#4ADE80'} strokeWidth="2.4" strokeDasharray={lit ? undefined : '4 3'} />
                      <circle cx={cx} cy={cy} r={lit ? 8.5 : 5} fill={lit ? '#FFFFFF' : '#166534'} />
                      {lit && (
                        <path
                          d={`M ${cx - 4.5} ${cy + 0.5} L ${cx - 1} ${cy + 4} L ${cx + 5} ${cy - 4.5}`}
                          fill="none" stroke="#14532D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
                        />
                      )}
                    </g>
                  )}
                  {cell.kind === 'mirror' && (
                    <g filter="url(#lml-glow)">
                      <line x1={cx - 17} y1={cell.angle === 'slash' ? cy + 17 : cy - 17} x2={cx + 17} y2={cell.angle === 'slash' ? cy - 17 : cy + 17} stroke="#0284C7" strokeWidth="7.5" strokeLinecap="round" opacity="0.48" />
                      <line x1={cx - 17} y1={cell.angle === 'slash' ? cy + 17 : cy - 17} x2={cx + 17} y2={cell.angle === 'slash' ? cy - 17 : cy + 17} stroke="#7DD3FC" strokeWidth="4" strokeLinecap="round" />
                    </g>
                  )}
                  {cell.kind === 'splitter' && (
                    <g>
                      <rect x={cx - 18} y={cy - 18} width="36" height="36" rx="8" fill="rgba(250,204,21,0.1)" stroke="#FDE047" strokeWidth="1.2" strokeDasharray="4 3" />
                      <line x1={cx - 15} y1={cell.angle === 'slash' ? cy + 15 : cy - 15} x2={cx + 15} y2={cell.angle === 'slash' ? cy - 15 : cy + 15} stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="6 4" />
                    </g>
                  )}
                  {interactive && (
                    <text x={x * CELL + 8} y={y * CELL + 18} fontSize="13" fontFamily="monospace" fontWeight="700" fill={cell.kind === 'splitter' ? '#FEF08A' : '#BAE6FD'} aria-hidden="true">
                      {cell.angle === 'slash' ? '/' : '\\'}
                    </text>
                  )}
                </g>
              );
            }),
          )}
        </svg>

        {trace.allLit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={winTransition}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#070B14]/78 px-4 text-center backdrop-blur-xs text-white"
          >
            <h2 className="font-display text-3xl font-extrabold text-[#4ADE80]">Semua Sensor Aktif!</h2>
            <p className="font-mono text-sm">Selesai dalam {clicks} klik.</p>
            <button
              type="button"
              onClick={onNext}
              className="min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-xl bg-[#2563EB] px-6 py-2.5 font-bold text-white shadow-[var(--shadow-md)] transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#1D4ED8]"
            >
              {nextLabel}
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
