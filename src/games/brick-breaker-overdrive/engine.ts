import { GRID_COLS, buildStageBricks } from './stages';
import type { Brick } from './stages';

export type PowerUpKind = 'multi' | 'wide' | 'slow' | 'life';

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  trail: { x: number; y: number }[];
}

export interface PowerUp {
  x: number;
  y: number;
  vy: number;
  kind: PowerUpKind;
}

export interface BrickGameState {
  width: number;
  height: number;
  stage: number;
  score: number;
  lives: number;
  combo: number;
  paddleX: number;
  paddleW: number;
  paddleH: number;
  wideTimer: number;
  slowTimer: number;
  balls: Ball[];
  bricks: Brick[];
  powerUps: PowerUp[];
  brickTop: number;
  brickH: number;
  brickGap: number;
}

export interface StepEvents {
  hits: { x: number; y: number; color: string; bomb: boolean }[];
  caught: PowerUpKind[];
  lostLife: boolean;
  stageClear: boolean;
  gameOver: boolean;
}

const POWER_KINDS: readonly PowerUpKind[] = ['multi', 'wide', 'slow', 'life'];

export function brickRect(st: BrickGameState, b: Brick): { x: number; y: number; w: number; h: number } {
  const padX = 12;
  const usableW = st.width - padX * 2;
  const cellW = (usableW - st.brickGap * (GRID_COLS - 1)) / GRID_COLS;
  return {
    x: padX + b.col * (cellW + st.brickGap),
    y: st.brickTop + b.row * (st.brickH + st.brickGap),
    w: cellW,
    h: st.brickH,
  };
}

function normalizeVy(ball: Ball, speed: number): void {
  const mag = Math.hypot(ball.vx, ball.vy) || 1;
  let vx = (ball.vx / mag) * speed;
  let vy = (ball.vy / mag) * speed;
  const minVy = speed * 0.25;
  if (Math.abs(vy) < minVy) {
    const signY = vy >= 0 ? 1 : -1;
    const signX = vx >= 0 ? 1 : -1;
    vy = signY * minVy;
    vx = signX * Math.sqrt(Math.max(0, speed * speed - vy * vy));
  }
  ball.vx = vx;
  ball.vy = vy;
}

export function spawnBall(st: BrickGameState): Ball {
  const speed = 290 + Math.min(130, (st.stage - 1) * 8);
  const angle = (-60 - Math.random() * 60) * (Math.PI / 180);
  const ball: Ball = {
    x: st.paddleX + st.paddleW / 2,
    y: st.height - 46,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    r: 7,
    trail: [],
  };
  normalizeVy(ball, speed);
  return ball;
}

export function createBrickGame(width: number, height: number, stage = 1): BrickGameState {
  const paddleW = Math.min(118, Math.max(82, width * 0.22));
  const st: BrickGameState = {
    width,
    height,
    stage,
    score: 0,
    lives: 3,
    combo: 0,
    paddleX: (width - paddleW) / 2,
    paddleW,
    paddleH: 13,
    wideTimer: 0,
    slowTimer: 0,
    balls: [],
    bricks: buildStageBricks(stage),
    powerUps: [],
    brickTop: 42,
    brickH: 20,
    brickGap: 4,
  };
  st.balls.push(spawnBall(st));
  return st;
}

function maybeSpawnPowerUp(st: BrickGameState, x: number, y: number): void {
  if (Math.random() > 0.19) return;
  const kind = POWER_KINDS[Math.floor(Math.random() * POWER_KINDS.length)] ?? 'wide';
  st.powerUps.push({ x, y, vy: 120, kind });
}

function destroyBrick(st: BrickGameState, target: Brick, events: StepEvents): void {
  const queue: Brick[] = [target];
  const seen = new Set<number>([target.id]);
  while (queue.length > 0) {
    const b = queue.shift()!;
    const rect = brickRect(st, b);
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    st.bricks = st.bricks.filter((it) => it.id !== b.id);
    st.combo += 1;
    st.score += (b.kind === 'bomb' ? 35 : b.kind === 'steel' ? 25 : 10) * Math.min(8, Math.max(1, st.combo));
    events.hits.push({ x: cx, y: cy, color: b.color, bomb: b.kind === 'bomb' });
    maybeSpawnPowerUp(st, cx, cy);
    if (b.kind === 'bomb') {
      for (const other of [...st.bricks]) {
        if (seen.has(other.id)) continue;
        if (Math.abs(other.row - b.row) <= 1 && Math.abs(other.col - b.col) <= 1) {
          seen.add(other.id);
          queue.push(other);
        }
      }
    }
  }
}

