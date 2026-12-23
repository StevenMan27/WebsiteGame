import {
  MAX_OBJECT_INDEX,
  formatObjectMetrics,
  formatUniverseToAstronautRatio,
  getEraForIndex,
  getObjectAt,
} from '../engine';
import { SPACE_PHOTO_MAP } from '../photoMap';

interface ComparisonHudProps {
  currentIndex: number;
  autoTour: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToggleAutoTour: () => void;
  onRestart: () => void;
}

export function ComparisonHud({
  currentIndex,
  autoTour,
  onPrev,
  onNext,
  onToggleAutoTour,
  onRestart,
}: ComparisonHudProps) {
  const object = getObjectAt(currentIndex);
  const era = getEraForIndex(currentIndex);
  const metrics = formatObjectMetrics(currentIndex);
  const isFirst = currentIndex <= 0;
  const isLast = currentIndex >= MAX_OBJECT_INDEX;
  const totalRatio = formatUniverseToAstronautRatio();
  const photoSpec = SPACE_PHOTO_MAP[object.key];

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 sm:top-20 bottom-[104px] z-20 flex flex-col justify-between px-3 sm:px-6">
      <div className="max-w-[780px] mx-auto w-full flex flex-col items-center text-center gap-1.5">
        <span
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase border border-white/20 bg-[#05070E]/75 backdrop-blur-sm"
          style={{ color: era.accent }}
        >
          <span>{era.name}</span>
        </span>
        <h2 className="text-2xl sm:text-4xl font-bold text-[#F8FAFC] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
          {object.name}
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs sm:text-sm tabular-nums">
          <span className="px-2.5 py-0.5 rounded-[6px] bg-white/10 border border-white/15 text-[#E0F2FE] font-bold">
            {metrics.diameterLabel}
          </span>
          <span className="px-2.5 py-0.5 rounded-[6px] bg-white/5 border border-white/15 text-white/80">
            {metrics.milesLabel}
          </span>
          <span className="px-2.5 py-0.5 rounded-[6px] bg-[#1E3A8A]/60 border border-[#60A5FA]/40 text-[#DBEAFE] font-semibold">
            {metrics.earthRatioLabel}
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <span className="font-mono text-[11px] sm:text-xs font-semibold text-[#7DD3FC] bg-[#05070E]/65 px-2.5 py-0.5 rounded-full border border-[#38BDF8]/30">
            {metrics.prevRatioLabel}
          </span>
          {photoSpec && (
            <span className="font-mono text-[10px] sm:text-[11px] font-medium text-white/65 bg-[#05070E]/65 px-2 py-0.5 rounded-full border border-white/15">
              Sumber: {photoSpec.credit}
            </span>
          )}
        </div>
      </div>

      <div className="max-w-[680px] mx-auto w-full flex flex-col items-center gap-2.5 pointer-events-auto">
        {isLast ? (
          <div className="w-full rounded-[12px] border border-[#22D3EE]/50 bg-[#05070E]/88 backdrop-blur-md p-4 text-center flex flex-col items-center gap-2">
            <p className="font-mono text-xs uppercase tracking-wider text-[#67E8F9] font-bold">
              Refleksi Skala Total
            </p>
            <p className="text-sm sm:text-base text-[#F8FAFC] leading-snug">
              Observable Universe <strong className="font-mono text-[#22D3EE]">{totalRatio}×</strong> lebih besar daripada Astronaut (1.8 m).
            </p>
            <button
              type="button"
              onClick={onRestart}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#22D3EE] text-[#05070E] text-xs sm:text-sm font-bold hover:bg-[#67E8F9] transition-colors"
            >
              Jelajahi Ulang dari Astronaut
            </button>
          </div>
        ) : (
          <p className="text-xs sm:text-sm text-[#E2E8F0] bg-[#05070E]/72 backdrop-blur-sm border border-white/12 rounded-[10px] px-4 py-2 text-center leading-relaxed max-w-[600px]">
            {object.fact}
          </p>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isFirst}
            onClick={onPrev}
            aria-label="Objek sebelumnya"
            className="min-h-[44px] min-w-[44px] px-3.5 rounded-[8px] bg-[#0F172A]/85 border border-white/25 text-[#F8FAFC] text-xs sm:text-sm font-bold disabled:opacity-35 hover:bg-[#1E293B] transition-colors"
          >
            ← Sebelumnya
          </button>

          <button
            type="button"
            onClick={onToggleAutoTour}
            aria-pressed={autoTour}
            className={`min-h-[44px] px-4 rounded-[8px] border text-xs sm:text-sm font-bold transition-colors ${
              autoTour
                ? 'bg-[#38BDF8] text-[#05070E] border-[#7DD3FC]'
                : 'bg-[#0F172A]/85 text-[#F8FAFC] border-white/25 hover:bg-[#1E293B]'
            }`}
          >
            {autoTour ? 'Jeda Tour' : 'Auto-Tour'}
          </button>

          <button
            type="button"
            disabled={isLast}
            onClick={onNext}
            aria-label="Objek berikutnya"
            className="min-h-[44px] min-w-[44px] px-3.5 rounded-[8px] bg-[#0F172A]/85 border border-white/25 text-[#F8FAFC] text-xs sm:text-sm font-bold disabled:opacity-35 hover:bg-[#1E293B] transition-colors"
          >
            Berikutnya →
          </button>
        </div>
      </div>
    </div>
  );
}
