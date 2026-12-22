import { COSMIC_ERAS } from '../data';
import { MAX_OBJECT_INDEX, getEraForIndex } from '../engine';

interface TimelineScrubberProps {
  currentIndex: number;
  onSelectIndex: (index: number) => void;
}

export function TimelineScrubber({ currentIndex, onSelectIndex }: TimelineScrubberProps) {
  const activeEra = getEraForIndex(currentIndex);
  const progressPct = (currentIndex / MAX_OBJECT_INDEX) * 100;

  return (
    <nav
      aria-label="Timeline 8 Era Kosmik"
      className="fixed bottom-0 left-0 right-0 z-30 bg-[#05070E]/82 backdrop-blur-md border-t border-white/15 px-3 sm:px-6 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="max-w-[1160px] mx-auto flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] font-bold text-[#93C5FD] tabular-nums shrink-0">
            #{String(currentIndex + 1).padStart(2, '0')}/56
          </span>
          <div className="relative flex-1 flex items-center">
            <div className="absolute left-0 right-0 h-1.5 rounded-full bg-white/15 overflow-hidden pointer-events-none">
              <div
                className="h-full bg-[#38BDF8] origin-left transition-transform duration-150"
                style={{ transform: `scaleX(${progressPct / 100})` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={MAX_OBJECT_INDEX}
              step={1}
              value={currentIndex}
              onChange={(e) => onSelectIndex(Number(e.target.value))}
              aria-label="Geser indeks objek kosmik dari 1 hingga 56"
              className="relative w-full h-7 opacity-100 accent-[#38BDF8] cursor-pointer bg-transparent"
            />
          </div>
          <span className="hidden sm:inline font-mono text-[11px] font-semibold text-white/70 shrink-0">
            {activeEra.shortName}
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {COSMIC_ERAS.map((era) => {
            const isActive = era.id === activeEra.id;
            return (
              <button
                key={era.id}
                type="button"
                onClick={() => onSelectIndex(era.startIndex)}
                aria-current={isActive ? 'step' : undefined}
                className={`min-h-[34px] px-2.5 sm:px-3 rounded-[6px] text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 border transition-colors ${
                  isActive
                    ? 'bg-[#38BDF8] text-[#05070E] border-[#7DD3FC]'
                    : 'bg-white/5 text-white/80 border-white/15 hover:bg-white/12'
                }`}
              >
                {era.id}. {era.shortName}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
