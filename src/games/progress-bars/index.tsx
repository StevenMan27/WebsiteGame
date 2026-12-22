import { useCallback, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { useStorageState } from '../../engine/useStorage';
import { sanitizeUserText } from '../../engine/security';
import { TrashIcon } from '../../app/components/Icons';
import {
  computeTimeBars,
  CUSTOM_TARGETS_KEY,
  evaluateCustomTarget,
  MAX_CUSTOM_TARGETS,
  MAX_TARGET_LABEL_LEN,
  validateCustomTargets,
  type CustomTarget,
} from './logic';

function MoonPhaseSvg({ phase }: { phase: number }) {
  const p = ((phase % 1) + 1) % 1;
  // Project illumination curve onto horizontal terminator ellipse radius.
  const angle = p * Math.PI * 2;
  const rx = Math.abs(Math.cos(angle)) * 11;
  const waxing = p < 0.5;
  const brightHalf = p > 0.25 && p < 0.75;
  const sweepTerminator = brightHalf ? (waxing ? 0 : 1) : waxing ? 1 : 0;
  const d = `M 14 3 A 11 11 0 0 ${waxing ? 1 : 0} 14 25 A ${rx.toFixed(2)} 11 0 0 ${sweepTerminator} 14 3 Z`;

  return (
    <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" aria-hidden="true">
      <circle cx="14" cy="14" r="11" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />
      <path d={d} fill="#FDE68A" />
    </svg>
  );
}

function ProgressBarFill({ percent, color }: { percent: number; color: string }) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="relative h-4 w-full rounded-[6px] border-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] overflow-hidden">
      <div
        className="h-full origin-left"
        style={{
          backgroundColor: color,
          transform: `scaleX(${clamped / 100})`,
        }}
      />
      <div
        className="absolute top-0 bottom-0 w-1.5 bg-white/70 pointer-events-none"
        style={{
          left: 0,
          transform: `translateX(${Math.max(0, clamped - 1.5)}%)`,
        }}
      />
    </div>
  );
}

