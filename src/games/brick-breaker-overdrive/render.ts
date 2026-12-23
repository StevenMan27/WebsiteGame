import type { BrickGameState, PowerUpKind } from './engine';
import { brickRect } from './engine';

export const PU_BADGE: Record<PowerUpKind, { label: string; color: string }> = {
  multi: { label: 'x3', color: '#38BDF8' },
  wide: { label: 'W+', color: '#4ADE80' },
  slow: { label: 'SL', color: '#FACC15' },
  life: { label: '+1', color: '#F472B6' },
};

function drawBricks(ctx: CanvasRenderingContext2D, st: BrickGameState): void {
  for (const b of st.bricks) {
    const r = brickRect(st, b);
    ctx.fillStyle = b.color;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = b.kind === 'bomb' ? '#FEF08A' : '#0F172A';
    ctx.lineWidth = b.kind === 'steel' ? 2.5 : 1.5;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    if (b.kind === 'steel' && b.hp > 0) {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(b.hp), r.x + r.w / 2, r.y + r.h / 2 + 3.5);
    } else if (b.kind === 'bomb') {
      ctx.fillStyle = '#FEF08A';
      ctx.font = '800 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('!', r.x + r.w / 2, r.y + r.h / 2 + 3.5);
    }
  }
}

function drawPowerUps(ctx: CanvasRenderingContext2D, st: BrickGameState): void {
  for (const p of st.powerUps) {
    const badge = PU_BADGE[p.kind];
    ctx.fillStyle = badge.color;
    ctx.fillRect(p.x - 14, p.y - 9, 28, 18);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.strokeRect(p.x - 14, p.y - 9, 28, 18);
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(badge.label, p.x, p.y + 3.5);
  }
}

function drawPaddle(ctx: CanvasRenderingContext2D, st: BrickGameState): void {
  ctx.fillStyle = st.wideTimer > 0 ? '#4ADE80' : '#2563EB';
  ctx.fillRect(st.paddleX, st.height - 28, st.paddleW, st.paddleH);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.strokeRect(st.paddleX, st.height - 28, st.paddleW, st.paddleH);
}

function drawBalls(ctx: CanvasRenderingContext2D, st: BrickGameState, showTrails: boolean): void {
  for (const ball of st.balls) {
    if (showTrails) {
      ball.trail.forEach((pt, idx) => {
        const alpha = ((idx + 1) / (ball.trail.length + 2)) * 0.45;
        ctx.fillStyle = `rgba(56,189,248,${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, ball.r * 0.72, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function drawScene(
  ctx: CanvasRenderingContext2D,
  st: BrickGameState | null,
  reducedMotion: boolean
): void {
  if (!st) return;
  drawBricks(ctx, st);
  drawPowerUps(ctx, st);
  drawPaddle(ctx, st);
  drawBalls(ctx, st, !reducedMotion);
}
