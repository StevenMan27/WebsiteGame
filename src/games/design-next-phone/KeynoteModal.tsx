import { useState } from 'react';
import { motion } from 'framer-motion';
import { CloseIcon, DownloadIcon } from '../../app/components/Icons';
import { drawRoundedRect, renderAndExportPng } from '../../engine/exportCanvasPng';
import { formatUsd } from '../../engine/mathUtils';
import { resolveTransition, TRANSITION_FAST } from '../../engine/motionPresets';
import { sanitizeUserText } from '../../engine/security';
import { buildReviews } from './data';

interface Props {
  price: number;
  weight: number;
  battery: number;
  partCount: number;
  partIds: readonly string[];
  colorHex: string;
  reducedMotion: boolean;
  onClose: () => void;
  onLaunched: (name: string) => void;
}

export function KeynoteModal({
  price,
  weight,
  battery,
  partCount,
  partIds,
  colorHex,
  reducedMotion,
  onClose,
  onLaunched,
}: Props) {
  const [rawName, setRawName] = useState<string>('NovaPhone Ultra X');
  const [launched, setLaunched] = useState<boolean>(false);

  const productName = sanitizeUserText(rawName, 40) || 'Ponsel Misterius';
  const reviews = buildReviews(productName, price, weight, battery, partIds);

  const launchNow = (): void => {
    setLaunched(true);
    onLaunched(productName);
  };

  const exportPoster = async (): Promise<void> => {
    await renderAndExportPng(900, 520, `poster-${productName.toLowerCase()}`, (ctx, w, h) => {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, w, h);
      const spot = ctx.createRadialGradient(w * 0.25, h * 0.45, 20, w * 0.25, h * 0.45, 320);
      spot.addColorStop(0, 'rgba(37,99,235,0.45)');
      spot.addColorStop(1, 'rgba(15,23,42,0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = colorHex;
      drawRoundedRect(ctx, 96, 86, 176, 336, 26);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#60A5FA';
      ctx.font = '700 16px "JetBrains Mono", monospace';
      ctx.fillText('KEYNOTE LAUNCH EDITION', 330, 128);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 44px "Space Grotesk", sans-serif';
      ctx.fillText(productName.slice(0, 22), 330, 190);
      ctx.fillStyle = '#FBBF24';
      ctx.font = '800 36px "JetBrains Mono", monospace';
      ctx.fillText(formatUsd(price), 330, 250);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText(`KOMPONEN : ${partCount}`, 330, 314);
      ctx.fillText(`BERAT    : ${weight} gram`, 330, 348);
      ctx.fillText(`BATERAI  : ${battery} mAh`, 330, 382);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/85 p-4" role="dialog" aria-modal="true" aria-label="Keynote Launch">
      <motion.div
        initial={reducedMotion ? false : { scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={resolveTransition(TRANSITION_FAST, reducedMotion)}
        className="relative max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto border border-white bg-[#0B1120] p-6 text-white shadow-[var(--shadow-md)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-4 top-4 inline-flex h-11 w-11 min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border border-white/40 p-1 text-white transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/10"
        >
          <CloseIcon className="h-4 w-4" />
        </button>

        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#60A5FA]">
          One More Thing...
        </p>

        {!launched ? (
          <div className="space-y-4">
            <h2 className="font-display text-3xl font-extrabold">Beri Nama Ponsel Anda</h2>
            <p className="text-sm text-[#CBD5E1]">
              {partCount} komponen terpasang | Estimasi {formatUsd(price)} | {weight}g | {battery} mAh
            </p>
            <input
              type="text"
              maxLength={40}
              value={rawName}
              onChange={(e) => setRawName(sanitizeUserText(e.target.value, 40))}
              placeholder="Contoh: MegaPhone 16 Pro Max"
              aria-label="Nama produk"
              className="min-h-[44px] w-full touch-manipulation border border-white bg-[#1E293B] px-4 py-3 font-display text-lg font-bold text-white outline-none focus:border-[#60A5FA]"
            />
            <button
              type="button"
              onClick={launchNow}
              className="min-h-[44px] touch-manipulation border border-white bg-[#2563EB] px-6 py-3 font-bold text-white shadow-[var(--shadow-sm)] transition-colors"
            >
              Luncurkan Sekarang
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div
              className="border border-white/30 p-5 text-center"
              style={{ background: 'radial-gradient(circle at center, rgba(37,99,235,0.45), rgba(15,23,42,0.95))' }}
            >
              <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{productName}</h2>
              <p className="mt-2 font-mono text-2xl font-bold text-[#FBBF24]">{formatUsd(price)}</p>
              <p className="mt-1 font-mono text-xs text-[#CBD5E1]">
                {partCount} komponen | {weight} gram | {battery} mAh
              </p>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
                Ulasan Media Teknologi
              </h3>
              {reviews.map((rev) => (
                <div key={rev.outlet} className="border border-white/25 bg-[#1E293B] p-3">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="font-bold text-[#60A5FA]">{rev.outlet}</span>
                    <span className="bg-[#FBBF24] px-2 py-0.5 font-extrabold text-[#0F172A]">{rev.score}</span>
                  </div>
                  <p className="mt-1 text-sm text-[#E2E8F0]">{rev.quote}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void exportPoster()}
                className="inline-flex min-h-[44px] touch-manipulation items-center gap-2 border border-white bg-[#2563EB] px-4 py-2 font-bold text-white transition-colors"
              >
                <DownloadIcon className="h-4 w-4" /> Export Poster PNG
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] touch-manipulation border border-white/50 px-4 py-2 font-bold text-white transition-colors"
              >
                Kembali Merakit
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
