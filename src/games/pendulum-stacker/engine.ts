export const BLOCK_HEIGHT = 24;
export const INITIAL_WIDTH = 180;
export const MIN_WIDTH = 6;
export const PERFECT_TOLERANCE = 4;
export const STREAK_WIDEN_STEP = 5;
export const WIDEN_AMOUNT = 10;

export interface StackBlock {
  x: number;
  w: number;
  y: number;
  color: string;
  flash: number;
}

export interface FallingPiece {
  x: number;
  y: number;
  w: number;
  vy: number;
  vx: number;
  rot: number;
  vrot: number;
  color: string;
}

export interface StackerState {
  phase: 'menu' | 'playing' | 'gameover';
  blocks: StackBlock[];
  movingX: number;
  movingW: number;
  movingDir: 1 | -1;
  movingSpeed: number;
  falling: FallingPiece[];
  score: number;
  streak: number;
  camY: number;
  targetCamY: number;
  lastDropMs: number;
}

const PALETTE: readonly string[] = [
  '#1E3A8A', '#1D4ED8', '#2563EB', '#3B82F6', '#0284C7', '#0EA5E9', '#06B6D4', '#14B8A6',
];

export function blockColor(level: number): string {
  return PALETTE[level % PALETTE.length] ?? '#2563EB';
}

export function createStacker(arenaWidth: number): StackerState {
  const baseX = (arenaWidth - INITIAL_WIDTH) / 2;
  return {
    phase: 'playing',
    blocks: [{ x: baseX, w: INITIAL_WIDTH, y: 0, color: blockColor(0), flash: 0 }],
    movingX: 20,
    movingW: INITIAL_WIDTH,
    movingDir: 1,
    movingSpeed: 195,
    falling: [],
    score: 0,
    streak: 0,
    camY: 0,
    targetCamY: 0,
    lastDropMs: 0,
  };
}

export interface DropOutcome {
  hit: boolean;
  perfect: boolean;
  widened: boolean;
  dropX: number;
  dropY: number;
}

export function dropBlock(state: StackerState, arenaWidth: number, nowMs: number): DropOutcome {
  const none: DropOutcome = { hit: false, perfect: false, widened: false, dropX: 0, dropY: 0 };
  if (state.phase !== 'playing') return none;
  if (nowMs - state.lastDropMs < 150) return none;
  state.lastDropMs = nowMs;

  const top = state.blocks[state.blocks.length - 1];
  if (!top) return none;
  const nextY = top.y + BLOCK_HEIGHT;
  const diff = state.movingX - top.x;

  if (Math.abs(diff) <= PERFECT_TOLERANCE) {
    state.streak += 1;
    let nextW = top.w;
    let nextX = top.x;
    let widened = false;
    if (state.streak % STREAK_WIDEN_STEP === 0 && nextW < INITIAL_WIDTH) {
      const grow = Math.min(WIDEN_AMOUNT, INITIAL_WIDTH - nextW);
      nextW += grow;
      nextX -= grow / 2;
      widened = true;
    }
    state.blocks.push({ x: nextX, w: nextW, y: nextY, color: blockColor(state.score + 1), flash: 1 });
    state.score += 1;
    state.movingW = nextW;
    state.movingSpeed = Math.min(460, 195 + state.score * 6.5);
    state.movingDir = state.score % 2 === 0 ? 1 : -1;
    state.movingX = state.movingDir === 1 ? 0 : Math.max(0, arenaWidth - nextW);
    state.targetCamY = Math.max(0, state.score - 5) * BLOCK_HEIGHT;
    return { hit: true, perfect: true, widened, dropX: nextX + nextW / 2, dropY: nextY };
  }

  const left = Math.max(state.movingX, top.x);
  const right = Math.min(state.movingX + state.movingW, top.x + top.w);
  const overlap = right - left;

  if (overlap < MIN_WIDTH) {
    state.falling.push({
      x: state.movingX,
      y: nextY,
      w: state.movingW,
      vy: 0,
      vx: state.movingDir * 35,
      rot: 0,
      vrot: state.movingDir * 1.4,
      color: blockColor(state.score + 1),
    });
    state.phase = 'gameover';
    return { hit: false, perfect: false, widened: false, dropX: state.movingX + state.movingW / 2, dropY: nextY };
  }

  state.streak = 0;
  const cutW = state.movingW - overlap;
  const cutX = diff > 0 ? right : state.movingX;
  state.falling.push({
    x: cutX,
    y: nextY,
    w: cutW,
    vy: 0,
    vx: diff > 0 ? 45 : -45,
    rot: 0,
    vrot: diff > 0 ? 2.1 : -2.1,
    color: blockColor(state.score + 1),
  });

  state.blocks.push({ x: left, w: overlap, y: nextY, color: blockColor(state.score + 1), flash: 0.35 });
  state.score += 1;
  state.movingW = overlap;
  state.movingSpeed = Math.min(460, 195 + state.score * 6.5);
  state.movingDir = state.score % 2 === 0 ? 1 : -1;
  state.movingX = state.movingDir === 1 ? 0 : Math.max(0, arenaWidth - overlap);
  state.targetCamY = Math.max(0, state.score - 5) * BLOCK_HEIGHT;
  return { hit: true, perfect: false, widened: false, dropX: left + overlap / 2, dropY: nextY };
}

export function stepStacker(state: StackerState, dt: number, arenaWidth: number): void {
  if (state.phase === 'playing') {
    state.movingX += state.movingDir * state.movingSpeed * dt;
    const maxX = Math.max(0, arenaWidth - state.movingW);
    if (state.movingX <= 0) {
      state.movingX = 0;
      state.movingDir = 1;
    } else if (state.movingX >= maxX) {
      state.movingX = maxX;
      state.movingDir = -1;
    }
  }
  for (const b of state.blocks) {
    if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 3.5);
  }
  for (const f of state.falling) {
    f.vy -= 920 * dt;
    f.y += f.vy * dt;
    f.x += f.vx * dt;
    f.rot += f.vrot * dt;
  }
  state.falling = state.falling.filter((f) => f.y > state.camY - 260);
}
