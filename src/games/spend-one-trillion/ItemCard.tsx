import { ItemSvg } from './ItemSvg';
import { QuantityInput } from './QuantityInput';
import type { ShopItem } from './data';

interface Props {
  item: ShopItem;
  qty: number;
  priceText: string;
  canBuy: boolean;
  maxAffordable: number;
  onSetQty: (item: ShopItem, requested: number) => void;
}

const ACTION_BUTTON =
  'inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border border-[var(--border)] px-2 text-xs font-bold transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100';

export function ItemCard({ item, qty, priceText, canBuy, maxAffordable, onSetQty }: Props) {
  return (
    <article className="flex flex-col justify-between gap-3 border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-sm)]">
      <div className="flex items-center gap-3">
        <ItemSvg item={item} />
        <div className="min-w-0">
          <h3 className="truncate font-display text-sm font-bold text-[var(--ink)]">{item.name}</h3>
          <p className="mt-1 inline-block bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-xs font-bold tabular-nums text-[var(--accent-soft-ink)]">
            {priceText}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-[1fr_72px_1fr] gap-2">
        <button
          type="button"
          disabled={qty === 0}
          aria-label={`Jual satu ${item.name}`}
          onClick={() => onSetQty(item, qty - 1)}
          className={`${ACTION_BUTTON} bg-[#FEE2E2] text-[#0F172A] [@media(hover:hover)_and_(pointer:fine)]:enabled:hover:bg-[#FECACA]`}
        >
          Jual
        </button>
        <QuantityInput
          value={qty}
          max={maxAffordable}
          label={`Jumlah ${item.name}`}
          onCommit={(next) => onSetQty(item, next)}
        />
        <button
          type="button"
          disabled={!canBuy}
          aria-label={`Beli satu ${item.name}`}
          onClick={() => onSetQty(item, qty + 1)}
          className={`${ACTION_BUTTON} bg-[var(--status-success-solid)] text-[var(--status-solid-ink)]`}
        >
          Beli
        </button>
      </div>
    </article>
  );
}
