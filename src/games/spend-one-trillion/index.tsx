import { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon } from '../../app/components/Icons';
import { damp } from '../../engine/juice';
import { formatIdr, formatUsd } from '../../engine/mathUtils';
import { ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { updateBestScore } from '../../engine/useStorage';
import { ItemSvg } from './ItemSvg';
import { ReceiptPanel } from './ReceiptPanel';
import { INITIAL_BUDGET, SHOP_ITEMS, itemPrice } from './data';
import type { Currency, ShopItem } from './data';

const SLUG = 'spend-one-trillion';

export default function SpendOneTrillion() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [currency, setCurrency] = useState<Currency>('IDR');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [displayBalance, setDisplayBalance] = useState<number>(INITIAL_BUDGET.IDR);
  const [deltaTag, setDeltaTag] = useState<{ id: number; text: string; spend: boolean } | null>(null);

  const deltaIdRef = useRef<number>(0);
  const shownBalRef = useRef<number>(INITIAL_BUDGET.IDR);
  const lastBalTextRef = useRef<number>(INITIAL_BUDGET.IDR);
  const poolRef = useRef<ParticlePool>(new ParticlePool());
  const { canvasRef, metrics, getContext, clear } = useCanvas();

  const totalBudget = INITIAL_BUDGET[currency];
  const spent = useMemo(
    () => SHOP_ITEMS.reduce((sum, it) => sum + (cart[it.id] ?? 0) * itemPrice(it, currency), 0),
    [cart, currency],
  );
  const balance = Math.max(0, totalBudget - spent);
  const spentPct = Math.min(100, (spent / totalBudget) * 100);
  const fmt = useCallback((n: number): string => (currency === 'IDR' ? formatIdr(n) : formatUsd(n)), [currency]);

  useGameLoop((dt) => {
    const nextShown = reducedMotion ? balance : damp(shownBalRef.current, balance, 10, dt);
    shownBalRef.current = Math.abs(nextShown - balance) < 1 ? balance : nextShown;
    if (Math.abs(shownBalRef.current - lastBalTextRef.current) >= 1) {
      lastBalTextRef.current = shownBalRef.current;
      setDisplayBalance(Math.round(shownBalRef.current));
    }
    const ctx = getContext();
    if (ctx && metrics.width > 0) {
      poolRef.current.update(dt);
      clear();
      poolRef.current.render(ctx);
    }
  });

  const emitDelta = useCallback((amount: number, spend: boolean, nextBalance: number) => {
    deltaIdRef.current += 1;
    setDeltaTag({
      id: deltaIdRef.current,
      text: `${spend ? '-' : '+'}${currency === 'IDR' ? formatIdr(amount, true) : formatUsd(amount, true)}`,
      spend,
    });
    if (nextBalance === 0 && spend) {
      sound.milestone();
      if (!reducedMotion && metrics.width > 0) {
        poolRef.current.confettiBurst(metrics.width / 2, 120, 48);
      }
    }
  }, [currency, metrics.width, reducedMotion, sound]);

  const setItemQty = useCallback((item: ShopItem, requested: number) => {
    const price = itemPrice(item, currency);
    const currentQty = cart[item.id] ?? 0;
    const maxAffordable = currentQty + Math.floor(balance / price);
    const clamped = Math.max(0, Math.min(maxAffordable, Number.isFinite(requested) ? Math.floor(requested) : 0));
    if (clamped === currentQty) return;
    const diff = clamped - currentQty;
    const nextCart = { ...cart };
    if (clamped === 0) delete nextCart[item.id];
    else nextCart[item.id] = clamped;
    const nextSpent = spent + diff * price;
    const nextBalance = Math.max(0, totalBudget - nextSpent);
    setCart(nextCart);
    updateBestScore(SLUG, Math.round((nextSpent / totalBudget) * 1000) / 10);
    sound.tone({ frequency: diff > 0 ? 620 : 380, durationSec: 0.04, volume: 0.03, type: 'triangle' });
    emitDelta(Math.abs(diff) * price, diff > 0, nextBalance);
  }, [balance, cart, currency, emitDelta, sound, spent, totalBudget]);

  const switchCurrency = (next: Currency): void => {
    if (next === currency) return;
    setCurrency(next);
    setCart({});
    shownBalRef.current = INITIAL_BUDGET[next];
    lastBalTextRef.current = INITIAL_BUDGET[next];
    setDisplayBalance(INITIAL_BUDGET[next]);
    setDeltaTag(null);
    sound.click();
  };

  const resetAll = (): void => {
    setCart({});
    shownBalRef.current = totalBudget;
    lastBalTextRef.current = totalBudget;
    setDisplayBalance(totalBudget);
    setDeltaTag(null);
    poolRef.current.clear();
    sound.click();
  };

  return (
    <div className="relative mx-auto max-w-6xl space-y-5 p-4">
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-30 h-full w-full" />

      <div className="sticky top-2 z-20 flex flex-wrap items-center justify-between gap-3 border-2 border-[var(--border)] bg-[#0F172A] px-4 py-3 text-white shadow-[4px_4px_0px_var(--shadow)]">
        <div className="relative">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">Sisa Saldo</div>
          <div className="font-mono text-2xl font-extrabold tabular-nums text-[#4ADE80] sm:text-3xl">
            {fmt(displayBalance)}
          </div>
          <AnimatePresence>
            {deltaTag && (
              <motion.span
                key={deltaTag.id}
                initial={{ opacity: 1, y: 0 }}
                animate={{ opacity: 0, y: -22 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.7 }}
                className={`pointer-events-none absolute -right-2 top-0 font-mono text-xs font-bold ${
                  deltaTag.spend ? 'text-[#F87171]' : 'text-[#4ADE80]'
                }`}
              >
                {deltaTag.text}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['IDR', 'USD'] as const).map((cur) => (
            <button
              key={cur}
              type="button"
              aria-pressed={currency === cur}
              onClick={() => switchCurrency(cur)}
              className={`border-2 border-white px-3 py-1 font-mono text-xs font-bold ${
                currency === cur ? 'bg-[#2563EB] text-white' : 'bg-transparent text-white'
              }`}
            >
              {cur === 'IDR' ? 'Rp 1T' : '$100B'}
            </button>
          ))}
          <button
            type="button"
            onClick={resetAll}
            className="flex items-center gap-1 border-2 border-white px-3 py-1 text-xs font-bold text-white"
          >
            <ResetIcon className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      <div className="h-3 w-full overflow-hidden border-2 border-[var(--border)] bg-[var(--surface)]">
        <div className="h-full bg-[var(--accent)] transition-all duration-200" style={{ width: `${spentPct}%` }} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SHOP_ITEMS.map((item) => {
          const qty = cart[item.id] ?? 0;
          const price = itemPrice(item, currency);
          const canBuy = balance >= price;
          return (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-3 border-2 border-[var(--border)] bg-[var(--surface)] p-3 shadow-[4px_4px_0px_var(--shadow)]"
            >
              <div className="flex items-center gap-3">
                <ItemSvg item={item} />
                <div className="min-w-0">
                  <h3 className="truncate font-display text-sm font-bold text-[var(--ink)]">{item.name}</h3>
                  <p className="font-mono text-xs font-bold tabular-nums text-[var(--accent)]">{fmt(price)}</p>
                </div>
              </div>
              <div className="grid grid-cols-[1fr_72px_1fr] gap-2">
                <button
                  type="button"
                  disabled={qty === 0}
                  onClick={() => setItemQty(item, qty - 1)}
                  className="border-2 border-[var(--border)] bg-[#FEE2E2] py-1.5 text-xs font-bold text-[#0F172A] disabled:opacity-40"
                >
                  Jual
                </button>
                <input
                  type="number"
                  min={0}
                  value={qty}
                  aria-label={`Jumlah ${item.name}`}
                  onChange={(e) => setItemQty(item, Number(e.target.value))}
                  className="w-full border-2 border-[var(--border)] bg-[var(--bg)] px-1 py-1 text-center font-mono text-xs font-bold tabular-nums text-[var(--ink)]"
                />
                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => setItemQty(item, qty + 1)}
                  className="border-2 border-[var(--border)] bg-[#16A34A] py-1.5 text-xs font-bold text-white disabled:opacity-40"
                >
                  Beli
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <ReceiptPanel
        cart={cart}
        currency={currency}
        spent={spent}
        balance={balance}
        spentPct={spentPct}
        onExportDone={() => sound.success()}
      />
    </div>
  );
}
