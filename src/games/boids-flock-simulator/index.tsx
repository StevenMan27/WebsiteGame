import { useCallback, useState } from 'react';
import { TrashIcon } from '../../app/components/Icons';
import { updateBestScore } from '../../engine/useStorage';
import { BoidsCanvas } from './BoidsCanvas';
import type { BoidsParams, InteractionMode, Obstacle } from './boidsEngine';

const SLUG = 'boids-flock-simulator';

const BTN_BASE =
  'inline-flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center justify-center gap-1 border border-[var(--border)] px-3 py-1.5 text-xs font-bold shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.97] motion-reduce:transition-none';

const SLIDER_CLASS =
  'min-h-[44px] w-full cursor-pointer touch-manipulation accent-[#2563EB]';

export default function BoidsFlockSimulator() {
  const [mode, setMode] = useState<InteractionMode>('food');
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [params, setParams] = useState<BoidsParams>({
    separation: 1.2,
    alignment: 1.0,
    cohesion: 0.9,
    count: 150,
  });

  const addObstacle = useCallback((x: number, y: number) => {
    setObstacles((prev) => (prev.length >= 16 ? prev : [...prev, { x, y, r: 20 }]));
  }, []);

  const updateCount = (val: number): void => {
    setParams((p) => ({ ...p, count: val }));
    updateBestScore(SLUG, val);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        {([
          ['food', 'Makanan (Tarik)', 'bg-[#16A34A] text-white'],
          ['predator', 'Predator (Usir)', 'bg-[#DC2626] text-white'],
          ['obstacle', 'Rintangan (Batu)', 'bg-[#334155] text-white'],
        ] as const).map(([id, label, activeCls]) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            onClick={() => setMode(id)}
            className={`${BTN_BASE} ${
              mode === id
                ? activeCls
                : 'bg-[var(--surface)] text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          disabled={obstacles.length === 0}
          onClick={() => setObstacles([])}
          className={`${BTN_BASE} ml-auto bg-[var(--surface)] text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] disabled:cursor-not-allowed disabled:opacity-40`}
        >
          <TrashIcon className="h-3.5 w-3.5" /> Hapus Rintangan ({obstacles.length})
        </button>
      </div>

      <BoidsCanvas params={params} mode={mode} obstacles={obstacles} onAddObstacle={addObstacle} />

      <section className="grid grid-cols-1 gap-4 border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs text-[var(--ink)] shadow-[var(--shadow-md)] sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1">
          <div className="flex justify-between"><span>Separation</span><strong>{params.separation.toFixed(1)}</strong></div>
          <input
            type="range"
            aria-label="Separation"
            min={0.2}
            max={2.8}
            step={0.1}
            value={params.separation}
            onChange={(e) => setParams((p) => ({ ...p, separation: Number(e.target.value) }))}
            className={SLIDER_CLASS}
          />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between"><span>Alignment</span><strong>{params.alignment.toFixed(1)}</strong></div>
          <input
            type="range"
            aria-label="Alignment"
            min={0}
            max={2.5}
            step={0.1}
            value={params.alignment}
            onChange={(e) => setParams((p) => ({ ...p, alignment: Number(e.target.value) }))}
            className={SLIDER_CLASS}
          />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between"><span>Cohesion</span><strong>{params.cohesion.toFixed(1)}</strong></div>
          <input
            type="range"
            aria-label="Cohesion"
            min={0}
            max={2.5}
            step={0.1}
            value={params.cohesion}
            onChange={(e) => setParams((p) => ({ ...p, cohesion: Number(e.target.value) }))}
            className={SLIDER_CLASS}
          />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between"><span>Jumlah Agen</span><strong>{params.count}</strong></div>
          <input
            type="range"
            aria-label="Jumlah Agen"
            min={60}
            max={250}
            step={10}
            value={params.count}
            onChange={(e) => updateCount(Number(e.target.value))}
            className={SLIDER_CLASS}
          />
        </label>
      </section>
    </div>
  );
}
