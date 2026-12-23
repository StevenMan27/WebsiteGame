export function MoonPhaseSvg({ phase }: { phase: number }) {
  const p = ((phase % 1) + 1) % 1;
  // Project illumination curve onto horizontal terminator ellipse radius.
  const angle = p * Math.PI * 2;
  const rx = Math.abs(Math.cos(angle)) * 11;
  const waxing = p < 0.5;
  const brightHalf = p > 0.25 && p < 0.75;
  const sweepTerminator = brightHalf ? (waxing ? 0 : 1) : waxing ? 1 : 0;
  const d = `M 14 3 A 11 11 0 0 ${waxing ? 1 : 0} 14 25 A ${rx.toFixed(2)} 11 0 0 ${sweepTerminator} 14 3 Z`;

  return (
    <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" aria-hidden="true">
      <circle cx="14" cy="14" r="11" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />
      <path d={d} fill="#FDE68A" />
    </svg>
  );
}

interface ProgressBarFillProps {
  percent: number;
  color: string;
  label: string;
}

export function ProgressBarFill({ percent, color, label }: ProgressBarFillProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className="relative h-4 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] overflow-hidden"
    >
      <div
        className="h-full origin-left"
        style={{
          backgroundColor: color,
          transform: `scaleX(${clamped / 100})`,
        }}
      />
      <div
        className="absolute top-0 bottom-0 w-1.5 bg-white/70 pointer-events-none"
        style={{
          left: 0,
          transform: `translateX(${Math.max(0, clamped - 1.5)}%)`,
        }}
      />
    </div>
  );
}
