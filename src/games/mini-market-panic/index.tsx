import { useCallback, useEffect, useRef, useState } from 'react';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { formatIdr } from '../../engine/mathUtils';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { ChartCanvas } from './ChartCanvas';
import {
  SESSION_SECONDS,
  START_CASH,
  buyFraction,
  costPerLot,
  createMarket,
  netWorth,
  sellFraction,
  stepMarketPrice,
  unrealizedPl,
} from './marketEngine';
import type { MarketState } from './marketEngine';

const SLUG = 'mini-market-panic';
type Phase = 'menu' | 'playing' | 'done';

function formatClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default function MiniMarketPanic() {
  const sound = useSound();
  const [phase, setPhase] = useState<Phase>('menu');
  const [state, setState] = useState<MarketState>(() => createMarket());
  const [bestWorth, setBestWorth] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  const clearFlashSoon = useCallback(() => {
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => {
      setState((prev) => (prev.flash ? { ...prev, flash: null } : prev));
    }, 220);
  }, []);

  const startSession = useCallback(() => {
    setState(createMarket());
    setIsNewBest(false);
    setPhase('playing');
    sound.click();
  }, [sound]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setState((prev) => {
        const next: MarketState = { ...prev, history: [...prev.history] };
        stepMarketPrice(next, 0.35);
        return next;
      });
    }, 350);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing' || state.elapsedSec < SESSION_SECONDS) return;
    const worth = netWorth(state);
    const better = updateBestScore(SLUG, worth);
    setIsNewBest(better);
    setBestWorth(readBestScore(SLUG)?.value ?? worth);
    setPhase('done');
    sound.milestone();
  }, [phase, sound, state]);

  const actBuy = useCallback((frac: number) => {
    if (phase !== 'playing') return;
    setState((prev) => {
      const next = buyFraction(prev, frac);
      if (next === prev) return prev;
      sound.tone({ frequency: 680, durationSec: 0.05, volume: 0.035, type: 'triangle' });
      clearFlashSoon();
      return next;
    });
  }, [clearFlashSoon, phase, sound]);

  const actSell = useCallback((frac: number) => {
    if (phase !== 'playing') return;
    setState((prev) => {
      const next = sellFraction(prev, frac);
      if (next === prev) return prev;
      sound.tone({ frequency: 420, durationSec: 0.05, volume: 0.035, type: 'triangle' });
      clearFlashSoon();
      return next;
    });
  }, [clearFlashSoon, phase, sound]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '1') actBuy(0.25);
      else if (e.key === '2') actBuy(1);
      else if (e.key === '3') actSell(0.5);
      else if (e.key === '4') actSell(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [actBuy, actSell, phase]);

  const worth = netWorth(state);
  const uPl = unrealizedPl(state);
  const roi = ((worth - START_CASH) / START_CASH) * 100;
  const canBuyOneLot = state.cash >= costPerLot(state.price);
  const newsToneColor =
    state.activeNews?.tone === 'bull'
      ? 'bg-[#16A34A] text-white'
      : state.activeNews?.tone === 'bear'
        ? 'bg-[#DC2626] text-white'
        : 'bg-[#FBBF24] text-[#0F172A]';

  if (phase === 'menu') {
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-4">
        <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)]">
          <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Sesi Perdagangan 3 Menit</h2>
          <p className="text-sm text-[var(--muted)]">
            Modal awal {formatIdr(START_CASH)}. Baca ticker berita, beli saat harga terdiskon, jual sebelum panik melanda.
          </p>
          <p className="font-mono text-sm tabular-nums text-[var(--ink)]">
            Best Net Worth: {bestWorth > 0 ? formatIdr(bestWorth) : '--'}
          </p>
          <button
            type="button"
            onClick={startSession}
            className="min-h-[44px] cursor-pointer touch-manipulation rounded-xl bg-[var(--accent)] px-6 py-3 font-bold text-[var(--accent-ink)] shadow-[var(--shadow-md)] transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] active:translate-y-0 active:scale-[0.97] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
          >
            Mulai Trading
          </button>
        </section>
      </div>
    );
  }

  if (phase === 'done') {
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-4">
        <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)]">
          <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold text-[var(--ink)]">
            <TrophyIcon className="h-7 w-7 text-[#EAB308]" /> Bel Penutupan!
          </h2>
          <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-[var(--ink)]">
              <div className="text-[11px] uppercase text-[var(--muted)]">Kekayaan Akhir</div>
              <div className="text-xl font-bold">{formatIdr(worth)}</div>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-[var(--ink)]">
              <div className="text-[11px] uppercase text-[var(--muted)]">ROI Sesi</div>
              <div className={`text-xl font-bold ${roi >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                {roi >= 0 ? '+' : ''}{roi.toFixed(2)}%
              </div>
            </div>
          </div>
          <p className="font-mono text-sm tabular-nums text-[var(--ink)]">
            Transaksi: {state.trades}  •  Terbaik: {formatIdr(bestWorth)}
            {isNewBest ? <span className="ml-2 rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-ink)]">REKOR BARU</span> : null}
          </p>
          <button
            type="button"
            onClick={startSession}
            className="flex min-h-[44px] cursor-pointer touch-manipulation items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] active:translate-y-0 active:scale-[0.97] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
          >
            <ResetIcon className="h-4 w-4" /> Sesi Baru
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-3 p-4">
      <div className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2.5 font-mono text-xs font-bold shadow-[var(--shadow-sm)] ${newsToneColor}`}>
        <span className="uppercase">{state.activeNews?.tone === 'bull' ? 'BULLISH' : state.activeNews?.tone === 'bear' ? 'BEARISH' : 'VOLATIL'}</span>
        <span className="text-center font-sans text-sm font-bold" aria-live="polite">{state.activeNews?.headline}</span>
        <span aria-live="polite">{formatClock(SESSION_SECONDS - state.elapsedSec)}</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 font-mono tabular-nums sm:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 text-[var(--ink)] shadow-[var(--shadow-sm)]">
          <div className="text-[10px] uppercase text-[var(--muted)]">Harga / Lembar</div>
          <div className="text-lg font-bold">{formatIdr(state.price)}</div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 text-[var(--ink)] shadow-[var(--shadow-sm)]">
          <div className="text-[10px] uppercase text-[var(--muted)]">Kas Tersedia</div>
          <div className="text-lg font-bold">{formatIdr(state.cash, true)}</div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 text-[var(--ink)] shadow-[var(--shadow-sm)]">
          <div className="text-[10px] uppercase text-[var(--muted)]">Lot / Avg</div>
          <div className="text-sm font-bold">{state.lots} lot / {state.lots > 0 ? Math.round(state.avgCost).toLocaleString('id-ID') : '-'}</div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 text-[var(--ink)] shadow-[var(--shadow-sm)]">
          <div className="text-[10px] uppercase text-[var(--muted)]">Total Aset ({roi >= 0 ? '+' : ''}{roi.toFixed(1)}%)</div>
          <div className={`text-lg font-bold ${worth >= START_CASH ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>{formatIdr(worth, true)}</div>
        </div>
      </div>

      <ChartCanvas history={state.history} avgCost={state.avgCost} lots={state.lots} flash={state.flash} />

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <button type="button" disabled={!canBuyOneLot} onClick={() => actBuy(0.25)} className="min-h-[44px] cursor-pointer touch-manipulation rounded-xl border border-[#86EFAC] bg-[#DCFCE7] py-2.5 font-mono text-xs font-extrabold text-[#14532D] shadow-[var(--shadow-sm)] transition-[transform,filter] duration-150 ease-[var(--ease-out-expo)] active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 disabled:opacity-40 [@media(hover:hover)_and_(pointer:fine)]:hover:brightness-95">
          [1] Beli 25%
        </button>
        <button type="button" disabled={!canBuyOneLot} onClick={() => actBuy(1)} className="min-h-[44px] cursor-pointer touch-manipulation rounded-xl bg-[#16A34A] py-2.5 font-mono text-xs font-extrabold text-white shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 disabled:opacity-40 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#15803D]">
          [2] All-In
        </button>
        <button type="button" disabled={state.lots === 0} onClick={() => actSell(0.5)} className="min-h-[44px] cursor-pointer touch-manipulation rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] py-2.5 font-mono text-xs font-extrabold text-[#7F1D1D] shadow-[var(--shadow-sm)] transition-[transform,filter] duration-150 ease-[var(--ease-out-expo)] active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 disabled:opacity-40 [@media(hover:hover)_and_(pointer:fine)]:hover:brightness-95">
          [3] Jual 50%
        </button>
        <button type="button" disabled={state.lots === 0} onClick={() => actSell(1)} className="min-h-[44px] cursor-pointer touch-manipulation rounded-xl bg-[#DC2626] py-2.5 font-mono text-xs font-extrabold text-white shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 disabled:opacity-40 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#B91C1C]">
          [4] Jual Semua
        </button>
      </div>

      <div className="flex flex-wrap justify-between gap-2 font-mono text-xs tabular-nums text-[var(--muted)]" aria-live="polite">
        <span>Unrealized P/L: <strong className={uPl >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}>{formatIdr(uPl, true)}</strong></span>
        <span>Realized P/L: <strong className={state.realizedPl >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}>{formatIdr(state.realizedPl, true)}</strong></span>
      </div>
    </div>
  );
}
