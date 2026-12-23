import { COSMIC_ERAS } from '../data';
import { MAX_OBJECT_INDEX, formatIdDistanceMeters, getEraForIndex, getObjectAt } from '../engine';
import { SPACE_PHOTO_MAP } from '../photoMap';
import { clampFinite } from '../../../engine/security';

interface TimelineScrubberProps {
  currentIndex: number;
  autoTour?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  onToggleAutoTour?: () => void;
  onSelectIndex: (index: number) => void;
  onPauseIntent?: () => void;
  onResumeIntent?: () => void;
}

export function TimelineScrubber({
  currentIndex,
  autoTour = false,
  onPrev,
  onNext,
  onToggleAutoTour,
  onSelectIndex,
  onPauseIntent,
  onResumeIntent,
}: TimelineScrubberProps) {
  const object = getObjectAt(currentIndex);
  const activeEra = getEraForIndex(currentIndex);
  const photoSpec = SPACE_PHOTO_MAP[object.key];
  const progress = currentIndex / Math.max(1, MAX_OBJECT_INDEX);
  const isFirst = currentIndex <= 0;
  const isLast = currentIndex >= MAX_OBJECT_INDEX;

  return (
    <nav
      aria-label="Kontrol dan Timeline 8 Era Kosmik"
      onPointerEnter={onPauseIntent}
      onPointerLeave={onResumeIntent}
      onFocus={onPauseIntent}
      onBlur={onResumeIntent}
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/10 bg-[#0B1120]/90 backdrop-blur-md px-3 sm:px-6 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto flex max-w-[1160px] flex-col gap-1.5">
        <p className="truncate text-center text-[11px] sm:text-xs text-[#CBD5E1]">
          <span>{object.fact}</span>
          {photoSpec && (
            <span className="text-white/55"> · Sumber: {photoSpec.credit}</span>
          )}
        </p>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-[#93C5FD]">
            {String(currentIndex + 1).padStart(2, '0')}/56
          </span>

          <div className="relative flex flex-1 items-center">
            <div className="pointer-events-none absolute left-0 right-0 h-1.5 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full origin-left rounded-full bg-[#3B82F6] transition-transform duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
                style={{ transform: `scaleX(${progress})` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={MAX_OBJECT_INDEX}
              step={1}
              value={currentIndex}
              onChange={(e) => onSelectIndex(Math.round(clampFinite(Number(e.target.value), 0, MAX_OBJECT_INDEX, currentIndex)))}
              aria-label="Geser indeks objek kosmik dari 1 hingga 56"
              aria-valuetext={`${object.name}, ${formatIdDistanceMeters(object.sizeMeters)}`}
              className="relative min-h-[44px] w-full cursor-pointer touch-manipulation bg-transparent accent-[#3B82F6]"
            />
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              disabled={isFirst}
              onClick={onPrev}
              aria-label="Objek sebelumnya"
              className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-xl border border-white/15 bg-white/5 text-base font-bold text-[#F8FAFC] transition-colors ease-[var(--ease-out-expo)] motion-reduce:transition-none disabled:opacity-35 [@media(hover:hover)_and_(pointer:fine)]:enabled:hover:bg-white/12"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={onToggleAutoTour}
              aria-pressed={autoTour}
              aria-label={autoTour ? 'Jeda Auto-Tour' : 'Mulai Auto-Tour'}
              className={`inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ease-[var(--ease-out-expo)] motion-reduce:transition-none ${
                autoTour
                  ? 'border-[#3B82F6] bg-[#2563EB] text-white'
                  : 'border-white/15 bg-white/5 text-[#F8FAFC] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/12'
              }`}
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                {autoTour ? (
                  <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />
                ) : (
                  <path d="M4 2.5l9 5.5-9 5.5z" />
                )}
              </svg>
              <span className="hidden sm:inline">{autoTour ? 'Jeda' : 'Auto-Tour'}</span>
            </button>
            <button
              type="button"
              disabled={isLast}
              onClick={onNext}
              aria-label="Objek berikutnya"
              className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-xl border border-white/15 bg-white/5 text-base font-bold text-[#F8FAFC] transition-colors ease-[var(--ease-out-expo)] motion-reduce:transition-none disabled:opacity-35 [@media(hover:hover)_and_(pointer:fine)]:enabled:hover:bg-white/12"
            >
              ›
            </button>
          </div>
        </div>

        <div className="relative">
          <div className="space-no-scrollbar flex items-center gap-1.5 overflow-x-auto sm:justify-center">
            {COSMIC_ERAS.map((era) => {
              const isActive = era.id === activeEra.id;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => onSelectIndex(era.startIndex)}
                  aria-current={isActive ? 'step' : undefined}
                  aria-label={`Era ${era.id}: ${era.shortName}`}
                  className={`min-h-[44px] min-w-[44px] shrink-0 touch-manipulation whitespace-nowrap rounded-lg border px-2.5 sm:px-3 text-[11px] font-semibold transition-colors ease-[var(--ease-out-expo)] motion-reduce:transition-none ${
                    isActive
                      ? 'border-[#3B82F6] bg-[#2563EB] text-white'
                      : 'border-white/12 bg-white/5 text-white/80 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/12'
                  }`}
                >
                  {era.id}. {era.shortName}
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#0B1120] to-transparent sm:hidden"
          />
        </div>
      </div>
    </nav>
  );
}
