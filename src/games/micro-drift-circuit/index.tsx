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
import { FinishOverlay } from './FinishOverlay';
import { useDriveButtons } from './useDriveButtons';

const SLUG = 'micro-drift-circuit';

export default function MicroDriftCircuit() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const { canvasRef, metrics, getContext, clear } = useCanvas({ touchNone: true });

  const [trackIdx, setTrackIdx] = useState<number>(0);
  const [hud, setHud] = useState<{ lap: number; elapsed: number; speed: number; bestLap: number | null }>({
    lap: 1,
    elapsed: 0,
    speed: 0,
    bestLap: null,
  });
  const [finishTimes, setFinishTimes] = useState<number[] | null>(null);
  const [isNewRecord, setIsNewRecord] = useState<boolean>(false);
  const [announce, setAnnounce] = useState<string>('');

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
    setAnnounce(
      `Sirkuit ${idx + 1}: ${tr.name} dimuat.${saved ? ` Rekor lap terbaik ${saved.lapSec.toFixed(2)} detik.` : ''}`,
    );
    sound.click();
  }, [sound]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent): void => {
      const target = e.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) return;
      }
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
    const messages: string[] = [];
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
      messages.push(`Rekor lap baru: ${car.bestGhost.lapSec.toFixed(2)} detik.`);
    }
    if (events.lapCompleted) {
      const lastLap = car.lapTimes[car.lapTimes.length - 1];
      if (lastLap !== undefined) messages.push(`Lap selesai dalam ${lastLap.toFixed(2)} detik.`);
      sound.success();
    }
    if (events.raceFinished) {
      const total = car.lapTimes.reduce((sum, t) => sum + t, 0);
      setFinishTimes([...car.lapTimes]);
      if (!reducedMotion) poolRef.current.confettiBurst(car.x, car.y, 32);
      messages.push(`Balapan selesai. Total waktu ${total.toFixed(2)} detik.`);
      sound.milestone();
    }
    if (messages.length > 0) setAnnounce(messages.join(' '));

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

    // Track kerb + asphalt
    const traceLoop = (): void => {
      ctx.beginPath();
      track.points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
    };
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    traceLoop();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.lineWidth = track.roadWidth + 18;
    ctx.stroke();
    traceLoop();
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = track.roadWidth + 10;
    ctx.stroke();
    traceLoop();
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = track.roadWidth + 10;
    ctx.setLineDash([22, 22]);
    ctx.stroke();
    ctx.setLineDash([]);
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

    // Player car with contact shadow and rounded body
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
    ctx.beginPath();
    ctx.roundRect(-16, -7, 34, 18, 6);
    ctx.fill();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.roundRect(-16, -9, 32, 18, 6);
    ctx.fill();
    ctx.fillStyle = '#991B1B';
    ctx.beginPath();
    ctx.roundRect(-16, -9, 5, 18, 2);
    ctx.fill();
    ctx.fillStyle = '#BAE6FD';
    ctx.beginPath();
    ctx.roundRect(-4, -6, 12, 12, 3);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(13, -6.5, 3, 4);
    ctx.fillRect(13, 2.5, 3, 4);
    ctx.restore();

    ctx.restore();
  });

  const bindKey = useDriveButtons(inputRef);

  return (
    <div className="mx-auto max-w-5xl space-y-3 p-4">
      <span role="status" aria-live="polite" className="sr-only">{announce}</span>
      <div className="flex flex-wrap items-center gap-1.5">
        {DRIFT_TRACKS.map((tr, i) => (
          <button
            key={tr.id}
            type="button"
            aria-pressed={i === trackIdx}
            aria-label={`Sirkuit ${i + 1}: ${tr.name}${i === trackIdx ? ', aktif' : ''}`}
            onClick={() => loadTrack(i)}
            className={`min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation select-none rounded-xl border px-3 py-1.5 text-xs font-semibold transition-[background-color,color,box-shadow] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${
              i === trackIdx ? 'border-transparent bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-sm)]' : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {i + 1}. {tr.name}
          </button>
        ))}
        <button type="button" onClick={() => loadTrack(trackIdx)} className="ml-auto flex min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation select-none items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-[background-color] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]">
          <ResetIcon aria-hidden="true" className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums sm:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-[var(--text-primary)] shadow-[var(--shadow-sm)]">Lap <strong>{hud.lap}/{TOTAL_LAPS}</strong></div>
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-[var(--text-primary)] shadow-[var(--shadow-sm)]">Waktu <strong>{hud.elapsed.toFixed(2)}s</strong></div>
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-[var(--text-primary)] shadow-[var(--shadow-sm)]">Kecepatan <strong>{hud.speed}</strong></div>
        <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-[var(--text-primary)] shadow-[var(--shadow-sm)]">
          <TrophyIcon aria-hidden="true" className="h-3.5 w-3.5 text-[#B45309]" /> {hud.bestLap !== null ? `${hud.bestLap.toFixed(2)}s` : '--'}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[#15803D] shadow-[var(--shadow-md)]" style={{ aspectRatio: `${WORLD_W} / ${WORLD_H}` }}>
        <canvas ref={canvasRef} className="block h-full w-full touch-none select-none" aria-label="Arena balap drift" />
        {finishTimes && (
          <FinishOverlay
            finishTimes={finishTimes}
            isNewRecord={isNewRecord}
            onRetry={() => loadTrack(trackIdx)}
            onNext={() => loadTrack((trackIdx + 1) % DRIFT_TRACKS.length)}
          />
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button type="button" {...bindKey('left')} className="min-h-[48px] min-w-[44px] cursor-pointer touch-manipulation select-none rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] py-3 font-mono text-sm font-bold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-100 ease-[var(--ease-out-expo)] motion-reduce:transition-none active:scale-[0.96]">Kiri</button>
        <button type="button" {...bindKey('right')} className="min-h-[48px] min-w-[44px] cursor-pointer touch-manipulation select-none rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] py-3 font-mono text-sm font-bold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-100 ease-[var(--ease-out-expo)] motion-reduce:transition-none active:scale-[0.96]">Kanan</button>
        <button type="button" {...bindKey('down')} className="min-h-[48px] min-w-[44px] cursor-pointer touch-manipulation select-none rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] py-3 font-mono text-sm font-bold text-[#991B1B] shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-100 ease-[var(--ease-out-expo)] motion-reduce:transition-none active:scale-[0.96]">Rem / Drift</button>
        <button type="button" {...bindKey('up')} className="min-h-[48px] min-w-[44px] cursor-pointer touch-manipulation select-none rounded-xl border border-transparent bg-[#15803D] py-3 font-mono text-sm font-bold text-white shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-100 ease-[var(--ease-out-expo)] motion-reduce:transition-none active:scale-[0.96]">Gas</button>
      </div>
    </div>
  );
}
