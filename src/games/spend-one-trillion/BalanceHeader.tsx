import { AnimatePresence, motion } from 'framer-motion';
import type { Transition } from 'framer-motion';
import { ResetIcon } from '../../app/components/Icons';
import { EASE_OUT_EXPO, resolveTransition } from '../../engine/motionPresets';
import type { Currency } from './data';

export interface DeltaTag {
  id: number;
  text: string;
  spend: boolean;
}

const DELTA_TRANSITION: Transition = {
  duration: 0.7,
  ease: EASE_OUT_EXPO,
};

const CURRENCIES: readonly Currency[] = ['IDR', 'USD'];

const CURRENCY_LABELS: Record<Currency, string> = {
  IDR: 'Rp 1T',
  USD: '$100B',
};

const CURRENCY_NAMES: Record<Currency, string> = {
  IDR: 'IDR (Rp 1T)',
  USD: 'USD ($100B)',
};

interface Props {
  balanceText: string;
  finalBalanceText: string;
  deltaTag: DeltaTag | null;
  reducedMotion: boolean;
  currency: Currency;
  pendingCurrency: Currency | null;
  onSelectCurrency: (next: Currency) => void;
  onConfirmCurrency: () => void;
  onCancelCurrency: () => void;
  onReset: () => void;
}

const CONTROL_BASE =
  'inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center gap-1 border border-white px-3 py-1 text-xs font-bold text-white transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.97]';

const CONTROL_GHOST = `${CONTROL_BASE} bg-transparent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/10`;

export function BalanceHeader({
  balanceText,
  finalBalanceText,
  deltaTag,
  reducedMotion,
  currency,
  pendingCurrency,
  onSelectCurrency,
  onConfirmCurrency,
  onCancelCurrency,
  onReset,
}: Props) {
  return (
    <div className="sticky top-2 z-20 flex flex-wrap items-center justify-between gap-3 border border-[var(--border)] bg-[#0F172A] px-4 py-3 text-white shadow-[var(--shadow-md)]">
      <div className="relative">
        <div className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">Sisa Saldo</div>
        <div
          aria-hidden="true"
          className="font-mono text-2xl font-extrabold tabular-nums text-[#4ADE80] sm:text-3xl"
        >
          {balanceText}
        </div>
        <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          Sisa saldo {finalBalanceText}
        </span>
        <AnimatePresence>
          {deltaTag && (
            <motion.span
              key={deltaTag.id}
              aria-hidden="true"
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 0, y: reducedMotion ? 0 : -22 }}
              exit={{ opacity: 0 }}
              transition={resolveTransition(DELTA_TRANSITION, reducedMotion)}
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
        {CURRENCIES.map((cur) => (
          <button
            key={cur}
            type="button"
            aria-pressed={currency === cur}
            onClick={() => onSelectCurrency(cur)}
            className={`${currency === cur ? `${CONTROL_BASE} bg-[#2563EB]` : CONTROL_GHOST} font-mono`}
          >
            {CURRENCY_LABELS[cur]}
          </button>
        ))}
        <button type="button" onClick={onReset} className={CONTROL_GHOST}>
          <ResetIcon className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      {pendingCurrency && (
        <div className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-white/25 pt-2 text-xs font-semibold text-white">
          <span role="status" aria-live="polite">
            Ganti ke {CURRENCY_NAMES[pendingCurrency]}? Keranjang akan dikosongkan.
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onConfirmCurrency}
              className={`${CONTROL_BASE} bg-[#2563EB]`}
            >
              Ya, ganti
            </button>
            <button type="button" onClick={onCancelCurrency} className={CONTROL_GHOST}>
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
