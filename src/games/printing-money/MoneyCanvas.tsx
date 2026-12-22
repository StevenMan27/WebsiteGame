import { useEffect, useRef } from 'react';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import type { BillScale } from './data';

interface BillParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  life: number;
  maxLife: number;
}

interface MoneyCanvasProps {
  idrPerSecond: number;
  billScale: BillScale;
  profileAccent: string;
  paused: boolean;
  reducedMotion: boolean;
  resetSignal: number;
}

const MAX_BILLS = 80;

export function MoneyCanvas({
  idrPerSecond,
  billScale,
  profileAccent,
  paused,
  reducedMotion,
  resetSignal,
}: MoneyCanvasProps) {
  const { canvasRef, metrics, getContext } = useCanvas();
  const billsRef = useRef<BillParticle[]>([]);
  const spawnAccRef = useRef<number>(0);
  const gearAngleRef = useRef<number>(0);

  useEffect(() => {
    billsRef.current = [];
    spawnAccRef.current = 0;
  }, [resetSignal]);

  useGameLoop(
    (dt) => {
      const ctx = getContext();
      const { width, height } = metrics;
      if (!ctx || width <= 0 || height <= 0) return;

      const pressX = Math.max(24, Math.min(72, width * 0.08));
      const pressW = 108;
      const pressH = 104;
      const pressY = height * 0.5 - pressH * 0.5;
      const nozzleX = pressX + pressW + 2;
      const nozzleY = pressY + pressH * 0.5;

      const rawRate = idrPerSecond / billScale.valueIdr;
      const billsPerSec = Math.max(0.6, Math.min(34, rawRate * 6));

      if (!paused) {
        gearAngleRef.current += dt * Math.min(10, 1.5 + Math.log10(Math.max(1, idrPerSecond)) * 0.9);
        spawnAccRef.current += dt * billsPerSec;
        while (spawnAccRef.current >= 1) {
          spawnAccRef.current -= 1;
          if (billsRef.current.length >= MAX_BILLS) {
            billsRef.current.shift();
          }
          billsRef.current.push({
            x: nozzleX,
            y: nozzleY - 12 + (Math.random() - 0.5) * 14,
            vx: 190 + Math.random() * 190 + Math.min(180, width * 0.25),
            vy: -130 - Math.random() * 90,
            rot: (Math.random() - 0.5) * 0.4,
            vRot: (Math.random() - 0.5) * 5.2,
            life: 0,
            maxLife: 1.5 + Math.random() * 0.9,
          });
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Subtle grid backdrop
      ctx.strokeStyle = 'rgba(148,163,184,0.18)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < width; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy < height; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Update & draw bills
      const alive: BillParticle[] = [];
      for (const b of billsRef.current) {
        if (!paused) {
          b.life += dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.vy += 320 * dt;
          b.rot += b.vRot * dt;
        }
        if (b.life >= b.maxLife || b.x > width + 80 || b.y > height + 60) continue;
        alive.push(b);

        const alpha = Math.max(0, 1 - Math.max(0, (b.life - b.maxLife * 0.65) / (b.maxLife * 0.35)));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(b.x, b.y);
        ctx.rotate(reducedMotion ? 0 : b.rot);
        ctx.fillStyle = billScale.color;
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.fillRect(-26, -12, 52, 24);
        ctx.strokeRect(-26, -12, 52, 24);
        ctx.fillStyle = '#0F172A';
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(billScale.label, 0, 0.5);
        ctx.restore();
      }
      billsRef.current = alive;

      // Printing press body
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(pressX + 5, pressY + 5, pressW, pressH);
      ctx.fillStyle = profileAccent;
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3;
      ctx.fillRect(pressX, pressY, pressW, pressH);
      ctx.strokeRect(pressX, pressY, pressW, pressH);

      // Nozzle
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(pressX + pressW - 4, nozzleY - 18, 18, 36);
      ctx.fillStyle = billScale.color;
      ctx.fillRect(pressX + pressW + 1, nozzleY - 10, 12, 20);

      // Screen badge
      ctx.fillStyle = '#0B1120';
      ctx.fillRect(pressX + 12, pressY + 12, pressW - 24, 24);
      ctx.fillStyle = '#34D399';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(paused ? 'PAUSE' : 'LIVE', pressX + pressW * 0.5, pressY + 24);

      // Rotating gear
      ctx.save();
      ctx.translate(pressX + pressW * 0.45, pressY + pressH * 0.68);
      ctx.rotate(reducedMotion ? 0 : gearAngleRef.current);
      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(18, 0);
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 18);
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    { paused: false },
  );

  return (
    <div className="h-[220px] w-full overflow-hidden rounded-xl border-2 border-[var(--border)] bg-[#0B1120] sm:h-[248px]">
      <canvas ref={canvasRef} className="block h-full w-full" aria-label="Animasi mesin cetak uang" />
    </div>
  );
}
