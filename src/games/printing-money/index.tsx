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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[4px_4px_0px_var(--shadow)]">
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            Total Tercetak ({elapsedSec.toFixed(1)} dtk)
          </span>
          <span className="font-mono text-2xl font-bold tabular-nums text-[var(--accent)] sm:text-3xl">
            {formatIdrCompact(totalIdr)}
          </span>
          <span className="ml-2 font-mono text-xs text-[var(--muted)]">
            ({formatIdrCompact(profile.idrPerSecond)}/dtk · 1 lembar = {billScale.label})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sound.click();
              setPaused((p) => !p);
            }}
            className="min-h-[38px] cursor-pointer rounded-lg border-2 border-[var(--border)] bg-[var(--bg)] px-4 py-1.5 text-xs font-bold text-[var(--ink)] shadow-[3px_3px_0px_var(--shadow)]"
          >
            {paused ? 'Lanjutkan' : 'Jeda'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border-2 border-[var(--border)] bg-[var(--accent)] px-4 py-1.5 text-xs font-bold text-[var(--accent-ink)] shadow-[3px_3px_0px_var(--shadow)] hover:bg-[var(--accent-hover)]"
          >
            <ResetIcon className="h-3.5 w-3.5" />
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
              onClick={() => handleSelectProfile(item.id)}
              className={`cursor-pointer rounded-xl border-2 px-3 py-2 text-left transition-transform ${
                active
                  ? 'border-[var(--border)] bg-[var(--accent)] text-[var(--accent-ink)] shadow-[3px_3px_0px_var(--shadow)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:-translate-y-0.5'
              }`}
            >
              <span className="block truncate text-xs font-bold">{item.name}</span>
              <span className={`block truncate font-mono text-[10px] ${active ? 'opacity-90' : 'text-[var(--muted)]'}`}>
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

      <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 shadow-[4px_4px_0px_var(--shadow)]">
        <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-[var(--muted)]">
          Waktu untuk Membeli 10 Barang Pembanding
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {COMPARISON_ITEMS.map((item) => {
            const pct = Math.min(100, (totalIdr / item.priceIdr) * 100);
            const neededSec = item.priceIdr / profile.idrPerSecond;
            const bought = totalIdr >= item.priceIdr;
            return (
              <div key={item.id} className="rounded-xl border-2 border-[var(--border)]/25 bg-[var(--bg)] p-3">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="truncate text-[var(--ink)]">{item.name}</span>
                  <span className="font-mono text-[11px] text-[var(--muted)]">{formatIdrCompact(item.priceIdr)}</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full border border-[var(--border)]/40 bg-[var(--surface)]">
                  <div
                    className={`h-full transition-[width] duration-75 ${bought ? 'bg-[#10B981]' : 'bg-[var(--accent)]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="mt-1 flex items-center justify-between font-mono text-[10px]">
                  <span className={bought ? 'font-bold text-[#10B981]' : 'text-[var(--muted)]'}>
                    {bought ? 'Terbeli!' : `${pct.toFixed(pct < 1 ? 2 : 1)}%`}
                  </span>
                  <span className="text-[var(--muted)]">Est. {formatDurationNeeded(neededSec)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
