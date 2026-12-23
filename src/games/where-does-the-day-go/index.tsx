import { useMemo, useState } from 'react';
import { useSound } from '../../engine/useSound';
import { clampFinite } from '../../engine/security';
import {
  ACTIVITIES,
  autoBalanceTo24,
  DAY_HOURS,
  DAY_PRESETS,
  formatHours,
  LIFESPAN_YEARS,
  projectLifetimeYears,
  roundQuarter,
  STEP_HOURS,
  sumHours,
  type ActivityId,
  type DayAllocation,
} from './logic';
import { DonutChartSvg } from './DonutChartSvg';

function readInitialAllocation(): DayAllocation {
  const fallback: DayAllocation = {
    sleep: 7,
    work: 8,
    commute: 1,
    screen: 3,
    chores: 2,
    exercise: 0,
    social: 2,
    leisure: 1,
  };
  const preset = DAY_PRESETS[0];
  if (!preset) return fallback;
  return { ...preset.values };
}

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)]';

export default function WhereDoesTheDayGoGame() {
  const sound = useSound();
  const [allocation, setAllocation] = useState<DayAllocation>(readInitialAllocation);
  const [activePreset, setActivePreset] = useState<string>('office');
  const [selectedId, setSelectedId] = useState<ActivityId | null>(null);

  const totalHours = useMemo(() => sumHours(allocation), [allocation]);
  const diff = Math.round((DAY_HOURS - totalHours) * 4) / 4;
  const isBalanced = diff === 0;

  const handleSliderChange = (id: ActivityId, rawValue: number): void => {
    const safeValue = clampFinite(rawValue, 0, DAY_HOURS, 0);
    setActivePreset('custom');
    setSelectedId(id);
    setAllocation((prev) => ({
      ...prev,
      [id]: roundQuarter(safeValue),
    }));
  };

  const handleSelectPreset = (presetId: string): void => {
    const preset = DAY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(preset.id);
    setAllocation({ ...preset.values });
    sound.click();
  };

  const handleAutoBalance = (): void => {
    setAllocation((prev) => autoBalanceTo24(prev));
    setActivePreset('custom');
    sound.success();
  };

  const selectedMeta = ACTIVITIES.find((act) => act.id === selectedId);
  const totalPct = Math.round((totalHours / DAY_HOURS) * 100);
  const statusSummary = selectedMeta
    ? `${selectedMeta.label}: ${formatHours(allocation[selectedMeta.id])} (${Math.round(
        (allocation[selectedMeta.id] / Math.max(totalHours, 0.25)) * 100,
      )}%). `
    : '';
  const balanceSummary = isBalanced
    ? 'Total pas 24 jam.'
    : diff > 0
      ? `Total ${formatHours(totalHours)}, kurang ${formatHours(diff)} dari 24 jam.`
      : `Total ${formatHours(totalHours)}, melebihi ${formatHours(Math.abs(diff))} dari 24 jam.`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--text-secondary)] mr-1">Preset:</span>
          {DAY_PRESETS.map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectPreset(preset.id)}
                className={`tactile-btn-flat min-h-[44px] touch-manipulation px-3.5 text-xs font-bold transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${FOCUS_RING} ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={isBalanced}
          onClick={handleAutoBalance}
          className={`tactile-btn min-h-[44px] touch-manipulation px-4 text-xs sm:text-sm font-bold bg-[var(--status-warning)] text-[#0F172A] transition-[background-color,transform,opacity] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none disabled:opacity-60 ${FOCUS_RING}`}
        >
          Auto-Seimbangkan 24 Jam
        </button>
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {`${statusSummary}${balanceSummary} Total ${totalPct}% dari 24 jam.`}
      </div>

      {!isBalanced && (
        <div
          role="alert"
          className="rounded-[var(--radius-control)] border border-[var(--status-danger)] bg-[var(--bg-surface)] px-4 py-3 text-sm font-semibold text-[var(--status-danger)]"
        >
          Total alokasi saat ini{' '}
          <span className="font-mono tabular-nums">{formatHours(totalHours)}</span> (
          {diff > 0
            ? `kurang ${formatHours(diff)}`
            : `melebihi ${formatHours(Math.abs(diff))}`}{' '}
          dari 24 jam). Sesuaikan slider atau klik Auto-Seimbangkan 24 Jam.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,340px)_1fr] gap-5 items-start">
        <div className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-5 space-y-4">
          <h2 className="text-base font-bold text-center">Peta 24 Jam Anda</h2>
          <DonutChartSvg
            allocation={allocation}
            activeId={selectedId}
            onSelect={(id) => setSelectedId((prev) => (prev === id ? null : id))}
          />
          <p className="text-xs text-center text-[var(--text-secondary)]">
            Klik segmen warna atau geser slider untuk menyorot porsi aktivitas.
          </p>
        </div>

        <div className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-4 sm:p-5 space-y-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base font-bold">Atur 8 Aktivitas Harian</h2>
            <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
              Proyeksi usia {LIFESPAN_YEARS} tahun
            </span>
          </div>

          <div className="space-y-3">
            {ACTIVITIES.map((act) => {
              const hours = allocation[act.id];
              const years = projectLifetimeYears(hours);
              const pct = totalHours > 0 ? Math.round((hours / totalHours) * 100) : 0;
              const highlighted = selectedId === act.id;
              return (
                <div
                  key={act.id}
                  onPointerEnter={() => setSelectedId(act.id)}
                  className={`rounded-[var(--radius-control)] border p-3 space-y-1.5 transition-[border-color,background-color,box-shadow] duration-200 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${
                    highlighted
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]/35'
                      : 'border-[var(--border-strong)] bg-[var(--bg-subtle)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor={`day-slider-${act.id}`}
                      className="inline-flex items-center gap-2 text-sm font-bold"
                    >
                      <span
                        className="inline-block w-3 h-3 rounded-sm border border-[#0F172A] shrink-0"
                        style={{ backgroundColor: act.color }}
                        aria-hidden="true"
                      />
                      <span>{act.label}</span>
                    </label>
                    <div className="font-mono text-xs sm:text-sm font-bold tabular-nums flex items-center gap-2">
                      <span>{formatHours(hours)}</span>
                      <span className="text-[var(--text-secondary)]">({pct}%)</span>
                    </div>
                  </div>

                  <input
                    id={`day-slider-${act.id}`}
                    type="range"
                    min={0}
                    max={16}
                    step={STEP_HOURS}
                    value={hours}
                    onChange={(e) => handleSliderChange(act.id, Number(e.target.value))}
                    aria-label={`${act.label} dalam jam per hari`}
                    aria-valuetext={`${formatHours(hours)}, ${pct} persen`}
                    className={`w-full min-h-[44px] touch-manipulation cursor-pointer rounded-[var(--radius-control)] ${FOCUS_RING}`}
                    style={{ accentColor: act.color }}
                  />

                  <p className="text-[11px] font-mono text-[var(--text-secondary)] tabular-nums">
                    Seumur hidup (~{LIFESPAN_YEARS} thn):{' '}
                    <strong className="text-[var(--text-primary)]">{years.toFixed(1)} tahun</strong>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
