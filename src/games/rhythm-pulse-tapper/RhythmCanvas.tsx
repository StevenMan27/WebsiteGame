import { useCallback, useEffect, useRef } from 'react';
import type { PointerEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { FloatingTextPool, ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { RhythmAudioScheduler } from './audioScheduler';
import { LANE_COLORS, LANE_KEYS } from './tracks';
import type { RhythmTrack } from './tracks';

export interface RhythmSummary {
  score: number;
  accuracy: number;
  maxCombo: number;
  perfect: number;
  good: number;
  miss: number;
}

interface Props {
  track: RhythmTrack;
  onHud: (score: number, combo: number, progress: number) => void;
  onFinish: (summary: RhythmSummary) => void;
}

const APPROACH_SEC = 1.1;
const PERFECT_MS = 45;
const GOOD_MS = 105;

function emptyStats() {
  return { score: 0, combo: 0, maxCombo: 0, perfect: 0, good: 0, miss: 0, pulse: 0 };
}

export function RhythmCanvas({ track, onHud, onFinish }: Props) {
  const { reducedMotion, soundMuted } = useAppContext();
  const { canvasRef, metrics, getContext, clear } = useCanvas({ touchNone: true });
  const schedRef = useRef<RhythmAudioScheduler>(new RhythmAudioScheduler());
  const poolRef = useRef<ParticlePool>(new ParticlePool());
  const floatRef = useRef<FloatingTextPool>(new FloatingTextPool());
  const judgedRef = useRef<Set<number>>(new Set());
  const statsRef = useRef(emptyStats());
  const finishedRef = useRef<boolean>(false);
  const hudTickRef = useRef<number>(0);
  const activePointerRef = useRef<number | null>(null);

  useEffect(() => {
    schedRef.current.setMuted(soundMuted);
  }, [soundMuted]);

  useEffect(() => {
    judgedRef.current = new Set();
    statsRef.current = emptyStats();
    finishedRef.current = false;
    poolRef.current.clear();
    floatRef.current.clear();
    schedRef.current.start(track, soundMuted, () => {
      statsRef.current.pulse = 1;
    });
    return () => {
      schedRef.current.stop();
      poolRef.current.clear();
      floatRef.current.clear();
    };
  }, [track, soundMuted]);

  const laneCenter = useCallback((lane: number) => ({
    x: ((lane + 0.5) / 4) * metrics.width,
    y: metrics.height * 0.62,
  }), [metrics.height, metrics.width]);

  const triggerLane = useCallback((lane: number) => {
    if (finishedRef.current) return;
    const now = schedRef.current.getSongTime();
    let bestNote = null;
    let bestAbsMs = Infinity;
    for (const note of track.notes) {
      if (note.lane !== lane || judgedRef.current.has(note.id)) continue;
      const diffMs = Math.abs(now - note.timeSec) * 1000;
      if (diffMs < bestAbsMs) {
        bestAbsMs = diffMs;
        bestNote = note;
      }
    }
    const { x, y } = laneCenter(lane);
    if (!bestNote || bestAbsMs > GOOD_MS + 40) return;

    judgedRef.current.add(bestNote.id);
    const st = statsRef.current;
    if (bestAbsMs <= PERFECT_MS) {
      st.perfect += 1;
      st.combo += 1;
      st.score += 300 + st.combo * 10;
      schedRef.current.playHit('perfect');
      if (!reducedMotion) {
        poolRef.current.rippleRing(x, y, '#4ADE80', 64);
        poolRef.current.sparkImpact(x, y, '#4ADE80', 10);
        floatRef.current.spawn('PERFECT!', x, y - 48, '#4ADE80', 16);
      }
    } else if (bestAbsMs <= GOOD_MS) {
      st.good += 1;
      st.combo += 1;
      st.score += 150 + st.combo * 5;
      schedRef.current.playHit('good');
      if (!reducedMotion) {
        poolRef.current.rippleRing(x, y, '#FACC15', 52);
        floatRef.current.spawn('GOOD', x, y - 48, '#FACC15', 14);
      }
    } else {
      st.miss += 1;
      st.combo = 0;
      if (!reducedMotion) floatRef.current.spawn('MISS', x, y - 48, '#F87171', 14);
    }
    if (st.combo > st.maxCombo) st.maxCombo = st.combo;
  }, [laneCenter, reducedMotion, track.notes]);

  useEffect(() => {
    const keyMap: Record<string, number> = { d: 0, f: 1, j: 2, k: 3 };
    const onDown = (e: KeyboardEvent): void => {
      if (e.repeat) return;
      const lane = keyMap[e.key.toLowerCase()];
      if (lane !== undefined) triggerLane(lane);
    };
    window.addEventListener('keydown', onDown);
    return () => window.removeEventListener('keydown', onDown);
  }, [triggerLane]);

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (activePointerRef.current !== null) return;
    activePointerRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Pointer capture can fail if the pointer already ended.
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const lane = Math.max(0, Math.min(3, Math.floor(((e.clientX - rect.left) / Math.max(1, rect.width)) * 4)));
    triggerLane(lane);
  };

  const releasePointer = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (activePointerRef.current !== e.pointerId) return;
    activePointerRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  useGameLoop((dt) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    const w = metrics.width;
    const h = metrics.height;
    const songTime = schedRef.current.getSongTime();
    const st = statsRef.current;

    // Auto-miss notes passed window
    for (const note of track.notes) {
      if (judgedRef.current.has(note.id)) continue;
      if ((songTime - note.timeSec) * 1000 > GOOD_MS) {
        judgedRef.current.add(note.id);
        st.miss += 1;
        st.combo = 0;
        const { x, y } = laneCenter(note.lane);
        if (!reducedMotion) floatRef.current.spawn('MISS', x, y - 44, '#F87171', 13);
      }
    }

    if (!finishedRef.current && songTime >= track.durationSec) {
      finishedRef.current = true;
      schedRef.current.stop();
      const total = Math.max(1, st.perfect + st.good + st.miss);
      const accuracy = Math.round(((st.perfect + st.good * 0.55) / total) * 1000) / 10;
      onFinish({ score: st.score, accuracy, maxCombo: st.maxCombo, perfect: st.perfect, good: st.good, miss: st.miss });
      return;
    }

    hudTickRef.current += dt;
    if (hudTickRef.current >= 0.1) {
      hudTickRef.current = 0;
      onHud(st.score, st.combo, Math.max(0, Math.min(1, songTime / track.durationSec)));
    }

    st.pulse = Math.max(0, st.pulse - dt * 5);
    const bgAlpha = reducedMotion ? 0 : st.pulse * 0.08;
    clear('#070B14');
    if (bgAlpha > 0) {
      ctx.fillStyle = `rgba(37,99,235,${bgAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // 4 Lane receptors
    for (let lane = 0; lane < 4; lane++) {
      const { x, y } = laneCenter(lane);
      ctx.strokeStyle = 'rgba(148,163,184,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();

      ctx.strokeStyle = LANE_COLORS[lane] ?? '#38BDF8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y, 30, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#E2E8F0';
      ctx.font = '800 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(LANE_KEYS[lane] ?? '', x, y + 6);
    }

    // Approaching concentric rings synced to AudioContext.currentTime
    for (const note of track.notes) {
      if (judgedRef.current.has(note.id)) continue;
      const dtNote = note.timeSec - songTime;
      if (dtNote < -0.1 || dtNote > APPROACH_SEC) continue;
      const frac = Math.max(0, dtNote / APPROACH_SEC);
      const { x, y } = laneCenter(note.lane);
      const ringR = 30 + frac * 62;
      ctx.strokeStyle = LANE_COLORS[note.lane] ?? '#38BDF8';
      ctx.globalAlpha = 1 - frac * 0.65;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(x, y, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    poolRef.current.update(dt);
    floatRef.current.update(dt);
    poolRef.current.render(ctx);
    floatRef.current.render(ctx);
  });

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={onPointerDown}
      onPointerUp={releasePointer}
      onPointerCancel={releasePointer}
      onLostPointerCapture={() => { activePointerRef.current = null; }}
      className="block h-[360px] min-h-[44px] w-full min-w-[44px] cursor-pointer touch-manipulation select-none border border-[var(--border)] bg-[#070B14] shadow-[var(--shadow-md)]"
      style={{ touchAction: 'none' }}
      aria-label="Arena ketukan ritme. Ketuk salah satu dari 4 jalur atau tekan tombol D, F, J, K."
      role="application"
    />
  );
}
