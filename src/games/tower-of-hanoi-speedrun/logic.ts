export type PegIndex = 0 | 1 | 2;
export type PegsState = [number[], number[], number[]];

export interface HanoiMove {
  readonly from: PegIndex;
  readonly to: PegIndex;
}

export const MIN_DISKS = 3;
export const MAX_DISKS = 8;
export const DISK_COUNTS = [3, 4, 5, 6, 7, 8] as const;

export const DISK_COLORS: readonly string[] = [
  '#F59E0B',
  '#EF4444',
  '#10B981',
  '#06B6D4',
  '#3B82F6',
  '#2563EB',
  '#4F46E5',
  '#1E3A8A',
];

export function createInitialPegs(diskCount: number): PegsState {
  const safeCount = Math.max(MIN_DISKS, Math.min(MAX_DISKS, Math.round(diskCount)));
  const first = Array.from({ length: safeCount }, (_, idx) => safeCount - idx);
  return [first, [], []];
}

export function getOptimalMoves(diskCount: number): number {
  return Math.pow(2, diskCount) - 1;
}

export function canMoveDisk(pegs: PegsState, from: PegIndex, to: PegIndex): boolean {
  if (from === to) return false;
  const source = pegs[from];
  const dest = pegs[to];
  const moving = source[source.length - 1];
  if (moving === undefined) return false;
  const destTop = dest[dest.length - 1];
  return destTop === undefined || moving < destTop;
}

export function applyDiskMove(pegs: PegsState, from: PegIndex, to: PegIndex): PegsState | null {
  if (!canMoveDisk(pegs, from, to)) return null;
  const next: PegsState = [[...pegs[0]], [...pegs[1]], [...pegs[2]]];
  const disk = next[from].pop();
  if (disk === undefined) return null;
  next[to].push(disk);
  return next;
}

export function isSolved(pegs: PegsState, diskCount: number): boolean {
  return pegs[2].length === diskCount;
}

export function buildAutoSolveMoves(diskCount: number): HanoiMove[] {
  const moves: HanoiMove[] = [];
  const solve = (n: number, from: PegIndex, aux: PegIndex, to: PegIndex) => {
    if (n <= 0) return;
    solve(n - 1, from, to, aux);
    moves.push({ from, to });
    solve(n - 1, aux, from, to);
  };
  solve(Math.max(MIN_DISKS, Math.min(MAX_DISKS, Math.round(diskCount))), 0, 1, 2);
  return moves;
}

export function formatSpeedrunMs(ms: number): string {
  const clamped = Math.max(0, ms);
  const totalSec = Math.floor(clamped / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const tenths = Math.floor((clamped % 1000) / 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function channelToLinear(value: number): number {
  const srgb = value / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

function hexLuminance(hex: string): number | null {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  const digits = match?.[1];
  if (!digits) return null;
  const value = Number.parseInt(digits, 16);
  const r = channelToLinear((value >> 16) & 255);
  const g = channelToLinear((value >> 8) & 255);
  const b = channelToLinear(value & 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Picks white or dark ink for a disk label so text contrast meets WCAG AA. */
export function getDiskTextColor(hexColor: string): string {
  const luminance = hexLuminance(hexColor);
  const darkLuminance = hexLuminance('#0F172A') ?? 0.0088;
  if (luminance === null) return '#FFFFFF';
  const lightContrast = 1.05 / (luminance + 0.05);
  const darkContrast = (luminance + 0.05) / (darkLuminance + 0.05);
  return lightContrast >= darkContrast ? '#FFFFFF' : '#0F172A';
}
