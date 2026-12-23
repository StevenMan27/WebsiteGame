import {
  MAX_OBJECT_INDEX,
  formatObjectMetrics,
  formatUniverseToAstronautRatio,
  getEraForIndex,
  getObjectAt,
} from '../engine';

interface ComparisonHudProps {
  currentIndex: number;
  autoTour?: boolean;
  heroSizePx?: number;
  onPrev?: () => void;
  onNext?: () => void;
  onToggleAutoTour?: () => void;
  onRestart: () => void;
}

export function ComparisonHud({
  currentIndex,
  heroSizePx = 300,
  onRestart,
}: ComparisonHudProps) {
  const object = getObjectAt(currentIndex);
  const era = getEraForIndex(currentIndex);
  const metrics = formatObjectMetrics(currentIndex);
  const isLast = currentIndex >= MAX_OBJECT_INDEX;
  const totalRatio = formatUniverseToAstronautRatio();
  const bracketWidth = Math.max(120, Math.min(420, Math.round(heroSizePx * 0.88)));

  return (
    <div className="pointer-events-none fixed inset-x-0 top-14 sm:top-16 bottom-[128px] z-20 flex flex-col justify-between px-4 sm:px-6">
      <header className="mx-auto flex w-full max-w-[780px] flex-col items-center gap-1 text-center">
        <p
          className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#93C5FD]"
          style={{ color: era.accent }}
        >
          {era.name}
        </p>
        <h1 className="font-display text-[clamp(1.6rem,3.2vw,2.5rem)] font-bold leading-tight tracking-[-0.02em] text-[#F8FAFC]">
          {object.name}
        </h1>
        <p className="font-mono text-xs sm:text-sm font-medium tabular-nums text-[#CBD5E1]">
          <span className="text-[#F8FAFC] font-semibold">{metrics.diameterLabel}</span>
          <span aria-hidden="true" className="mx-2 text-white/35">·</span>
          <span>{metrics.milesLabel}</span>
          <span aria-hidden="true" className="mx-2 text-white/35">·</span>
          <span className="text-[#93C5FD]">{metrics.earthRatioLabel}</span>
        </p>
      </header>

      <div className="mx-auto flex w-full max-w-[680px] flex-col items-center gap-3 pb-1">
        {isLast ? (
          <div className="pointer-events-auto flex w-full flex-col items-center gap-2 rounded-2xl border border-[#3B82F6]/45 bg-[#0B1120]/92 p-4 text-center">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#93C5FD]">
              Refleksi Skala Total
            </p>
            <p className="text-sm sm:text-base text-[#F8FAFC] leading-snug">
              Observable Universe <strong className="font-mono text-[#60A5FA]">{totalRatio}×</strong> lebih besar daripada Astronaut (1,8 m).
            </p>
            <button
              type="button"
              onClick={onRestart}
              className="min-h-[44px] min-w-[44px] touch-manipulation rounded-xl bg-[#2563EB] px-5 text-xs sm:text-sm font-semibold text-white shadow-[var(--shadow-md)] transition-colors ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#1D4ED8]"
            >
              Jelajahi Ulang dari Astronaut
            </button>
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="flex items-center gap-2 text-white/65"
            style={{ width: `${bracketWidth}px` }}
          >
            <span className="h-2.5 w-px bg-white/45 shrink-0" />
            <span className="h-px flex-1 bg-white/35" />
            <span className="font-mono text-[11px] font-semibold tabular-nums text-[#E2E8F0] whitespace-nowrap">
              {metrics.diameterLabel}
            </span>
            <span className="h-px flex-1 bg-white/35" />
            <span className="h-2.5 w-px bg-white/45 shrink-0" />
          </div>
        )}
      </div>
    </div>
  );
}
