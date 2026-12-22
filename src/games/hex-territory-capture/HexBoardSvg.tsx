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
    <div className="mx-auto w-full max-w-[440px] border-2 border-[var(--border)] bg-[#0F172A] p-2 shadow-[4px_4px_0px_var(--shadow)]">
      <svg viewBox="0 0 400 380" className="block w-full select-none" role="img" aria-label="Papan heksagonal wilayah">
        {ALL_HEXES.map((cell) => {
          const k = HEX_KEY(cell.q, cell.r);
          const owner = board[k] ?? 0;
          const { x, y } = axialToPixel(cell.q, cell.r);
          const isSelected = k === selectedKey;
          const moveKind = moveKindByKey.get(k);
          const flipped = lastConverted.has(k);

          const fill =
            moveKind === 'clone'
              ? '#166534'
              : moveKind === 'jump'
                ? '#A16207'
                : '#1E293B';
          const stroke = isSelected
            ? '#FACC15'
            : moveKind === 'clone'
              ? '#4ADE80'
              : moveKind === 'jump'
                ? '#FDE047'
                : '#475569';

          return (
            <g key={k} onClick={() => onCellClick(cell)} style={{ cursor: 'pointer' }}>
              <polygon
                points={hexPolygon(x, y, HEX_R - 1.5)}
                fill={fill}
                stroke={stroke}
                strokeWidth={isSelected ? 3.5 : 2}
              />
              {owner !== 0 && (
                <circle
                  cx={x}
                  cy={y}
                  r={flipped ? 15 : 13.5}
                  fill={owner === 1 ? '#2563EB' : '#DC2626'}
                  stroke={flipped ? '#FACC15' : '#FFFFFF'}
                  strokeWidth={flipped ? 3 : 2}
                />
              )}
              {owner === 0 && moveKind && (
                <circle
                  cx={x}
                  cy={y}
                  r="5"
                  fill={moveKind === 'clone' ? '#4ADE80' : '#FDE047'}
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
