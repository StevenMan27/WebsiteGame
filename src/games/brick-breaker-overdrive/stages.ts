export type BrickKind = 'normal' | 'steel' | 'bomb';

export interface Brick {
  id: number;
  row: number;
  col: number;
  hp: number;
  maxHp: number;
  kind: BrickKind;
  color: string;
}

export const GRID_COLS = 10;
export const TOTAL_STAGES = 20;

const ROW_COLORS: readonly string[] = [
  '#2563EB', '#0EA5E9', '#16A34A', '#FBBF24', '#F97316', '#DC2626',
];

function makeBrick(id: number, row: number, col: number, kind: BrickKind): Brick {
  const hp = kind === 'steel' ? 3 : 1;
  const color = kind === 'steel' ? '#64748B' : kind === 'bomb' ? '#EF4444' : (ROW_COLORS[row % ROW_COLORS.length] ?? '#2563EB');
  return { id, row, col, hp, maxHp: hp, kind, color };
}

/**
 * Menghasilkan pola 20 stage terkurasi (1..20) dan pola Endless prosedural (>20).
 */
export function buildStageBricks(stage: number): Brick[] {
  const bricks: Brick[] = [];
  let id = 1;
  const pattern = (stage - 1) % 5;
  const rows = Math.min(6, 3 + Math.floor((stage - 1) / 4));
  const steelChance = stage >= 3 ? Math.min(0.28, 0.08 + stage * 0.01) : 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      let place = true;
      if (pattern === 1) {
        // Checkerboard
        place = (r + c) % 2 === 0;
      } else if (pattern === 2) {
        // Pyramid / diamond band
        const dist = Math.abs(c - 4.5);
        place = dist <= r + 1.5;
      } else if (pattern === 3) {
        // Twin columns gap
        place = c !== 2 && c !== 7;
      } else if (pattern === 4) {
        // Frame hollow center
        place = r === 0 || r === rows - 1 || c === 0 || c === GRID_COLS - 1 || (r + c) % 2 === 0;
      }
      if (!place) continue;

      const hash = ((stage * 31 + r * 17 + c * 13) % 100) / 100;
      let kind: BrickKind = 'normal';
      if (hash < 0.11 && stage >= 2) {
        kind = 'bomb';
      } else if (hash < 0.11 + steelChance && (r === 0 || r === rows - 1)) {
        kind = 'steel';
      }
      bricks.push(makeBrick(id++, r, c, kind));
    }
  }

  // Ensure at least one bomb brick on stages >= 2 for tactical excitement
  if (stage >= 2 && !bricks.some((b) => b.kind === 'bomb') && bricks.length > 0) {
    const mid = bricks[Math.floor(bricks.length / 2)]!;
    mid.kind = 'bomb';
    mid.hp = 1;
    mid.maxHp = 1;
    mid.color = '#EF4444';
  }
  return bricks;
}