export default function ProgressBarsGame() {
  const sound = useSound();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [precision, setPrecision] = useState<2 | 6>(6);
  const [customTargets, setCustomTargets] = useStorageState<CustomTarget[]>(
    CUSTOM_TARGETS_KEY,
    [],
    validateCustomTargets
  );
  const [newLabel, setNewLabel] = useState('');
  const [newDate, setNewDate] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const tick = useCallback(() => {
    setNowMs(Date.now());
  }, []);

  useGameLoop(tick);

  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const bars = useMemo(() => computeTimeBars(now), [now]);
  const customStatuses = useMemo(
    () => customTargets.map((target) => evaluateCustomTarget(target, nowMs)),
    [customTargets, nowMs]
  );

  const handleTogglePrecision = (next: 2 | 6): void => {
    setPrecision(next);
    sound.click();
  };

  const handleAddTarget = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setFormError(null);
    if (customTargets.length >= MAX_CUSTOM_TARGETS) {
      setFormError(`Maksimum ${MAX_CUSTOM_TARGETS} target pribadi tercapai.`);
      sound.error();
      return;
    }
    const label = sanitizeUserText(newLabel, MAX_TARGET_LABEL_LEN);
    if (label.length < 2) {
      setFormError('Nama target minimal 2 karakter.');
      sound.error();
      return;
    }
    const parsedTime = new Date(newDate).getTime();
    if (!Number.isFinite(parsedTime)) {
      setFormError('Pilih tanggal dan waktu yang valid.');
      sound.error();
      return;
    }
    const entry: CustomTarget = {
      id: `t-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
      label,
      createdAt: Math.min(Date.now(), parsedTime - 1000),
      targetAt: parsedTime,
    };
    setCustomTargets((prev) => [...prev.slice(0, MAX_CUSTOM_TARGETS - 1), entry]);
    setNewLabel('');
    setNewDate('');
    sound.success();
  };

  const handleRemoveTarget = (id: string): void => {
    setCustomTargets((prev) => prev.filter((item) => item.id !== id));
    sound.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-4">
        <div>
          <p className="text-xs font-semibold text-[var(--text-secondary)]">Waktu Sistem Lokal</p>
          <p className="font-mono text-xl sm:text-2xl font-bold tabular-nums">
            {now.toLocaleTimeString('id-ID', { hour12: false })}
            <span className="text-sm font-medium text-[var(--text-secondary)] ml-2">
              {now.toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
          </p>
        </div>

        <div role="group" aria-label="Presisi desimal" className="inline-flex gap-1.5">
          {([2, 6] as const).map((digits) => {
            const active = precision === digits;
            return (
              <button
                key={digits}
                type="button"
                aria-pressed={active}
                onClick={() => handleTogglePrecision(digits)}
                className={`tactile-btn-flat min-h-[44px] px-3.5 text-xs font-mono font-bold tabular-nums ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {digits} desimal
              </button>
            );
          })}
        </div>
      </div>

      <section aria-label="11 progress bar siklus waktu nyata" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {bars.map((item) => (
          <article
            key={item.id}
            className="rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] p-4 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {item.kind === 'moon' && item.moonPhase !== undefined && (
                  <MoonPhaseSvg phase={item.moonPhase} />
                )}
                <div className="min-w-0">
                  <h2 className="text-base font-bold leading-tight truncate">{item.label}</h2>
                  <p className="text-xs text-[var(--text-secondary)] truncate">{item.subtitle}</p>
                </div>
              </div>
              <span className="font-mono text-base sm:text-lg font-bold tabular-nums whitespace-nowrap">
                {item.percent.toFixed(precision)}%
              </span>
            </div>

            <ProgressBarFill percent={item.percent} color={item.accentColor} />

            <p className="text-xs font-mono text-[var(--text-secondary)] tabular-nums">
              {item.remainingText}
            </p>
          </article>
        ))}
      </section>

      <section
        aria-label="Target countdown pribadi"
        className="rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold">Target Countdown Pribadi</h2>
          <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
            {customTargets.length} / {MAX_CUSTOM_TARGETS} tersimpan
          </span>
        </div>

        <form onSubmit={handleAddTarget} className="grid grid-cols-1 sm:grid-cols-[1fr_220px_auto] gap-2.5">
          <div>
            <label htmlFor="pb-target-label" className="sr-only">
              Nama target countdown
            </label>
            <input
              id="pb-target-label"
              type="text"
              maxLength={MAX_TARGET_LABEL_LEN}
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Contoh: Ulang Tahun, Wisuda, Liburan..."
              className="w-full min-h-[44px] px-3 text-sm rounded-[var(--radius-control)] border-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label htmlFor="pb-target-date" className="sr-only">
              Tanggal dan waktu target
            </label>
            <input
              id="pb-target-date"
              type="datetime-local"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full min-h-[44px] px-3 text-sm font-mono rounded-[var(--radius-control)] border-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
            />
          </div>

          <button
            type="submit"
            className="tactile-btn min-h-[44px] px-5 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)] whitespace-nowrap"
          >
            Tambah Target
          </button>
        </form>

        {formError && (
          <p role="alert" className="text-xs font-semibold text-[var(--status-danger)]">
            {formError}
          </p>
        )}

        {customStatuses.length > 0 && (
          <div className="space-y-3 pt-1">
            {customStatuses.map(({ target, percent, reached, remainingText }) => (
              <div
                key={target.id}
                className="rounded-[var(--radius-control)] border-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{target.label}</p>
                    <p className="text-xs font-mono text-[var(--text-secondary)] tabular-nums">
                      {new Date(target.targetAt).toLocaleString('id-ID')} &bull; {remainingText}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-sm font-bold tabular-nums">
                      {percent.toFixed(precision)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTarget(target.id)}
                      aria-label={`Hapus target ${target.label}`}
                      className="tactile-btn-flat min-w-[40px] min-h-[40px] flex items-center justify-center bg-[var(--bg-surface)] text-[var(--status-danger)]"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <ProgressBarFill
                  percent={percent}
                  color={reached ? '#15803D' : '#2563EB'}
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
