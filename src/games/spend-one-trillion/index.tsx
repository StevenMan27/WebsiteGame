import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { damp } from '../../engine/juice';
import { formatIdr, formatUsd } from '../../engine/mathUtils';
import { ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { updateBestScore } from '../../engine/useStorage';
import { BalanceHeader } from './BalanceHeader';
import type { DeltaTag } from './BalanceHeader';
import { ItemCard } from './ItemCard';
import { ReceiptPanel } from './ReceiptPanel';
import { INITIAL_BUDGET, SHOP_ITEMS, itemPrice } from './data';
import type { Currency, ShopItem } from './data';

const SLUG = 'spend-one-trillion';
const BALANCE_UI_INTERVAL = 1 / 12;
const PARTICLE_WINDOW_MS = 1800;

export default function SpendOneTrillion() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [currency, setCurrency] = useState<Currency>('IDR');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [displayBalance, setDisplayBalance] = useState<number>(INITIAL_BUDGET.IDR);
  const [deltaTag, setDeltaTag] = useState<DeltaTag | null>(null);
  const [pendingCurrency, setPendingCurrency] = useState<Currency | null>(null);
  const [particlesActive, setParticlesActive] = useState<boolean>(false);

  const deltaIdRef = useRef<number>(0);
  const shownBalRef = useRef<number>(INITIAL_BUDGET.IDR);
  const lastBalTextRef = useRef<number>(INITIAL_BUDGET.IDR);
  const uiAccRef = useRef<number>(0);
  const particleUntilRef = useRef<number>(0);
  const activePointerRef = useRef<number | null>(null);
  const poolRef = useRef<ParticlePool>(new ParticlePool());
  const { canvasRef, metrics, getContext, clear } = useCanvas({ touchNone: true });

  const totalBudget = INITIAL_BUDGET[currency];
  const spent = useMemo(
    () => SHOP_ITEMS.reduce((sum, it) => sum + (cart[it.id] ?? 0) * itemPrice(it, currency), 0),
    [cart, currency],
  );
  const balance = Math.max(0, totalBudget - spent);
  const spentPct = Math.min(100, (spent / totalBudget) * 100);
  const fmt = useCallback((n: number): string => (currency === 'IDR' ? formatIdr(n) : formatUsd(n)), [currency]);

  const loopPaused = displayBalance === balance && !particlesActive;

  useGameLoop(
    (dt) => {
      const nextShown = reducedMotion ? balance : damp(shownBalRef.current, balance, 10, dt);
      shownBalRef.current = Math.abs(nextShown - balance) < 1 ? balance : nextShown;

      uiAccRef.current += dt;
      if (uiAccRef.current >= BALANCE_UI_INTERVAL) {
        uiAccRef.current = 0;
        const rounded = Math.round(shownBalRef.current);
        if (rounded !== lastBalTextRef.current) {
          lastBalTextRef.current = rounded;
          setDisplayBalance(rounded);
        }
      }

      if (reducedMotion) return;
      const until = particleUntilRef.current;
      if (until <= 0) return;
      const ctx = getContext();
      if (ctx && metrics.width > 0) {
        poolRef.current.update(dt);
        clear();
        poolRef.current.render(ctx);
      }
      if (performance.now() >= until) {
        particleUntilRef.current = 0;
        poolRef.current.clear();
        clear();
        setParticlesActive(false);
      }
    },
    { paused: loopPaused },
  );

  useEffect(() => {
    if (!reducedMotion) return;
    particleUntilRef.current = 0;
    poolRef.current.clear();
    clear();
    setParticlesActive(false);
  }, [reducedMotion, clear]);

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
        particleUntilRef.current = performance.now() + PARTICLE_WINDOW_MS;
        setParticlesActive(true);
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
    setPendingCurrency(null);
    setCart(nextCart);
    updateBestScore(SLUG, Math.round((nextSpent / totalBudget) * 1000) / 10);
    sound.tone({ frequency: diff > 0 ? 620 : 380, durationSec: 0.04, volume: 0.03, type: 'triangle' });
    emitDelta(Math.abs(diff) * price, diff > 0, nextBalance);
  }, [balance, cart, currency, emitDelta, sound, spent, totalBudget]);

  const clearParticles = useCallback((): void => {
    particleUntilRef.current = 0;
    poolRef.current.clear();
    clear();
    setParticlesActive(false);
  }, [clear]);

  const applyCurrency = useCallback((next: Currency): void => {
    setCurrency(next);
    setCart({});
    setPendingCurrency(null);
    shownBalRef.current = INITIAL_BUDGET[next];
    lastBalTextRef.current = INITIAL_BUDGET[next];
    uiAccRef.current = 0;
    setDisplayBalance(INITIAL_BUDGET[next]);
    setDeltaTag(null);
    clearParticles();
    sound.click();
  }, [clearParticles, sound]);

  const selectCurrency = (next: Currency): void => {
    if (next === currency) {
      setPendingCurrency(null);
      return;
    }
    if (pendingCurrency === next) {
      applyCurrency(next);
      return;
    }
    if (Object.keys(cart).length > 0) {
      setPendingCurrency(next);
      sound.click();
      return;
    }
    applyCurrency(next);
  };

  const confirmCurrency = (): void => {
    if (!pendingCurrency) return;
    applyCurrency(pendingCurrency);
  };

  const cancelCurrency = (): void => {
    setPendingCurrency(null);
    sound.click();
  };

  const resetAll = (): void => {
    setCart({});
    setPendingCurrency(null);
    shownBalRef.current = totalBudget;
    lastBalTextRef.current = totalBudget;
    uiAccRef.current = 0;
    setDisplayBalance(totalBudget);
    setDeltaTag(null);
    clearParticles();
    sound.click();
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    activePointerRef.current = event.pointerId;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic or detached pointer capture can fail; ignore.
    }
    if (reducedMotion) return;
    poolRef.current.sparkImpact(event.clientX, event.clientY, '#FBBF24', 10);
    particleUntilRef.current = performance.now() + PARTICLE_WINDOW_MS;
    setParticlesActive(true);
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (activePointerRef.current !== event.pointerId) return;
    activePointerRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Pointer may already be released on cancel; ignore.
    }
  };

  const handleExportResult = useCallback((ok: boolean): void => {
    if (ok) sound.success();
    else sound.error();
  }, [sound]);

  return (
    <div
      className="relative mx-auto max-w-6xl space-y-5 p-4"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 h-full w-full" />

      <BalanceHeader
        balanceText={fmt(displayBalance)}
        finalBalanceText={fmt(balance)}
        deltaTag={deltaTag}
        reducedMotion={reducedMotion}
        currency={currency}
        pendingCurrency={pendingCurrency}
        onSelectCurrency={selectCurrency}
        onConfirmCurrency={confirmCurrency}
        onCancelCurrency={cancelCurrency}
        onReset={resetAll}
      />

      <div
        role="progressbar"
        aria-label="Persentase anggaran terpakai"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(spentPct)}
        className="h-3 w-full overflow-hidden border border-[var(--border)] bg-[var(--surface)]"
      >
        <div
          className="h-full origin-left bg-[var(--accent)] transition-transform duration-200 ease-[var(--ease-out-expo)]"
          style={{ transform: `scaleX(${spentPct / 100})` }}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SHOP_ITEMS.map((item) => {
          const qty = cart[item.id] ?? 0;
          const price = itemPrice(item, currency);
          const maxAffordable = qty + Math.floor(balance / price);
          return (
            <ItemCard
              key={item.id}
              item={item}
              qty={qty}
              priceText={fmt(price)}
              canBuy={balance >= price}
              maxAffordable={maxAffordable}
              onSetQty={setItemQty}
            />
          );
        })}
      </div>

      <ReceiptPanel
        cart={cart}
        currency={currency}
        spent={spent}
        balance={balance}
        spentPct={spentPct}
        onExportResult={handleExportResult}
      />
    </div>
  );
}
