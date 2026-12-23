import { useCallback, useEffect, useState } from 'react';
import { formatDurationMs } from '../../engine/mathUtils';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon } from '../../app/components/Icons';
import {
  formatEarthLoops,
  formatMoonTrips,
  formatSessionDistance,
  SPEED_LANES,
} from './logic';
import { SpeedLaneCanvas } from './SpeedLaneCanvas';

export default function EarthSpeedGame() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [elapsedSec, setElapsedSec] = useState(0);
  const [paused, setPaused] = useState(false);

  const tick = useCallback((dt: number): void => {
    setElapsedSec((prev) => prev + dt);
  }, []);

  // useGameLoop automatically pauses delta accumulation when document.hidden is true.
  useGameLoop(tick, { paused });

  const handleTogglePause = useCallback((): void => {
    setPaused((prev) => !prev);
    sound.click();
  }, [sound]);

  const handleReset = useCallback((): void => {
    setElapsedSec(0);
    sound.click();
  }, [sound]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.target instanceof HTMLElement && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;
      if (event.code === 'Space') {
        event.preventDefault();
        if (!event.repeat) handleTogglePause();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePause]);

  const earthOrbitDist = elapsedSec * 29_780;
  const lightDist = elapsedSec * 299_792_458;

  return (
    <div className="space-y-5">
      <div className="rounded-[20px] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden shrink-0 bg-[#05070E] shadow-[var(--shadow-sm)]">
            <img
              src="./images/space/earth.jpg"
              alt="Bumi dari Apollo 17"
              width={80}
              height={80}
              className="w-full h-full object-cover mix-blend-screen"
            />
          </div>
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <div>
              <p className="text-[11px] font-semibold text-[var(--text-secondary)]">Durasi Sesi</p>
              <p className="font-mono text-2xl sm:text-3xl font-bold tabular-nums">
                {formatDurationMs(elapsedSec * 1000, true)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[var(--text-secondary)]">Perjalanan Orbit Bumi</p>
              <p className="font-mono text-sm sm:text-base font-bold text-[var(--accent)] tabular-nums">
                {formatSessionDistance(earthOrbitDist)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[var(--text-secondary)]">Perbandingan Cahaya</p>
              <p className="font-mono text-sm sm:text-base font-bold text-[var(--status-warning)] tabular-nums">
                {formatEarthLoops(lightDist)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePause}
            aria-pressed={paused}
            className="tactile-btn min-h-[44px] min-w-[44px] touch-manipulation px-5 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
          >
            {paused ? 'Lanjut (Space)' : 'Jeda (Space)'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="tactile-btn-flat inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-1.5 px-4 text-sm font-semibold bg-[var(--bg-subtle)] text-[var(--text-primary)]"
          >
            <ResetIcon className="w-4 h-4" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {paused ? 'Sesi dijeda.' : 'Sesi berjalan.'} Durasi {formatDurationMs(elapsedSec * 1000, true)}. Orbit Bumi{' '}
        {formatSessionDistance(earthOrbitDist)}. Cahaya {formatEarthLoops(lightDist)}.
      </p>

      <section aria-label="8 lintasan kecepatan kosmik" className="grid grid-cols-1 gap-3">
        {SPEED_LANES.map((lane) => {
          const dist = elapsedSec * lane.speedMs;
          const showMoon = lane.speedMs >= 200_000;
          return (
            <article
              key={lane.id}
              className="rounded-[18px] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] p-3.5 sm:p-4 space-y-2"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-block w-3 h-3 rounded-full border border-[#0F172A] shrink-0"
                      style={{ backgroundColor: lane.color }}
                      aria-hidden="true"
                    />
                    <h2 className="text-sm sm:text-base font-bold leading-tight">{lane.label}</h2>
                    <span className="font-mono text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                      {lane.speedLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{lane.description}</p>
                </div>

                <div className="text-right font-mono tabular-nums shrink-0">
                  <p className="text-base sm:text-lg font-bold" style={{ color: lane.color }}>
                    {formatSessionDistance(dist)}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    {showMoon ? formatMoonTrips(dist) : formatEarthLoops(dist)}
                  </p>
                </div>
              </div>

              <SpeedLaneCanvas
                speedMs={lane.speedMs}
                color={lane.color}
                paused={paused}
                reducedMotion={reducedMotion}
              />
            </article>
          );
        })}
      </section>
    </div>
  );
}
