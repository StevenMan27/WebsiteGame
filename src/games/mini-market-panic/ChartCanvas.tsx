import { useEffect, useRef } from 'react';
import { useCanvas } from '../../engine/useCanvas';

interface Props {
  history: readonly number[];
  avgCost: number;
  lots: number;
  flash: 'buy' | 'sell' | null;
}

export function ChartCanvas({ history, avgCost, lots, flash }: Props) {
  const { canvasRef, metrics, getContext, clear } = useCanvas();
  const flashRef = useRef<'buy' | 'sell' | null>(null);

  useEffect(() => {
    flashRef.current = flash;
  }, [flash]);

  useEffect(() => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0 || history.length < 2) return;
    const w = metrics.width;
    const h = metrics.height;
    const padX = 16;
    const padTop = 18;
    const padBot = 24;
    const chartW = Math.max(10, w - padX * 2);
    const chartH = Math.max(10, h - padTop - padBot);

    const last = history[history.length - 1] ?? 0;
    const first = history[0] ?? last;
    const isUp = last >= first;
    const lineColor = isUp ? '#4ADE80' : '#F87171';

    let min = Math.min(...history);
    let max = Math.max(...history);
    if (lots > 0 && avgCost > 0) {
      min = Math.min(min, avgCost);
      max = Math.max(max, avgCost);
    }
    const spread = Math.max(100, max - min);
    min -= spread * 0.12;
    max += spread * 0.12;

    const toY = (val: number): number => padTop + chartH - ((val - min) / (max - min)) * chartH;
    const toX = (i: number): number => padX + (i / (history.length - 1)) * chartW;

    clear('#0B1120');

    if (flashRef.current) {
      ctx.fillStyle = flashRef.current === 'buy' ? 'rgba(74,222,128,0.12)' : 'rgba(248,113,113,0.12)';
      ctx.fillRect(0, 0, w, h);
    }

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padTop + (i / 4) * chartH;
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(w - padX, y);
      ctx.stroke();
    }

    ctx.beginPath();
    history.forEach((v, i) => {
      const x = toX(i);
      const y = toY(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.lineTo(toX(history.length - 1), h - padBot);
    ctx.lineTo(toX(0), h - padBot);
    ctx.closePath();
    ctx.fillStyle = isUp ? 'rgba(74,222,128,0.14)' : 'rgba(248,113,113,0.14)';
    ctx.fill();

    if (lots > 0 && avgCost > 0) {
      const ay = toY(avgCost);
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = '#60A5FA';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(padX, ay);
      ctx.lineTo(w - padX, ay);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#60A5FA';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText(`AVG ${Math.round(avgCost).toLocaleString('id-ID')}`, padX + 4, Math.max(12, ay - 5));
    }

    const lx = toX(history.length - 1);
    const ly = toY(last);
    ctx.fillStyle = lineColor;
    ctx.beginPath();
    ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }, [avgCost, clear, getContext, history, lots, metrics.height, metrics.width]);

  return (
    <canvas
      ref={canvasRef}
      className="block h-[260px] w-full border-2 border-[var(--border)] bg-[#0B1120] shadow-[4px_4px_0px_var(--shadow)] sm:h-[300px]"
      aria-label="Grafik harga saham live"
    />
  );
}
