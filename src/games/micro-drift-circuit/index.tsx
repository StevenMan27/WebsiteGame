import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { readStorageJson, updateBestScore, writeStorageJson } from '../../engine/useStorage';
import { TOTAL_LAPS, createCar, sampleGhost, stepCar, validateGhost } from './carPhysics';
import type { CarInput, CarState, GhostRecord, SkidMark } from './carPhysics';
import { DRIFT_TRACKS, WORLD_H, WORLD_W } from './tracks';

const SLUG = 'micro-drift-circuit';

export default function MicroDriftCircuit() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const { canvasRef, metrics, getContext, clear } = useCanvas();

  const [trackIdx, setTrackIdx] = useState<number>(0);
  const [hud, setHud] = useState({ lap: 1, elapsed: 0, speed: 0, bestLap: null as number | null });
  const [finishTimes, setFinishTimes] = useState<number[] | null>(null);
  const [isNewRecord, setIsNewRecord] = useState<boolean>(false);

  const track = DRIFT_TRACKS[trackIdx] ?? DRIFT_TRACKS[0]!;
  const ghostKey = `drift_ghost_${track.id}`;
  const carRef = useRef<CarState>(createCar(track, readStorageJson<GhostRecord | null>(ghostKey, null, validateGhost)));
  const skidsRef = useRef<SkidMark[]>([]);
  const poolRef = useRef<ParticlePool>(new ParticlePool());
  const inputRef = useRef<CarInput>({ up: false, down: false, left: false, right: false });
  const hudTickRef = useRef<number>(0);

  const loadTrack = useCallback((idx: number) => {
    const tr = DRIFT_TRACKS[idx] ?? DRIFT_TRACKS[0]!;
    setTrackIdx(idx);
    const saved = readStorageJson<GhostRecord | null>(`drift_ghost_${tr.id}`, null, validateGhost);
    carRef.current = createCar(tr, saved);
    skidsRef.current = [];
    poolRef.current.clear();
    setFinishTimes(null);
    setIsNewRecord(false);
    setHud({ lap: 1, elapsed: 0, speed: 0, bestLap: saved?.lapSec ?? null });
    sound.click();
  }, [sound]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent): void => {
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') { e.preventDefault(); inputRef.current.up = true; }
      if (k === 'arrowdown' || k === 's') { e.preventDefault(); inputRef.current.down = true; }
      if (k === 'arrowleft' || k === 'a') inputRef.current.left = true;
      if (k === 'arrowright' || k === 'd') inputRef.current.right = true;
    };
    const onUp = (e: KeyboardEvent): void => {
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') inputRef.current.up = false;
      if (k === 'arrowdown' || k === 's') inputRef.current.down = false;
      if (k === 'arrowleft' || k === 'a') inputRef.current.left = false;
      if (k === 'arrowright' || k === 'd') inputRef.current.right = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useGameLoop((dt) => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    const car = carRef.current;

    const events = stepCar(car, track, inputRef.current, dt, skidsRef.current);
    if (car.drifting && !reducedMotion && Math.random() < 0.45) {
      poolRef.current.smokeTrail(
        car.x - Math.cos(car.angle) * 14,
        car.y - Math.sin(car.angle) * 14,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20,
        '#CBD5E1',
      );
    }
    if (events.newBestLap && car.bestGhost) {
      writeStorageJson(`drift_ghost_${track.id}`, car.bestGhost);
      updateBestScore(SLUG, car.bestGhost.lapSec, { mode: 'lower', label: track.name });
      setIsNewRecord(true);
    }
    if (events.lapCompleted) sound.success();
    if (events.raceFinished) {
      setFinishTimes([...car.lapTimes]);
      if (!reducedMotion) poolRef.current.confettiBurst(car.x, car.y, 32);
      sound.milestone();
    }

    hudTickRef.current += dt;
    if (hudTickRef.current >= 0.08) {
      hudTickRef.current = 0;
      setHud({
        lap: car.lap,
        elapsed: car.lapElapsed,
        speed: Math.round(car.speed * 0.6),
        bestLap: car.bestGhost?.lapSec ?? null,
      });
    }

    clear('#16A34A');
    ctx.save();
    ctx.scale(metrics.width / WORLD_W, metrics.height / WORLD_H);

    // Track border + asphalt
    const traceLoop = (): void => {
      ctx.beginPath();
      track.points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
    };
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    traceLoop();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = track.roadWidth + 10;
    ctx.stroke();
    traceLoop();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = track.roadWidth;
    ctx.stroke();
    ctx.setLineDash([16, 16]);
    traceLoop();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    // Next checkpoint subtle beacon
    const cp = track.checkpoints[car.nextCp];
    if (cp && !car.finished) {
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, 18, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Start line marker
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(track.startX, track.startY - track.roadWidth / 2);
    ctx.lineTo(track.startX, track.startY + track.roadWidth / 2);
    ctx.stroke();

    // Skid marks
    for (const sk of skidsRef.current) {
      ctx.strokeStyle = `rgba(15,23,42,${sk.alpha.toFixed(2)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(sk.x1, sk.y1);
      ctx.lineTo(sk.x2, sk.y2);
      ctx.stroke();
    }

    // Ghost car replay
    const ghostPt = sampleGhost(car.bestGhost, car.lapElapsed);
    if (ghostPt && !car.finished) {
      ctx.save();
      ctx.translate(ghostPt.x, ghostPt.y);
      ctx.rotate(ghostPt.angle);
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-15, -8, 30, 16);
      ctx.restore();
    }

    poolRef.current.update(dt);
    poolRef.current.render(ctx);

    // Player car
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.fillRect(-16, -9, 32, 18);
    ctx.strokeRect(-16, -9, 32, 18);
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(-4, -6, 12, 12);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(12, -7, 4, 4);
    ctx.fillRect(12, 3, 4, 4);
    ctx.restore();

    ctx.restore();
  });

  const bindKey = (k: keyof CarInput) => ({
    onPointerDown: () => { inputRef.current[k] = true; },
    onPointerUp: () => { inputRef.current[k] = false; },
    onPointerLeave: () => { inputRef.current[k] = false; },
    onPointerCancel: () => { inputRef.current[k] = false; },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-3 p-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {DRIFT_TRACKS.map((tr, i) => (
          <button
            key={tr.id}
            type="button"
            aria-pressed={i === trackIdx}
            onClick={() => loadTrack(i)}
            className={`border-2 border-[var(--border)] px-3 py-1 text-xs font-bold ${
              i === trackIdx ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--surface)] text-[var(--ink)]'
            }`}
          >
            {i + 1}. {tr.name}
          </button>
        ))}
        <button type="button" onClick={() => loadTrack(trackIdx)} className="ml-auto flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--ink)]">
          <ResetIcon className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 font-mono text-xs tabular-nums">
        <div className="border-2 border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[var(--ink)]">Lap <strong>{hud.lap}/{TOTAL_LAPS}</strong></div>
        <div className="border-2 border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[var(--ink)]">Waktu <strong>{hud.elapsed.toFixed(2)}s</strong></div>
        <div className="border-2 border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[var(--ink)]">Kecepatan <strong>{hud.speed}</strong></div>
        <div className="flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[var(--ink)]">
          <TrophyIcon className="h-3.5 w-3.5 text-[#EAB308]" /> {hud.bestLap !== null ? `${hud.bestLap.toFixed(2)}s` : '--'}
        </div>
      </div>

      <div className="relative overflow-hidden border-2 border-[var(--border)] bg-[#16A34A] shadow-[4px_4px_0px_var(--shadow)]" style={{ aspectRatio: `${WORLD_W} / ${WORLD_H}` }}>
        <canvas ref={canvasRef} className="block h-full w-full touch-none select-none" aria-label="Arena balap drift" />
        {finishTimes && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0F172A]/85 p-5 text-white">
            <h2 className="font-display text-3xl font-extrabold">Garis Finish!</h2>
            {isNewRecord && <span className="bg-[#FACC15] px-3 py-0.5 font-mono text-xs font-extrabold text-[#0F172A]">NEW BEST LAP!</span>}
            <div className="flex gap-3 font-mono text-sm tabular-nums">
              {finishTimes.map((t, i) => (
                <span key={i} className="border border-white/30 px-3 py-1">L{i + 1}: {t.toFixed(2)}s</span>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => loadTrack(trackIdx)} className="border-2 border-white px-4 py-2 font-bold">Ulangi</button>
              <button type="button" onClick={() => loadTrack((trackIdx + 1) % DRIFT_TRACKS.length)} className="border-2 border-white bg-[#2563EB] px-4 py-2 font-bold">Sirkuit Berikutnya</button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2">
        <button type="button" {...bindKey('left')} className="border-2 border-[var(--border)] bg-[var(--surface)] py-3 font-mono text-sm font-extrabold text-[var(--ink)] shadow-[2px_2px_0px_var(--shadow)]">← Kiri</button>
        <button type="button" {...bindKey('right')} className="border-2 border-[var(--border)] bg-[var(--surface)] py-3 font-mono text-sm font-extrabold text-[var(--ink)] shadow-[2px_2px_0px_var(--shadow)]">Kanan →</button>
        <button type="button" {...bindKey('down')} className="border-2 border-[var(--border)] bg-[#FEE2E2] py-3 font-mono text-sm font-extrabold text-[#991B1B] shadow-[2px_2px_0px_var(--shadow)]">Rem/Drift</button>
        <button type="button" {...bindKey('up')} className="border-2 border-[var(--border)] bg-[#16A34A] py-3 font-mono text-sm font-extrabold text-white shadow-[2px_2px_0px_var(--shadow)]">Gas</button>
      </div>
    </div>
  );
}
