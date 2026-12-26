import type { ReactNode } from 'react';

interface GameHudProps {
  left?: ReactNode;
  center?: ReactNode;
  right?: ReactNode;
  label?: string;
}

// Three-slot status strip at the bottom of a game screen.
export function GameHud({ left, center, right, label }: GameHudProps) {
  return (
    <div className="hud" role="group" aria-label={label ?? 'Status permainan'}>
      <div className="hud-slot hud-left">{left}</div>
      <div className="hud-slot hud-center" aria-live="polite">
        {center}
      </div>
      <div className="hud-slot hud-right">{right}</div>
    </div>
  );
}

export function HudStat({ value, caption }: { value: string; caption: string }) {
  return (
    <span className="hud-stat-wrap">
      <span className="hud-stat">{value}</span>
      <span className="hud-caption">{caption}</span>
    </span>
  );
}
