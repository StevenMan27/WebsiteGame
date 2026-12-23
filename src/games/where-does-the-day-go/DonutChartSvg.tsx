import { ACTIVITIES, DAY_HOURS, sumHours, type ActivityId, type DayAllocation } from './logic';

interface DonutChartSvgProps {
  allocation: DayAllocation;
  activeId: ActivityId | null;
  onSelect: (id: ActivityId) => void;
}

const RADIUS = 82;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function DonutChartSvg({ allocation, activeId, onSelect }: DonutChartSvgProps) {
  const total = sumHours(allocation);
  const diff = Math.round((DAY_HOURS - total) * 4) / 4;
  const baseTotal = Math.max(DAY_HOURS, total);

  let cumulativeOffset = 0;
  const segments = ACTIVITIES.map((act) => {
    const hours = allocation[act.id];
    const length = baseTotal > 0 ? (hours / baseTotal) * CIRCUMFERENCE : 0;
    const offset = cumulativeOffset;
    cumulativeOffset += length;
    return { act, hours, length, offset };
  });

  const balanced = diff === 0;
  const centerLabel = balanced ? '24.0 jam' : `${total.toFixed(total % 1 === 0 ? 1 : 2)} jam`;
  const statusText = balanced
    ? 'Pas 24 Jam'
    : diff > 0
      ? `Kurang ${diff.toFixed(2).replace(/\.?0+$/, '')}j`
      : `Lebih ${Math.abs(diff).toFixed(2).replace(/\.?0+$/, '')}j`;

  const legend = ACTIVITIES.filter((act) => allocation[act.id] > 0).map((act) => ({
    id: act.id,
    label: act.label,
    color: act.color,
    hours: allocation[act.id],
  }));

  return (
    <div className="space-y-3">
      <svg
        viewBox="0 0 240 240"
        className="w-full max-w-[280px] h-auto mx-auto block"
        role="img"
        aria-label={`Diagram donut alokasi waktu harian, total ${centerLabel}, status ${statusText}`}
      >
        <circle cx="120" cy="120" r={RADIUS} fill="none" stroke="var(--bg-subtle)" strokeWidth="36" />

        <g transform="rotate(-90 120 120)">
          {segments.map(({ act, hours, length, offset }) => {
            if (hours <= 0) return null;
            const highlighted = activeId === act.id;
            return (
              <circle
                key={act.id}
                cx="120"
                cy="120"
                r={RADIUS}
                fill="none"
                stroke={act.color}
                strokeWidth={highlighted ? 42 : 34}
                strokeDasharray={`${length} ${CIRCUMFERENCE}`}
                strokeDashoffset={-offset}
                opacity={activeId && !highlighted ? 0.65 : 1}
                className="cursor-pointer transition-[stroke-dasharray,stroke-dashoffset,stroke-width,opacity] duration-200 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
                onClick={() => onSelect(act.id)}
              >
                <title>{`${act.label}: ${hours} jam`}</title>
              </circle>
            );
          })}
        </g>

        <circle cx="120" cy="120" r={RADIUS + 18} fill="none" stroke="var(--border-strong)" strokeWidth="2.5" />
        <circle cx="120" cy="120" r={RADIUS - 18} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth="2.5" />

        <text
          x="120"
          y="114"
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize="20"
          fontWeight="700"
          fill="var(--text-primary)"
        >
          {centerLabel}
        </text>
        <text
          x="120"
          y="136"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="12"
          fontWeight="700"
          fill={balanced ? 'var(--status-success)' : 'var(--status-danger)'}
        >
          {statusText}
        </text>
      </svg>

      <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-[var(--text-secondary)]" aria-label="Legenda aktivitas">
        {legend.map((item) => (
          <li key={item.id} className="flex items-center gap-1.5 min-w-0">
            <span
              className={`inline-block h-2.5 w-2.5 shrink-0 rounded-sm border border-[var(--border-strong)] ${
                activeId === item.id ? 'ring-2 ring-[var(--accent)]' : ''
              }`}
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            <span className="truncate font-semibold text-[var(--text-primary)]">{item.label}</span>
            <span className="font-mono tabular-nums ml-auto">{item.hours}j</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
