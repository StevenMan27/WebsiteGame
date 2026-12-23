import { seededRandom } from '../../engine/mathUtils';

export type NodeKind = 'enemy' | 'elite' | 'campfire' | 'shop' | 'event' | 'boss';

export interface SpireNode {
  id: string;
  act: 1 | 2 | 3;
  row: number; // 0..6 per act
  col: number; // 0..2
  kind: NodeKind;
  nextIds: string[];
}

export const NODE_LABELS: Record<NodeKind, { label: string; color: string }> = {
  enemy: { label: 'Musuh', color: '#EF4444' },
  elite: { label: 'Elite', color: '#F59E0B' },
  campfire: { label: 'Api Unggun', color: '#FB923C' },
  shop: { label: 'Toko', color: '#EAB308' },
  event: { label: 'Event', color: '#38BDF8' },
  boss: { label: 'BOSS ACT', color: '#A855F7' },
};

function pickRowKind(row: number, col: number, rand: () => number): NodeKind {
  if (row === 0) return 'enemy';
  if (row === 5) return 'campfire';
  if (row === 6) return 'boss';
  if (row === 3 && col === 1) return 'elite';
  const roll = rand();
  if (roll < 0.44) return 'enemy';
  if (roll < 0.6) return 'event';
  if (roll < 0.74) return 'shop';
  if (roll < 0.88) return 'campfire';
  return 'elite';
}

// 3 Acts x 15 nodes (rows 0..4 have 2-3 branches, row 5 campfire, row 6 boss) = 45 nodes total.
export function generateActMap(act: 1 | 2 | 3, seed: number): SpireNode[] {
  const rand = seededRandom((seed ^ Math.imul(act, 19349663)) >>> 0);
  const rowCols: readonly (readonly number[])[] = [
    [0, 2],       // 2
    [0, 1, 2],    // 3
    [0, 2],       // 2
    [0, 1, 2],    // 3
    [0, 1, 2],    // 3
    [1],          // 1 (campfire before boss)
    [1],          // 1 (boss)
  ]; // total = 15 nodes per Act!

  const rows: SpireNode[][] = [];
  for (let r = 0; r < rowCols.length; r += 1) {
    const cols = rowCols[r] ?? [1];
    const rowNodes: SpireNode[] = cols.map((col) => ({
      id: `a${act}_r${r}_c${col}`,
      act,
      row: r,
      col,
      kind: pickRowKind(r, col, rand),
      nextIds: [],
    }));
    rows.push(rowNodes);
  }

  // Wire forward edges so every node connects cleanly to at least 1 node on next row.
  for (let r = 0; r < rows.length - 1; r += 1) {
    const currRow = rows[r] ?? [];
    const nextRow = rows[r + 1] ?? [];
    for (const node of currRow) {
      const nearest = nextRow.filter((n) => Math.abs(n.col - node.col) <= 1);
      const targets = nearest.length > 0 ? nearest : nextRow;
      node.nextIds = targets.map((t) => t.id);
    }
  }

  return rows.flat();
}

export function generateFullSpireMap(seed: number): SpireNode[] {
  return [
    ...generateActMap(1, seed),
    ...generateActMap(2, seed),
    ...generateActMap(3, seed),
  ];
}
