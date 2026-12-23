import { useCallback, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon } from '../../app/components/Icons';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { updateBestScore } from '../../engine/useStorage';
import { MoneyCanvas } from './MoneyCanvas';
import {
  COMPARISON_ITEMS,
  INCOME_PROFILES,
  formatDurationNeeded,
  formatIdrCompact,
  resolveBillScale,
} from './data';

const SLUG = 'printing-money';

export default function PrintingMoney() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();

  const [profileId, setProfileId] = useState<string>(INCOME_PROFILES[7]?.id ?? 'nvidia');
  const [paused, setPaused] = useState<boolean>(false);
  const [totalIdr, setTotalIdr] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [resetSignal, setResetSignal] = useState<number>(0);

  const totalRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);
  const uiAccRef = useRef<number>(0);
  const bestAccRef = useRef<number>(0);

  const profile = useMemo(
    () => INCOME_PROFILES.find((p) => p.id === profileId) ?? INCOME_PROFILES[0]!,
    [profileId],
  );
  const billScale = useMemo(() => resolveBillScale(profile.idrPerSecond), [profile.idrPerSecond]);

  useGameLoop(
    (dt) => {
      if (paused) return;
      totalRef.current += profile.idrPerSecond * dt;
      elapsedRef.current += dt;
      uiAccRef.current += dt;
      bestAccRef.current += dt;

      if (uiAccRef.current >= 0.05) {
        uiAccRef.current = 0;
        setTotalIdr(totalRef.current);
        setElapsedSec(elapsedRef.current);
      }
      if (bestAccRef.current >= 3) {
        bestAccRef.current = 0;
        updateBestScore(SLUG, Math.round(totalRef.current), {
          mode: 'higher',
          label: formatIdrCompact(totalRef.current),
        });
      }
    },
    { paused },
  );

  const handleReset = useCallback(() => {
    sound.click();
    totalRef.current = 0;
    elapsedRef.current = 0;
    uiAccRef.current = 0;
    setTotalIdr(0);
    setElapsedSec(0);
    setResetSignal((prev) => prev + 1);
  }, [sound]);

  const handleSelectProfile = useCallback(
    (id: string) => {
      sound.click();
      setProfileId(id);
      totalRef.current = 0;
      elapsedRef.current = 0;
      uiAccRef.current = 0;
      setTotalIdr(0);
      setElapsedSec(0);
      setResetSignal((prev) => prev + 1);
    },
    [sound],
  );

  return (
    <div className="space-y-4">
      <p className="sr-only" role="status" aria-live="polite">
        {paused ? 'Simulasi dijeda.' : 'Simulasi berjalan.'} Total {formatIdrCompact(totalIdr)} untuk {profile.name}.
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            Total Tercetak ({elapsedSec.toFixed(1)} dtk)
          </span>
          <span className="font-mono text-2xl font-bold tabular-nums text-[var(--accent)] sm:text-3xl">
            {formatIdrCompact(totalIdr)}
          </span>
          <span className="ml-2 font-mono text-xs tabular-nums text-[var(--text-secondary)]">
            ({formatIdrCompact(profile.idrPerSecond)}/dtk · 1 lembar = {billScale.label})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => {
              sound.click();
              setPaused((p) => !p);
            }}
            className="min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]"
          >
            {paused ? 'Lanjutkan' : 'Jeda'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center gap-1.5 rounded-xl border border-transparent bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-px [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[var(--shadow-md)]"
          >
            <ResetIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {INCOME_PROFILES.map((item) => {
          const active = item.id === profile.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelectProfile(item.id)}
              className={`min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-xl border px-3 py-2 text-left transition-[transform,background-color,border-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.98] ${
                active
                  ? 'border-transparent bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-sm)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[var(--shadow-sm)]'
              }`}
            >
              <span className="block truncate text-xs font-bold">{item.name}</span>
              <span className={`block truncate font-mono text-[10px] ${active ? 'opacity-90' : 'text-[var(--text-secondary)]'}`}>
                {item.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      <MoneyCanvas
        idrPerSecond={profile.idrPerSecond}
        billScale={billScale}
        profileAccent={profile.accent}
        paused={paused}
        reducedMotion={reducedMotion}
        resetSignal={resetSignal}
      />

      <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-md)]">
        <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-[var(--text-secondary)]">
          Waktu untuk Membeli 10 Barang Pembanding
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {COMPARISON_ITEMS.map((item) => {
            const pct = Math.min(100, (totalIdr / item.priceIdr) * 100);
            const neededSec = item.priceIdr / profile.idrPerSecond;
            const bought = totalIdr >= item.priceIdr;
            return (
              <div key={item.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="truncate text-[var(--text-primary)]">{item.name}</span>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">{formatIdrCompact(item.priceIdr)}</span>
                </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--bg-surface)]" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label={`Progres ${item.name}`}>
                  <div
                    className={`h-full origin-left rounded-full transition-transform duration-100 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${bought ? 'bg-[#047857]' : 'bg-[var(--accent)]'}`}
                    style={{ transform: `scaleX(${pct / 100})` }}
                  />
                </div>
                <div className="mt-1 flex items-center justify-between font-mono text-[10px] tabular-nums">
                  <span className={bought ? 'font-bold text-[#047857]' : 'text-[var(--text-secondary)]'}>
                    {bought ? 'Terbeli' : `${pct.toFixed(pct < 1 ? 2 : 1)}%`}
                  </span>
                  <span className="text-[var(--text-secondary)]">Est. {formatDurationNeeded(neededSec)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
