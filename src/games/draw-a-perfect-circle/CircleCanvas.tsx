import { useCallback, useEffect, useRef } from 'react';
import type { PointerEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { CircleStroke, accuracyToColor } from './engine';
import type { CircleEvaluation } from './engine';

interface Props {
  onLiveScore: (score: number, drawing: boolean) => void;
  onResult: (evaluation: CircleEvaluation) => void;
  bestScore: number;
}

export function CircleCanvas({ onLiveScore, onResult, bestScore }: Props) {
  const { reducedMotion, soundMuted } = useAppContext();
  const { canvasRef, metrics, getContext, clear } = useCanvas();
  const strokeRef = useRef<CircleStroke>(new CircleStroke());
  const poolRef = useRef<ParticlePool>(new ParticlePool());
  const drawingRef = useRef<boolean>(false);
  const lastResultRef = useRef<CircleEvaluation | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const mutedRef = useRef<boolean>(soundMuted);
  const bestRef = useRef<number>(bestScore);

  useEffect(() => {
    mutedRef.current = soundMuted;
    if (soundMuted && gainRef.current && audioCtxRef.current) {
      gainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.02);
    }
  }, [soundMuted]);

  useEffect(() => {
    bestRef.current = bestScore;
  }, [bestScore]);

  const stopAudio = useCallback(() => {
    try {
      if (gainRef.current && audioCtxRef.current) {
        gainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.02);
      }
      if (oscRef.current) {
        oscRef.current.stop();
        oscRef.current.disconnect();
        oscRef.current = null;
      }
      if (gainRef.current) {
        gainRef.current.disconnect();
        gainRef.current = null;
      }
    } catch {
      // Ignore audio stop race on unmount.
    }
  }, []);

  const startAudio = useCallback(() => {
    if (mutedRef.current || typeof window === 'undefined') return;
    stopAudio();
    const AudioCtor = window.AudioContext;
    if (!AudioCtor) return;
    try {
      const ctx = audioCtxRef.current ?? new AudioCtor();
      audioCtxRef.current = ctx;
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 440;
      gain.gain.value = 0.025;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      oscRef.current = osc;
      gainRef.current = gain;
    } catch {
      // Ignore Web Audio init errors in restricted browsers.
    }
  }, [stopAudio]);

  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      poolRef.current.clear();
    };
  }, [stopAudio]);

  const getCenter = useCallback(() => ({
    cx: metrics.width / 2,
    cy: metrics.height / 2,
  }), [metrics.height, metrics.width]);

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const { cx, cy } = getCenter();
    strokeRef.current.reset();
    strokeRef.current.addPoint(x, y, cx, cy);
    lastResultRef.current = null;
    drawingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture error.
    }
    startAudio();
    onLiveScore(100, true);
  };

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (!drawingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const { cx, cy } = getCenter();
    const pt = strokeRef.current.addPoint(x, y, cx, cy);
    if (!pt) return;
    const live = strokeRef.current.getLiveScore();
    onLiveScore(live, true);
    if (oscRef.current && audioCtxRef.current && !mutedRef.current) {
      const freq = 220 + (live / 100) * 440;
      oscRef.current.frequency.setTargetAtTime(freq, audioCtxRef.current.currentTime, 0.03);
    }
    if (live > 95 && !reducedMotion && Math.random() < 0.35) {
      poolRef.current.sparkImpact(x, y, '#4ADE80', 2);
    }
  };

  const finishStroke = useCallback(() => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    stopAudio();
    const evaluation = strokeRef.current.evaluate();
    lastResultRef.current = evaluation;
    const { cx, cy } = getCenter();
    if (evaluation.valid && evaluation.score > bestRef.current && !reducedMotion) {
      poolRef.current.confettiBurst(cx, cy, 42);
    }
    onResult(evaluation);
  }, [getCenter, onResult, reducedMotion, stopAudio]);

  useGameLoop((dt) => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    const { cx, cy } = getCenter();
    clear('#070B14');

    // Subtle polar grid
    ctx.strokeStyle = 'rgba(148,163,184,0.08)';
    ctx.lineWidth = 1;
    [90, 160, 230].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Reference ring for completed stroke
    const done = lastResultRef.current;
    if (done && done.valid && done.avgRadius > 10) {
      ctx.save();
      ctx.setLineDash([7, 7]);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, done.avgRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Center glowing anchor dot
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24);
    glow.addColorStop(0, 'rgba(250,204,21,0.9)');
    glow.addColorStop(1, 'rgba(250,204,21,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();

    // Drawn stroke segments colored by error
    const pts = strokeRef.current.points;
    if (pts.length > 1) {
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1]!;
        const b = pts[i]!;
        ctx.strokeStyle = accuracyToColor(b.errorRatio);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    poolRef.current.update(dt);
    poolRef.current.render(ctx);
  });

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishStroke}
      onPointerCancel={finishStroke}
      className="block h-full w-full cursor-crosshair touch-none select-none"
      aria-label="Kanvas lingkaran sempurna"
    />
  );
}
