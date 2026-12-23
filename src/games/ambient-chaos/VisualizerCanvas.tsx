import { useRef } from 'react';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';

interface Props {
  getAnalyser: () => AnalyserNode | null;
  activeCount: number;
  reducedMotion: boolean;
}

const BARS = 32;
const STATIC_HEIGHTS = [0.18, 0.3, 0.24, 0.42, 0.36, 0.5, 0.44, 0.62, 0.54, 0.7, 0.6, 0.78, 0.66, 0.72, 0.58, 0.64, 0.5, 0.56, 0.44, 0.5, 0.38, 0.46, 0.34, 0.42, 0.3, 0.36, 0.24, 0.3, 0.22, 0.2, 0.16, 0.14];

export function VisualizerCanvas({ getAnalyser, activeCount, reducedMotion }: Props) {
  const { canvasRef, metrics, getContext, clear } = useCanvas();
  const dataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  useGameLoop(() => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    const w = metrics.width;
    const h = metrics.height;
    clear('#0B1120');

    const bars = BARS;
    const bw = (w - 32) / bars;

    if (reducedMotion) {
      for (let i = 0; i < bars; i++) {
        const active = activeCount > 0;
        ctx.fillStyle = active ? '#2563EB' : '#1E293B';
        const bh = active ? Math.max(6, (STATIC_HEIGHTS[i] ?? 0.2) * (h - 24)) : 6;
        ctx.fillRect(16 + i * bw + 1, h - 10 - bh, Math.max(2, bw - 3), bh);
      }
      return;
    }

    const analyser = getAnalyser();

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
      className="block h-28 w-full border border-[var(--border)] bg-[#0B1120] shadow-[var(--shadow-md)]"
      aria-label="Visualisasi spektrum audio"
    />
  );
}
