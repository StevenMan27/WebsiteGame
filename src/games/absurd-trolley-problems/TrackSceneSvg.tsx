import { motion } from 'framer-motion';
import type { TrolleyDilemma } from './data';
import type { DecisionSide } from './logic';

interface Props {
  dilemma: TrolleyDilemma;
  decision: DecisionSide | null;
  reducedMotion: boolean;
}

function TargetGlyph({
  kind,
  x,
  y,
}: {
  kind: TrolleyDilemma['straightIcon'];
  x: number;
  y: number;
}) {
  if (kind === 'robot') {
    return (
      <g transform={`translate(${x},${y})`} stroke="#0F172A" strokeWidth="1.8">
        <line x1="0" y1="-16" x2="0" y2="-11" />
        <rect x="-8" y="-11" width="16" height="14" rx="2" fill="#93C5FD" />
        <circle cx="-3" cy="-5" r="1.5" fill="#0F172A" />
        <circle cx="3" cy="-5" r="1.5" fill="#0F172A" />
        <rect x="-5" y="3" width="10" height="8" fill="#60A5FA" />
      </g>
    );
  }
  if (kind === 'money') {
    return (
      <g transform={`translate(${x},${y})`} stroke="#0F172A" strokeWidth="1.8">
        <rect x="-10" y="-6" width="20" height="12" fill="#86EFAC" />
        <circle cx="0" cy="0" r="3" fill="#16A34A" />
      </g>
    );
  }
  if (kind === 'art') {
    return (
      <g transform={`translate(${x},${y})`} stroke="#0F172A" strokeWidth="1.8">
        <rect x="-9" y="-11" width="18" height="22" fill="#FDE68A" />
        <rect x="-6" y="-8" width="12" height="16" fill="#2563EB" />
        <circle cx="-1" cy="-2" r="2.2" fill="#FEF08A" stroke="none" />
      </g>
    );
  }
  if (kind === 'cat') {
    return (
      <g transform={`translate(${x},${y})`} stroke="#0F172A" strokeWidth="1.8">
        <polygon points="-7,-7 -3,-15 0,-9" fill="#FB923C" />
        <polygon points="7,-7 3,-15 0,-9" fill="#FB923C" />
        <circle cx="0" cy="-3" r="7" fill="#FB923C" />
        <circle cx="-2.5" cy="-4" r="1" fill="#0F172A" stroke="none" />
        <circle cx="2.5" cy="-4" r="1" fill="#0F172A" stroke="none" />
      </g>
    );
  }
  if (kind === 'clock') {
    return (
      <g transform={`translate(${x},${y})`} stroke="#0F172A" strokeWidth="1.8">
        <circle cx="0" cy="-2" r="9" fill="#FFFFFF" />
        <path d="M0 -2V-7M0 -2L4 0" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g transform={`translate(${x},${y})`} stroke="#0F172A" strokeWidth="1.8">
      <circle cx="0" cy="-11" r="4.5" fill="#FED7AA" />
      <path d="M0 -6V5M-6 -2H6M0 5L-5 13M0 5L5 13" strokeLinecap="round" />
    </g>
  );
}

export function TrackSceneSvg({ dilemma, decision, reducedMotion }: Props) {
  const dur = reducedMotion ? 0.01 : 1.05;
  const tramAnimate =
    decision === 'straight'
      ? { x: [0, 340], y: [0, 0] }
      : decision === 'branch'
        ? { x: [0, 145, 225, 340], y: [0, 0, -70, -70] }
        : { x: 0, y: 0 };

  const renderGroup = (count: number, kind: TrolleyDilemma['straightIcon'], baseX: number, baseY: number) => {
    if (count === 0) {
      return (
        <text x={baseX + 28} y={baseY + 4} fontSize="11" fontFamily="monospace" fontWeight="700" fill="#64748B">
          KOSONG
        </text>
      );
    }
    return Array.from({ length: count }, (_, i) => (
      <TargetGlyph key={i} kind={kind} x={baseX + i * 24} y={baseY} />
    ));
  };

  return (
    <div className="overflow-hidden border-2 border-[var(--border)] bg-[#F8FAFC] shadow-[4px_4px_0px_var(--shadow)]">
      <svg viewBox="0 0 560 220" className="block w-full" role="img" aria-label={`Ilustrasi rel: ${dilemma.title}`}>
        <path d="M0 44H560M0 88H560M0 132H560M0 176H560M70 0V220M140 0V220M210 0V220M280 0V220M350 0V220M420 0V220M490 0V220" stroke="#E2E8F0" strokeWidth="1" />
        {/* Bantalan rel */}
        {Array.from({ length: 18 }, (_, i) => (
          <line key={i} x1={20 + i * 30} y1="158" x2={20 + i * 30} y2="176" stroke="#94A3B8" strokeWidth="4" />
        ))}
        {/* Jalur lurus */}
        <path
          d="M10 162H550"
          fill="none"
          stroke={decision === 'straight' ? '#DC2626' : '#0F172A'}
          strokeWidth="4"
        />
        <path
          d="M10 172H550"
          fill="none"
          stroke={decision === 'straight' ? '#DC2626' : '#0F172A'}
          strokeWidth="4"
        />
        {/* Jalur cabang atas */}
        <path
          d="M195 162C250 162 270 92 330 92H550"
          fill="none"
          stroke={decision === 'branch' ? '#2563EB' : '#475569'}
          strokeWidth="4"
        />
        <path
          d="M195 172C256 172 276 102 330 102H550"
          fill="none"
          stroke={decision === 'branch' ? '#2563EB' : '#475569'}
          strokeWidth="4"
        />

        {/* Label jalur */}
        <rect x="332" y="28" width="110" height="20" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.5" />
        <text x="387" y="42" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#1D4ED8">
          CABANG ({dilemma.branchCount})
        </text>
        <rect x="332" y="186" width="110" height="20" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.5" />
        <text x="387" y="200" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#B91C1C">
          LURUS ({dilemma.straightCount})
        </text>

        {/* Target di kedua jalur */}
        {renderGroup(dilemma.branchCount, dilemma.branchIcon, 370, 82)}
        {renderGroup(dilemma.straightCount, dilemma.straightIcon, 370, 152)}

        {/* Tuas saklar */}
        <g transform="translate(185,188)">
          <rect x="-12" y="8" width="24" height="8" fill="#0F172A" />
          <motion.g
            animate={{ rotate: decision === 'branch' ? -28 : 24 }}
            transition={{ duration: reducedMotion ? 0 : 0.25 }}
            style={{ transformOrigin: '0px 8px' }}
          >
            <line x1="0" y1="8" x2="0" y2="-16" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
            <circle cx="0" cy="-18" r="6.5" fill={decision === 'branch' ? '#2563EB' : '#DC2626'} stroke="#0F172A" strokeWidth="2" />
          </motion.g>
        </g>

        {/* Trem */}
        <motion.g animate={tramAnimate} transition={{ duration: dur, ease: 'easeInOut' }}>
          {decision && !reducedMotion && (
            <circle cx="14" cy="126" r="6" fill="#CBD5E1" opacity="0.7" />
          )}
          <g transform="translate(28,118)">
            <path d="M22 4L34 -7L46 4" fill="none" stroke="#0F172A" strokeWidth="2.5" />
            <rect x="0" y="4" width="68" height="34" rx="4" fill="#DC2626" stroke="#0F172A" strokeWidth="3" />
            <rect x="7" y="11" width="16" height="14" fill="#DBEAFE" stroke="#0F172A" strokeWidth="2" />
            <rect x="27" y="11" width="16" height="14" fill="#DBEAFE" stroke="#0F172A" strokeWidth="2" />
            <rect x="48" y="11" width="13" height="14" fill="#FEF08A" stroke="#0F172A" strokeWidth="2" />
            <circle cx="16" cy="40" r="6.5" fill="#0F172A" />
            <circle cx="52" cy="40" r="6.5" fill="#0F172A" />
          </g>
        </motion.g>
      </svg>
    </div>
  );
}
