import { CheckIcon, DownloadIcon } from '../../app/components/Icons';
import { drawRoundedRect, renderAndExportPng } from '../../engine/exportCanvasPng';
import { formatIdr, formatUsd } from '../../engine/mathUtils';
import { SHOP_BADGES, SHOP_ITEMS, itemPrice } from './data';
import type { Currency } from './data';

interface Props {
  cart: Record<string, number>;
  currency: Currency;
  spent: number;
  balance: number;
  spentPct: number;
  onExportDone: () => void;
}

export function ReceiptPanel({ cart, currency, spent, balance, spentPct, onExportDone }: Props) {
  const fmt = (n: number): string => (currency === 'IDR' ? formatIdr(n) : formatUsd(n));
  const lines = SHOP_ITEMS.filter((it) => (cart[it.id] ?? 0) > 0).map((it) => {
    const qty = cart[it.id] ?? 0;
    return { item: it, qty, subtotal: qty * itemPrice(it, currency) };
  });

  const exportPng = async (): Promise<void> => {
    const shown = lines.slice(0, 18);
    const height = Math.max(420, 220 + shown.length * 28);
    await renderAndExportPng(640, height, 'struk-1-triliun', (ctx, w, h) => {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, 40, 32, w - 80, h - 64, 4);
      ctx.fill();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = '800 24px "Space Grotesk", sans-serif';
      ctx.fillText('STRUK BELANJA MILIARDER', 68, 82);
      ctx.fillStyle = '#475569';
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText(`MATA UANG: ${currency}  |  TERPAKAI: ${spentPct.toFixed(1)}%`, 68, 108);

      let y = 148;
      ctx.font = '600 14px "JetBrains Mono", monospace';
      shown.forEach(({ item, qty, subtotal }) => {
        ctx.fillStyle = '#0F172A';
        ctx.fillText(`${item.name.slice(0, 22)} x${qty}`, 68, y);
        ctx.textAlign = 'right';
        ctx.fillText(fmt(subtotal), w - 68, y);
        ctx.textAlign = 'left';
        y += 28;
      });
      if (lines.length > shown.length) {
        ctx.fillStyle = '#64748B';
        ctx.fillText(`... dan ${lines.length - shown.length} jenis barang lainnya`, 68, y);
        y += 26;
      }

      ctx.strokeStyle = '#0F172A';
      ctx.beginPath();
      ctx.moveTo(68, y + 6);
      ctx.lineTo(w - 68, y + 6);
      ctx.stroke();
      ctx.fillStyle = '#2563EB';
      ctx.font = '800 20px "JetBrains Mono", monospace';
      ctx.fillText('TOTAL', 68, y + 40);
      ctx.textAlign = 'right';
      ctx.fillText(fmt(spent), w - 68, y + 40);
      ctx.textAlign = 'left';
    });
    onExportDone();
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section className="space-y-3 border-2 border-[var(--border)] bg-[var(--surface)] p-4 shadow-[4px_4px_0px_var(--shadow)]">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-xl font-bold text-[var(--ink)]">Struk Belanja</h3>
          <button
            type="button"
            disabled={lines.length === 0}
            onClick={() => void exportPng()}
            className="flex items-center gap-1.5 border-2 border-[var(--border)] bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--accent-ink)] disabled:opacity-40"
          >
            <DownloadIcon className="h-3.5 w-3.5" /> Download PNG
          </button>
        </div>
        {lines.length === 0 ? (
          <p className="py-4 text-sm text-[var(--muted)]">Belum ada barang di keranjang.</p>
        ) : (
          <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1 font-mono text-xs tabular-nums">
            {lines.map(({ item, qty, subtotal }) => (
              <div key={item.id} className="flex items-center justify-between border-b border-dashed border-[var(--border)]/30 py-1 text-[var(--ink)]">
                <span>{item.name} <strong className="text-[var(--accent)]">x{qty}</strong></span>
                <span className="font-bold">{fmt(subtotal)}</span>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between border-t-2 border-[var(--border)] pt-2 font-mono text-sm font-extrabold tabular-nums text-[var(--ink)]">
          <span>TOTAL ({spentPct.toFixed(1)}%)</span>
          <span>{fmt(spent)}</span>
        </div>
      </section>

      <section className="space-y-3 border-2 border-[var(--border)] bg-[var(--surface)] p-4 shadow-[4px_4px_0px_var(--shadow)]">
        <h3 className="font-display text-xl font-bold text-[var(--ink)]">10 Badge Rahasia</h3>
        <div className="grid grid-cols-2 gap-2">
          {SHOP_BADGES.map((badge) => {
            const unlocked = badge.check(cart, spentPct, balance);
            return (
              <div
                key={badge.id}
                className={`flex items-center gap-2 border-2 px-2.5 py-2 text-xs font-bold ${
                  unlocked
                    ? 'border-[var(--border)] bg-[#DCFCE7] text-[#0F172A]'
                    : 'border-[var(--border)]/30 bg-[var(--bg)] text-[var(--muted)]'
                }`}
              >
                <span className={`flex h-4 w-4 shrink-0 items-center justify-center border border-[#0F172A] ${unlocked ? 'bg-[#16A34A] text-white' : ''}`}>
                  {unlocked ? <CheckIcon className="h-3 w-3" /> : null}
                </span>
                <span>{badge.label}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
