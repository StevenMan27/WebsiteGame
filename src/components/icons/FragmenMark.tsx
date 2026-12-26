interface MarkProps {
  size?: number;
  className?: string;
}

// Three offset squares: two solid fragments and one dashed, unfinished piece.
export function FragmenMark({ size = 32, className }: MarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      className={className}
      role="img"
      aria-label="Fragmen"
      focusable="false"
    >
      <rect x="8" y="8" width="40" height="40" className="mark-ink" />
      <rect x="44" y="44" width="40" height="40" className="mark-accent" />
      <rect
        x="80"
        y="80"
        width="40"
        height="40"
        className="mark-line"
        fill="none"
        strokeWidth="3"
        strokeDasharray="6 5"
      />
    </svg>
  );
}
