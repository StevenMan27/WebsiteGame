import { ALL_HEXES, HEX_KEY } from './hexMath';
import type { Axial, HexBoard, HexMove } from './hexMath';

const HEX_R = 26;
const SQRT3 = Math.sqrt(3);

function axialToPixel(q: number, r: number): { x: number; y: number } {
  const x = HEX_R * (1.5 * q);
  const y = HEX_R * ((SQRT3 / 2) * q + SQRT3 * r);
  return { x: x + 200, y: y + 190 };
}

function hexPolygon(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const ang = (Math.PI / 180) * (60 * i);
    pts.push(`${(cx + r * Math.cos(ang)).toFixed(1)},${(cy + r * Math.sin(ang)).toFixed(1)}`);
  }
  return pts.join(' ');
}

interface Props {
  board: HexBoard;
  selected: Axial | null;
  moves: readonly HexMove[];
  lastConverted: ReadonlySet<string>;
  onCellClick: (cell: Axial) => void;
}

export function HexBoardSvg({ board, selected, moves, lastConverted, onCellClick }: Props) {
  const moveKindByKey = new Map<string, 'clone' | 'jump'>();
  for (const m of moves) moveKindByKey.set(HEX_KEY(m.to.q, m.to.r), m.kind);
  const selectedKey = selected ? HEX_KEY(selected.q, selected.r) : '';

  return (
    <div className="mx-auto w-full max-w-[440px] rounded-2xl border border-slate-700/70 bg-gradient-to-b from-[#0F172A] to-[#020617] p-3 shadow-[0_14px_32px_rgba(2,6,23,0.45)]">
      <svg viewBox="0 0 400 380" className="block w-full select-none" role="img" aria-label="Papan heksagonal wilayah">
        <defs>
          <radialGradient id="hex-p1" cx="0.34" cy="0.28" r="0.72">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="48%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </radialGradient>
          <radialGradient id="hex-p2" cx="0.34" cy="0.28" r="0.72">
            <stop offset="0%" stopColor="#FCA5A5" />
            <stop offset="48%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </radialGradient>
          <linearGradient id="hex-tile" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#273549" />
            <stop offset="100%" stopColor="#162033" />
          </linearGradient>
          <filter id="hex-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.6" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {ALL_HEXES.map((cell) => {
          const k = HEX_KEY(cell.q, cell.r);
          const owner = board[k] ?? 0;
          const { x, y } = axialToPixel(cell.q, cell.r);
          const isSelected = k === selectedKey;
          const moveKind = moveKindByKey.get(k);
          const flipped = lastConverted.has(k);

          const fill =
            moveKind === 'clone'
              ? '#14532D'
              : moveKind === 'jump'
                ? '#78350F'
                : 'url(#hex-tile)';
          const stroke = isSelected
            ? '#FDE047'
            : moveKind === 'clone'
              ? '#4ADE80'
              : moveKind === 'jump'
                ? '#FCD34D'
                : '#334155';

          return (
            <g key={k} onClick={() => onCellClick(cell)} style={{ cursor: 'pointer' }}>
              <polygon
                points={hexPolygon(x, y, HEX_R - 1.5)}
                fill={fill}
                stroke={stroke}
                strokeWidth={isSelected ? 2.6 : 1.3}
              />
              {owner !== 0 && (
                <g filter={flipped || isSelected ? 'url(#hex-glow)' : undefined}>
                  <circle cx={x} cy={y + 2} r={flipped ? 14.5 : 13} fill="rgba(2,6,23,0.45)" />
                  <circle
                    cx={x}
                    cy={y}
                    r={flipped ? 15 : 13.5}
                    fill={owner === 1 ? 'url(#hex-p1)' : 'url(#hex-p2)'}
                    stroke={flipped ? '#FDE047' : 'rgba(255,255,255,0.5)'}
                    strokeWidth={flipped ? 2.4 : 1.2}
                  />
                  <ellipse cx={x - 4} cy={y - 5} rx={4.5} ry={2.4} fill="#FFFFFF" opacity="0.38" />
                </g>
              )}
              {owner === 0 && moveKind && (
                <g filter="url(#hex-glow)">
                  <circle cx={x} cy={y} r="7" fill={moveKind === 'clone' ? '#4ADE80' : '#FDE047'} opacity="0.28" />
                  <circle cx={x} cy={y} r="3.8" fill={moveKind === 'clone' ? '#86EFAC' : '#FEF08A'} />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
