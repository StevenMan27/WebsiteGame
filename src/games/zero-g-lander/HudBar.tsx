import { TrophyIcon } from '../../app/components/Icons';

export interface HudValues {
  vx: number;
  vy: number;
  angle: number;
  fuel: number;
}

interface HudBarProps {
  levelId: number;
  levelName: string;
  levelCount: number;
  hud: HudValues;
  bestScore: number;
  safeVy: number;
  safeVx: number;
  safeAngle: number;
  announcement: string;
}

const PILL = 'rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2';
const SAFE = 'text-[#15803D]';
const DANGER = 'text-[#B91C1C]';

function cue(ok: boolean): string {
  return ok ? ' (aman)' : ' (bahaya)';
}

export function HudBar({
  levelId,
  levelName,
  levelCount,
  hud,
  bestScore,
  safeVy,
  safeVx,
  safeAngle,
  announcement,
}: HudBarProps) {
  const vyOk = Math.abs(hud.vy) < safeVy;
  const vxOk = Math.abs(hud.vx) < safeVx;
  const angleOk = Math.abs(hud.angle) < safeAngle;
  return (
    <>
      <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums sm:grid-cols-5">
        <div className={`${PILL} text-[var(--text-primary)]`}>
          Lv {levelId}/{levelCount} <strong>{levelName}</strong>
        </div>
        <div className={`${PILL} ${vyOk ? SAFE : DANGER}`}>
          vy: {hud.vy.toFixed(1)}
          {cue(vyOk)}
        </div>
        <div className={`${PILL} ${vxOk ? SAFE : DANGER}`}>
          vx: {hud.vx.toFixed(1)}
          {cue(vxOk)}
        </div>
        <div className={`${PILL} ${angleOk ? SAFE : DANGER}`}>
          Sudut: {Math.round(hud.angle)}&deg;
          {cue(angleOk)}
        </div>
        <div className={`${PILL} flex items-center gap-1 text-[var(--text-primary)]`}>
          <TrophyIcon className="h-3.5 w-3.5 text-[#B45309]" /> BBM: {hud.fuel} | {bestScore}
        </div>
      </div>
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
