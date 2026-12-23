import { useRef } from 'react';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';

interface Props {
  getAnalyser: () => AnalyserNode | null;
}

export function OscilloscopeCanvas({ getAnalyser }: Props) {
  const { canvasRef, metrics, getContext, clear } = useCanvas();
  const dataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  useGameLoop(() => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    const w = metrics.width;
    const h = metrics.height;
    clear('#070B14');

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const analyser = getAnalyser();
    if (!analyser) {
      ctx.strokeStyle = '#4ADE80';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
      return;
    }

    if (!dataRef.current || dataRef.current.length !== analyser.fftSize) {
      dataRef.current = new Uint8Array(new ArrayBuffer(analyser.fftSize));
    }
    analyser.getByteTimeDomainData(dataRef.current);

    ctx.strokeStyle = '#4ADE80';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const slice = w / dataRef.current.length;
    for (let i = 0; i < dataRef.current.length; i++) {
      const v = (dataRef.current[i] ?? 128) / 128;
      const y = (v * h) / 2;
      const x = i * slice;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });

  return (
    <canvas
      ref={canvasRef}
      className="block h-44 w-full border border-[var(--border)] bg-[#070B14] shadow-[var(--shadow-md)]"
      role="img"
      aria-label="Layar osiloskop"
    />
  );
}
