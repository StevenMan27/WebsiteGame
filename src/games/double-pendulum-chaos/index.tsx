import { useCallback, useState } from 'react';
import { ResetIcon } from '../../app/components/Icons';
import { useAppContext } from '../../app/components/AppContext';
import { updateBestScore } from '../../engine/useStorage';
import { PendulumCanvas } from './PendulumCanvas';
import type { PendulumParams } from './rk4Physics';

const SLUG = 'double-pendulum-chaos';
const GRAVITY_PRESETS: readonly { id: string; label: string; g: number }[] = [
  { id: 'moon', label: 'Bulan (1.62)', g: 1.62 },
  { id: 'earth', label: 'Bumi (9.81)', g: 9.81 },
  { id: 'jupiter', label: 'Jupiter (24.79)', g: 24.79 },
];

const CONTROL_BTN =
  'inline-flex min-h-[44px] items-center justify-center gap-1 border border-[var(--border)] px-3 py-2 touch-manipulation transition-colors duration-150 ease-[var(--ease-out-expo)]';

export default function DoublePendulumChaos() {
  const { reducedMotion } = useAppContext();
  const [params, setParams] = useState<PendulumParams>({
    theta1Deg: 120,
    theta2Deg: 125,
    m1: 1.6,
    m2: 1.2,
    l1: 1.0,
    l2: 1.0,
    gravity: 9.81,
  });
  const [dual, setDual] = useState<boolean>(true);
  const [paused, setPaused] = useState<boolean>(false);
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [clearTrailSignal, setClearTrailSignal] = useState<number>(0);
  const [telemetry, setTelemetry] = useState({ sec: 0, energy: 0, diff: 0.01 });

  const onTelemetry = useCallback((sec: number, energy: number, diffDeg: number) => {
    setTelemetry({ sec, energy, diff: diffDeg });
    if (Math.floor(sec) > 0 && Math.floor(sec) % 5 === 0) {
      updateBestScore(SLUG, Math.round(sec));
    }
  }, []);

  const resetAll = (): void => {
    setResetSignal((n) => n + 1);
    setPaused(false);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold tabular-nums text-[var(--ink)]">
        <div
          className="flex flex-wrap gap-2"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="border border-[var(--border)] bg-[var(--surface)] px-3 py-1">t = {telemetry.sec.toFixed(1)}s</span>
          <span className="border border-[var(--border)] bg-[var(--surface)] px-3 py-1">E = {telemetry.energy.toFixed(2)} J</span>
          {dual && (
            <span className="border border-[var(--border)] bg-[#FFF7ED] px-3 py-1 text-[#C2410C]">
              Δθ₂ = {telemetry.diff.toFixed(2)}°
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={dual}
            onClick={() => setDual((v) => !v)}
            className={`${CONTROL_BTN} ${dual ? 'bg-[#FB923C] text-[#0F172A]' : 'bg-[var(--surface)]'}`}
          >
            {dual ? '2 Pendulum (+0.01°)' : '1 Pendulum'}
          </button>
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((v) => !v)}
            className={`${CONTROL_BTN} bg-[var(--accent)] text-[var(--accent-ink)]`}
          >
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button
            type="button"
            onClick={() => setClearTrailSignal((n) => n + 1)}
            className={`${CONTROL_BTN} bg-[var(--surface)]`}
          >
            Hapus Jejak
          </button>
          <button
            type="button"
            onClick={resetAll}
            className={`${CONTROL_BTN} bg-[var(--surface)]`}
          >
            <ResetIcon className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      <PendulumCanvas
        params={params}
        dual={dual}
        paused={paused}
        resetSignal={resetSignal}
        clearTrailSignal={clearTrailSignal}
        onTelemetry={onTelemetry}
        reducedMotion={reducedMotion}
      />

      <section className="space-y-3 border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs text-[var(--ink)] shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold uppercase text-[var(--muted)]">Gravitasi:</span>
          {GRAVITY_PRESETS.map((gp) => (
            <button
              key={gp.id}
              type="button"
              aria-pressed={params.gravity === gp.g}
              onClick={() => setParams((p) => ({ ...p, gravity: gp.g }))}
              className={`${CONTROL_BTN} font-bold ${
                params.gravity === gp.g ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--bg)]'
              }`}
            >
              {gp.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1">
            <div className="flex justify-between"><span>Sudut θ₁</span><strong>{params.theta1Deg}°</strong></div>
            <input type="range" min={10} max={175} value={params.theta1Deg} onChange={(e) => { setParams((p) => ({ ...p, theta1Deg: Number(e.target.value) })); setResetSignal((n) => n + 1); }} className="min-h-[44px] w-full touch-manipulation accent-[#2563EB]" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between"><span>Sudut θ₂</span><strong>{params.theta2Deg}°</strong></div>
            <input type="range" min={10} max={175} value={params.theta2Deg} onChange={(e) => { setParams((p) => ({ ...p, theta2Deg: Number(e.target.value) })); setResetSignal((n) => n + 1); }} className="min-h-[44px] w-full touch-manipulation accent-[#2563EB]" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between"><span>Massa m₁ / m₂</span><strong>{params.m1.toFixed(1)} / {params.m2.toFixed(1)}</strong></div>
            <input type="range" min={0.5} max={3.5} step={0.1} value={params.m1} onChange={(e) => setParams((p) => ({ ...p, m1: Number(e.target.value) }))} className="min-h-[44px] w-full touch-manipulation accent-[#2563EB]" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between"><span>Massa m₂</span><strong>{params.m2.toFixed(1)}</strong></div>
            <input type="range" min={0.5} max={3.5} step={0.1} value={params.m2} onChange={(e) => setParams((p) => ({ ...p, m2: Number(e.target.value) }))} className="min-h-[44px] w-full touch-manipulation accent-[#FB923C]" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between"><span>Panjang L₁</span><strong>{params.l1.toFixed(2)} m</strong></div>
            <input type="range" min={0.5} max={1.5} step={0.05} value={params.l1} onChange={(e) => setParams((p) => ({ ...p, l1: Number(e.target.value) }))} className="min-h-[44px] w-full touch-manipulation accent-[#2563EB]" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between"><span>Panjang L₂</span><strong>{params.l2.toFixed(2)} m</strong></div>
            <input type="range" min={0.5} max={1.5} step={0.05} value={params.l2} onChange={(e) => setParams((p) => ({ ...p, l2: Number(e.target.value) }))} className="min-h-[44px] w-full touch-manipulation accent-[#FB923C]" />
          </label>
        </div>
      </section>
    </div>
  );
}
