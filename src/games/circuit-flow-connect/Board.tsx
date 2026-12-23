import type { KeyboardEvent, PointerEvent, RefObject } from 'react';
import type { GridPos } from './levels';
import type { FlowLevel } from './levels';
import { findEndpointPair, isPairComplete } from './logic';
import type { PathsMap } from './logic';

const BOARD_PX = 420;
const KEY_MOVES: Record<string, readonly [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};
const NEXT_BTN =
  'min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-xl bg-[#2563EB] px-6 py-2.5 font-bold text-white shadow-[var(--shadow-sm)] transition-colors duration-200 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#1D4ED8]';

interface BoardProps {
  level: FlowLevel;
  paths: PathsMap;
  won: boolean;
  cursor: GridPos;
  kbdFocus: boolean;
  svgRef: RefObject<SVGSVGElement | null>;
  describeCell: (r: number, c: number) => string;
  onBegin: (cell: GridPos) => void;
  onExtend: (cell: GridPos) => void;
  onActivate: (cell: GridPos) => void;
  onStop: () => void;
  onCancel: () => void;
  onCursor: (cell: GridPos) => void;
  onKbdFocus: (focused: boolean) => void;
  onNext: () => void;
  nextLabel: string;
}

export default function FlowBoard(props: BoardProps) {
  const {
    level, paths, won, cursor, kbdFocus, svgRef, describeCell,
    onBegin, onExtend, onActivate, onStop, onCancel, onCursor, onKbdFocus, onNext, nextLabel,
  } = props;
  const cellPx = BOARD_PX / level.size;
  const cx = (c: number): number => c * cellPx + cellPx / 2;
  const cy = (r: number): number => r * cellPx + cellPx / 2;

  const cellFromEvent = (e: PointerEvent<SVGSVGElement>): GridPos | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const c = Math.floor(((e.clientX - rect.left) / Math.max(1, rect.width)) * level.size);
    const r = Math.floor(((e.clientY - rect.top) / Math.max(1, rect.height)) * level.size);
    if (r < 0 || r >= level.size || c < 0 || c >= level.size) return null;
    return { r, c };
  };

  const onPointerDown = (e: PointerEvent<SVGSVGElement>): void => {
    if (won) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const cell = cellFromEvent(e);
    if (!cell) return;
    e.currentTarget.focus({ preventScroll: true });
    onCursor(cell);
    onBegin(cell);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
  };

  const onPointerMove = (e: PointerEvent<SVGSVGElement>): void => {
    if (won) return;
    const cell = cellFromEvent(e);
    if (!cell) return;
    onExtend(cell);
  };

  const onPointerUp = (e: PointerEvent<SVGSVGElement>): void => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* noop */ }
    }
    onStop();
  };

  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>): void => {
    if (won) return;
    const delta = KEY_MOVES[e.key];
    if (delta) {
      e.preventDefault();
      const next = {
        r: Math.min(level.size - 1, Math.max(0, cursor.r + delta[0])),
        c: Math.min(level.size - 1, Math.max(0, cursor.c + delta[1])),
      };
      onCursor(next);
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      onStop();
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onActivate(cursor);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[440px] overflow-x-auto">
      <div className="relative min-w-[352px] overflow-hidden rounded-2xl border border-slate-700/70 bg-gradient-to-b from-[#0F172A] to-[#020617] shadow-[var(--shadow-md)]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${BOARD_PX} ${BOARD_PX}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { onCancel(); }}
          onLostPointerCapture={onStop}
          onKeyDown={onKeyDown}
          onFocus={() => onKbdFocus(true)}
          onBlur={() => onKbdFocus(false)}
          tabIndex={0}
          className="block w-full cursor-pointer touch-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE047]"
          role="application"
          aria-label={`Papan sirkuit level ${level.id}. Sel fokus: ${describeCell(cursor.r, cursor.c)}.`}
          aria-describedby="cfc-hint"
        >
          <defs>
            <filter id="cfc-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4.5" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          {Array.from({ length: level.size }, (_, r) =>
            Array.from({ length: level.size }, (_, c) => (
              <rect
                key={`${r}-${c}`}
                x={c * cellPx + 3}
                y={r * cellPx + 3}
                width={cellPx - 6}
                height={cellPx - 6}
                rx="8"
                fill="rgba(30,41,59,0.52)"
                stroke="rgba(71,85,105,0.22)"
                strokeWidth="1"
                role="img"
                aria-label={describeCell(r, c)}
              />
            )),
          )}

          {kbdFocus && (
            <rect
              x={cursor.c * cellPx + 2}
              y={cursor.r * cellPx + 2}
              width={cellPx - 4}
              height={cellPx - 4}
              rx="8"
              fill="none"
              stroke="#FDE047"
              strokeWidth="3"
              strokeDasharray="6 4"
              pointerEvents="none"
            />
          )}

          {level.pairs.map((pair) => {
            const pts = paths[pair.id];
            if (!pts || pts.length < 2) return null;
            const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${cx(p.c)} ${cy(p.r)}`).join(' ');
            const complete = isPairComplete(level, paths, pair.id);
            return (
              <g key={pair.id} pointerEvents="none">
                <path d={d} fill="none" stroke={pair.color} strokeWidth={cellPx * 0.44} strokeLinecap="round" strokeLinejoin="round" opacity={complete ? 0.34 : 0.22} filter="url(#cfc-glow)" />
                <path d={d} fill="none" stroke={pair.color} strokeWidth={cellPx * 0.28} strokeLinecap="round" strokeLinejoin="round" opacity={complete ? 1 : 0.88} />
                {complete && (
                  <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={cellPx * 0.08} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="6 10" opacity="0.72" />
                )}
              </g>
            );
          })}

          {level.pairs.map((pair) => (
            <g key={`n-${pair.id}`} pointerEvents="none" filter="url(#cfc-glow)">
              {[pair.start, pair.end].map((pos, idx) => (
                <g key={idx}>
                  <circle cx={cx(pos.c)} cy={cy(pos.r)} r={cellPx * 0.34} fill={pair.color} opacity="0.28" />
                  <circle cx={cx(pos.c)} cy={cy(pos.r)} r={cellPx * 0.27} fill={pair.color} stroke="rgba(255,255,255,0.8)" strokeWidth="2" />
                  <ellipse cx={cx(pos.c) - cellPx * 0.07} cy={cy(pos.r) - cellPx * 0.08} rx={cellPx * 0.09} ry={cellPx * 0.05} fill="#FFFFFF" opacity="0.45" />
                </g>
              ))}
            </g>
          ))}
        </svg>

        {won && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0B1120]/78 backdrop-blur-xs text-white">
            <h2 className="font-display text-3xl font-extrabold text-[#4ADE80]">Sirkuit 100% Aktif!</h2>
            <button type="button" onClick={onNext} className={NEXT_BTN}>
              {nextLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function describeCellAt(level: FlowLevel, paths: PathsMap, r: number, c: number): string {
  const ep = findEndpointPair(level, { r, c });
  if (ep !== null) {
    const linked = isPairComplete(level, paths, ep);
    return `Sel ${r + 1},${c + 1}: node pasangan ${ep + 1}, ${linked ? 'terhubung' : 'terputus'}`;
  }
  for (const pair of level.pairs) {
    const pts = paths[pair.id];
    if (pts?.some((p) => p.r === r && p.c === c)) {
      const linked = isPairComplete(level, paths, pair.id);
      return `Sel ${r + 1},${c + 1}: jalur pasangan ${pair.id + 1}, ${linked ? 'terhubung' : 'terputus'}`;
    }
  }
  return `Sel ${r + 1},${c + 1}: kosong`;
}
