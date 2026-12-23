import { useCallback, useState } from 'react';
import { TrashIcon } from '../../app/components/Icons';
import { clampFinite } from '../../engine/security';
import { updateBestScore } from '../../engine/useStorage';
import { BoidsCanvas } from './BoidsCanvas';
import type { BoidsParams, InteractionMode, Obstacle } from './boidsEngine';

const SLUG = 'boids-flock-simulator';

const BTN_BASE =
  'inline-flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center justify-center gap-1 border border-[var(--border-strong)] px-3 py-1.5 text-xs font-bold shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.97] motion-reduce:transition-none';

const SLIDER_CLASS =
  'min-h-[44px] min-w-[44px] w-full cursor-pointer touch-manipulation accent-[#2563EB]';

const MODE_OPTIONS = [
  ['food', 'Makanan (Tarik)', 'bg-[#047857] text-white'],
  ['predator', 'Predator (Usir)', 'bg-[#B91C1C] text-white'],
  ['obstacle', 'Rintangan (Batu)', 'bg-[#334155] text-white'],
] as const;

const MODE_ANNOUNCEMENTS: Record<InteractionMode, string> = {
  food: 'Mode Makanan.',
  predator: 'Mode Predator.',
  obstacle: 'Mode Rintangan.',
};

export default function BoidsFlockSimulator() {
  const [mode, setMode] = useState<InteractionMode>('food');
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [announcement, setAnnouncement] = useState('');
  const [params, setParams] = useState<BoidsParams>({
    separation: 1.2,
    alignment: 1.0,
    cohesion: 0.9,
    count: 150,
  });

  const addObstacle = useCallback(
    (x: number, y: number) => {
      if (obstacles.length >= 16) return;
      const next = [...obstacles, { x, y, r: 20 }];
      setObstacles(next);
      setAnnouncement(`Rintangan ditambah. Total ${next.length}.`);
    },
    [obstacles],
  );

  const updateCount = (raw: string): void => {
    const val = clampFinite(Math.round(Number(raw)), 60, 250, 150);
    setParams((p) => ({ ...p, count: val }));
    updateBestScore(SLUG, val);
  };

  const selectMode = (id: InteractionMode): void => {
    setMode(id);
    setAnnouncement(MODE_ANNOUNCEMENTS[id]);
  };

  const clearObstacles = (): void => {
    setObstacles([]);
    setAnnouncement('Semua rintangan dihapus.');
  };

  const announceCommit = (label: string, valueText: string): void => {
    setAnnouncement(`${label}: ${valueText}.`);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        {MODE_OPTIONS.map(([id, label, activeCls]) => {
          const active = mode === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => selectMode(id)}
              className={`${BTN_BASE} ${
                active
                  ? `${activeCls} underline decoration-2 underline-offset-2`
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {label}
            </button>
          );
        })}
        <button
          type="button"
          disabled={obstacles.length === 0}
          onClick={clearObstacles}
          className={`${BTN_BASE} ml-auto bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] disabled:cursor-not-allowed disabled:opacity-40`}
        >
          <TrashIcon className="h-3.5 w-3.5" /> Hapus Rintangan ({obstacles.length})
        </button>
      </div>

      <p id="boids-help" className="sr-only">
        Seret atau sentuh arena untuk menarik kawanan pada mode Makanan, mengusirnya pada mode
        Predator, atau mengetuk untuk memasang rintangan pada mode Rintangan.
      </p>
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </p>

      <BoidsCanvas params={params} mode={mode} obstacles={obstacles} onAddObstacle={addObstacle} />

      <section className="grid grid-cols-1 gap-4 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 font-mono text-xs text-[var(--text-primary)] shadow-[var(--shadow-md)] sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1">
          <div className="flex justify-between"><span>Separation</span><strong>{params.separation.toFixed(1)}</strong></div>
          <input
            type="range"
            aria-label="Separation"
            aria-valuetext={params.separation.toFixed(1)}
            min={0.2}
            max={2.8}
            step={0.1}
            value={params.separation}
            onChange={(e) => {
              const v = clampFinite(Number(e.target.value), 0.2, 2.8, 1.2);
              setParams((p) => ({ ...p, separation: v }));
            }}
            onPointerUp={() => announceCommit('Separation', params.separation.toFixed(1))}
            onKeyUp={() => announceCommit('Separation', params.separation.toFixed(1))}
            className={SLIDER_CLASS}
          />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between"><span>Alignment</span><strong>{params.alignment.toFixed(1)}</strong></div>
          <input
            type="range"
            aria-label="Alignment"
            aria-valuetext={params.alignment.toFixed(1)}
            min={0}
            max={2.5}
            step={0.1}
            value={params.alignment}
            onChange={(e) => {
              const v = clampFinite(Number(e.target.value), 0, 2.5, 1.0);
              setParams((p) => ({ ...p, alignment: v }));
            }}
            onPointerUp={() => announceCommit('Alignment', params.alignment.toFixed(1))}
            onKeyUp={() => announceCommit('Alignment', params.alignment.toFixed(1))}
            className={SLIDER_CLASS}
          />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between"><span>Cohesion</span><strong>{params.cohesion.toFixed(1)}</strong></div>
          <input
            type="range"
            aria-label="Cohesion"
            aria-valuetext={params.cohesion.toFixed(1)}
            min={0}
            max={2.5}
            step={0.1}
            value={params.cohesion}
            onChange={(e) => {
              const v = clampFinite(Number(e.target.value), 0, 2.5, 0.9);
              setParams((p) => ({ ...p, cohesion: v }));
            }}
            onPointerUp={() => announceCommit('Cohesion', params.cohesion.toFixed(1))}
            onKeyUp={() => announceCommit('Cohesion', params.cohesion.toFixed(1))}
            className={SLIDER_CLASS}
          />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between"><span>Jumlah Agen</span><strong>{params.count}</strong></div>
          <input
            type="range"
            aria-label="Jumlah Agen"
            aria-valuetext={`${params.count} agen`}
            min={60}
            max={250}
            step={10}
            value={params.count}
            onChange={(e) => updateCount(e.target.value)}
            onPointerUp={() => announceCommit('Jumlah Agen', `${params.count} agen`)}
            onKeyUp={() => announceCommit('Jumlah Agen', `${params.count} agen`)}
            className={SLIDER_CLASS}
          />
        </label>
      </section>
    </div>
  );
}