export function stepBrickGame(st: BrickGameState, dt: number): StepEvents {
  const events: StepEvents = { hits: [], caught: [], lostLife: false, stageClear: false, gameOver: false };
  const basePaddleW = Math.min(118, Math.max(82, st.width * 0.22));
  if (st.wideTimer > 0) {
    st.wideTimer = Math.max(0, st.wideTimer - dt);
    st.paddleW = Math.min(st.width * 0.44, basePaddleW * 1.48);
  } else {
    st.paddleW = basePaddleW;
  }
  st.paddleX = Math.max(0, Math.min(st.width - st.paddleW, st.paddleX));
  if (st.slowTimer > 0) st.slowTimer = Math.max(0, st.slowTimer - dt);

  const speedScale = st.slowTimer > 0 ? 0.68 : 1;
  const subDt = (dt * speedScale) / 2;
  const paddleY = st.height - 28;
  const targetSpeed = (290 + Math.min(130, (st.stage - 1) * 8)) * speedScale;

  // 2x sub-step anti-tunneling
  for (let sub = 0; sub < 2; sub++) {
    for (const ball of st.balls) {
      ball.x += ball.vx * subDt;
      ball.y += ball.vy * subDt;
      if (ball.x - ball.r < 0) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); }
      if (ball.x + ball.r > st.width) { ball.x = st.width - ball.r; ball.vx = -Math.abs(ball.vx); }
      if (ball.y - ball.r < 0) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); }

      if (
        ball.vy > 0 &&
        ball.y + ball.r >= paddleY &&
        ball.y - ball.r <= paddleY + st.paddleH &&
        ball.x >= st.paddleX - ball.r &&
        ball.x <= st.paddleX + st.paddleW + ball.r
      ) {
        const hitNorm = ((ball.x - (st.paddleX + st.paddleW / 2)) / (st.paddleW / 2));
        const clamped = Math.max(-0.9, Math.min(0.9, hitNorm));
        const ang = (-Math.PI / 2) + clamped * (Math.PI * 0.36);
        ball.vx = Math.cos(ang) * targetSpeed;
        ball.vy = Math.sin(ang) * targetSpeed;
        ball.y = paddleY - ball.r;
        st.combo = 0;
        normalizeVy(ball, targetSpeed);
      }

      for (const b of [...st.bricks]) {
        const r = brickRect(st, b);
        if (ball.x + ball.r < r.x || ball.x - ball.r > r.x + r.w || ball.y + ball.r < r.y || ball.y - ball.r > r.y + r.h) {
          continue;
        }
        const ox = Math.min(ball.x + ball.r - r.x, r.x + r.w - (ball.x - ball.r));
        const oy = Math.min(ball.y + ball.r - r.y, r.y + r.h - (ball.y - ball.r));
        if (ox < oy) ball.vx *= -1;
        else ball.vy *= -1;
        normalizeVy(ball, targetSpeed);

        b.hp -= 1;
        if (b.hp <= 0) {
          destroyBrick(st, b, events);
        } else {
          events.hits.push({ x: r.x + r.w / 2, y: r.y + r.h / 2, color: '#CBD5E1', bomb: false });
        }
        break;
      }
    }
  }

  for (const ball of st.balls) {
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 7) ball.trail.shift();
  }

  st.balls = st.balls.filter((b) => b.y - b.r < st.height + 16);

  // Power-ups fall
  st.powerUps = st.powerUps.filter((p) => {
    p.y += p.vy * dt;
    if (p.y >= paddleY - 6 && p.y <= paddleY + st.paddleH + 8 && p.x >= st.paddleX && p.x <= st.paddleX + st.paddleW) {
      events.caught.push(p.kind);
      if (p.kind === 'wide') st.wideTimer = 10;
      else if (p.kind === 'slow') st.slowTimer = 8;
      else if (p.kind === 'life') st.lives = Math.min(5, st.lives + 1);
      else if (p.kind === 'multi' && st.balls.length < 6) {
        const extra = spawnBall(st);
        const extra2 = spawnBall(st);
        st.balls.push(extra, extra2);
      }
      return false;
    }
    return p.y < st.height + 24;
  });

  if (st.bricks.length === 0) {
    events.stageClear = true;
    st.stage += 1;
    st.bricks = buildStageBricks(st.stage);
    st.powerUps = [];
    st.balls = [spawnBall(st)];
    return events;
  }

  if (st.balls.length === 0) {
    st.lives -= 1;
    st.combo = 0;
    events.lostLife = true;
    if (st.lives <= 0) {
      events.gameOver = true;
    } else {
      st.balls = [spawnBall(st)];
    }
  }
  return events;
}
