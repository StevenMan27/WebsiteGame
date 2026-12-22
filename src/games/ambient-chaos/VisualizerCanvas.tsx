import { useRef } from 'react';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';

interface Props {
  getAnalyser: () => AnalyserNode | null;
  activeCount: number;
}

export function VisualizerCanvas({ getAnalyser, activeCount }: Props) {
  const { canvasRef, metrics, getContext, clear } = useCanvas();
  const dataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  useGameLoop(() => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    const w = metrics.width;
    const h = metrics.height;
    clear('#0B1120');

    const analyser = getAnalyser();
    const bars = 32;
    const bw = (w - 32) / bars;

    if (analyser && activeCount > 0) {
      if (!dataRef.current || dataRef.current.length !== analyser.frequencyBinCount) {
        dataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      }
      analyser.getByteFrequencyData(dataRef.current);
      for (let i = 0; i < bars; i++) {
        const val = (dataRef.current[i] ?? 0) / 255;
        const bh = Math.max(4, val * (h - 24));
        ctx.fillStyle = i % 2 === 0 ? '#2563EB' : '#38BDF8';
        ctx.fillRect(16 + i * bw + 1, h - 10 - bh, Math.max(2, bw - 3), bh);
      }
    } else {
      for (let i = 0; i < bars; i++) {
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(16 + i * bw + 1, h - 16, Math.max(2, bw - 3), 6);
      }
    }
  });

  return (
    <canvas
      ref={canvasRef}
      className="block h-28 w-full border-2 border-[var(--border)] bg-[#0B1120] shadow-[4px_4px_0px_var(--shadow)]"
      aria-label="Visualisasi spektrum audio"
    />
  );
}
