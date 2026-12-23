import { motion } from 'framer-motion';
import { resolveTransition } from '../../engine/motionPresets';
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
      <g transform={`translate(${x},${y})`}>
        <ellipse cx="0" cy="13" rx="8" ry="2.6" fill="rgba(15,23,42,0.18)" />
        <line x1="0" y1="-17" x2="0" y2="-11" stroke="#475569" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="0" cy="-18" r="2" fill="#38BDF8" />
        <rect x="-8.5" y="-11.5" width="17" height="14" rx="5" fill="#DBEAFE" stroke="#1E40AF" strokeWidth="1.3" />
        <rect x="-6" y="-8.5" width="12" height="7" rx="3" fill="#0F172A" />
        <circle cx="-2.6" cy="-5" r="1.4" fill="#38BDF8" />
        <circle cx="2.6" cy="-5" r="1.4" fill="#38BDF8" />
        <rect x="-5.5" y="3" width="11" height="9" rx="3.5" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="1.2" />
      </g>
    );
  }
  if (kind === 'money') {
    return (
      <g transform={`translate(${x},${y})`}>
        <ellipse cx="0" cy="10" rx="10" ry="2.6" fill="rgba(15,23,42,0.18)" />
        <rect x="-11" y="-7" width="22" height="13" rx="3.5" fill="#16A34A" />
        <rect x="-10" y="-6" width="20" height="11" rx="2.5" fill="#4ADE80" />
        <circle cx="0" cy="-0.5" r="3.4" fill="#15803D" opacity="0.82" />
        <text x="0" y="1.6" textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#ECFDF5">$</text>
      </g>
    );
  }
  if (kind === 'art') {
    return (
      <g transform={`translate(${x},${y})`}>
        <ellipse cx="0" cy="13" rx="9" ry="2.4" fill="rgba(15,23,42,0.18)" />
        <rect x="-10" y="-12" width="20" height="23" rx="3" fill="#D97706" />
        <rect x="-7.5" y="-9.5" width="15" height="18" rx="1.5" fill="#1D4ED8" />
        <circle cx="-2" cy="-3" r="2.6" fill="#FDE047" />
        <path d="M-7.5 6 C-3 1 2 4 7.5 -2 V8.5 H-7.5 Z" fill="#1E3A8A" />
      </g>
    );
  }
  if (kind === 'cat') {
    return (
      <g transform={`translate(${x},${y})`}>
        <ellipse cx="0" cy="11" rx="8" ry="2.5" fill="rgba(15,23,42,0.18)" />
        <path d="M6 6 C13 6 14 -2 10 -5" fill="none" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="0" cy="4" rx="6.5" ry="6" fill="#FB923C" />
        <path d="M-7 -6 L-4.5 -14 L0 -9.5 L4.5 -14 L7 -6 C8.5 0 4.5 2 0 2 C-4.5 2 -8.5 0 -7 -6 Z" fill="#FDBA74" />
        <circle cx="-2.4" cy="-3.5" r="1.2" fill="#0F172A" />
        <circle cx="2.4" cy="-3.5" r="1.2" fill="#0F172A" />
        <circle cx="0" cy="-1.2" r="1" fill="#F43F5E" />
      </g>
    );
  }
  if (kind === 'clock') {
    return (
      <g transform={`translate(${x},${y})`}>
        <ellipse cx="0" cy="11" rx="8" ry="2.4" fill="rgba(15,23,42,0.18)" />
        <circle cx="0" cy="-1" r="9.5" fill="#334155" />
        <circle cx="0" cy="-1" r="7.5" fill="#F8FAFC" />
        <path d="M0 -1V-6M0 -1L4 1" stroke="#DC2626" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g transform={`translate(${x},${y})`}>
      <ellipse cx="0" cy="13.5" rx="6.5" ry="2.4" fill="rgba(15,23,42,0.18)" />
      <path d="M-5.5 2 C-5.5 -4 5.5 -4 5.5 2 L4.5 9 H-4.5 Z" fill="#475569" />
      <path d="M-3 9 L-4 13.5 M3 9 L4 13.5" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M-5.5 1 L-8 5 M5.5 1 L8 5" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="0" cy="-9.5" r="4.8" fill="#FED7AA" />
      <path d="M-4.6 -10.5 C-4 -15 4 -15 4.6 -10.5 C2.5 -12 -2.5 -12 -4.6 -10.5 Z" fill="#334155" />
    </g>
  );
}

export function TrackSceneSvg({ dilemma, decision, reducedMotion }: Props) {
  const leverTransition = resolveTransition({ duration: 0.25, ease: 'easeOut' }, reducedMotion);
  const tramTransition = resolveTransition({ duration: 1.05, ease: 'easeOut' }, reducedMotion);
  const tramAnimate =
    decision === 'straight'
      ? { x: [0, 340], y: [0, 0] }
      : decision === 'branch'
        ? { x: [0, 145, 225, 340], y: [0, 0, -70, -70] }
        : { x: 0, y: 0 };

  const renderGroup = (count: number, kind: TrolleyDilemma['straightIcon'], baseX: number, baseY: number) => {
    if (count === 0) {
      return (
        <text x={baseX + 28} y={baseY + 4} fontSize="10.5" fontFamily="monospace" fontWeight="700" fill="#64748B">
          KOSONG
        </text>
      );
    }
    return Array.from({ length: count }, (_, i) => (
      <TargetGlyph key={i} kind={kind} x={baseX + i * 24} y={baseY} />
    ));
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[#EFF6FF] shadow-[var(--shadow-md)]">
      <svg viewBox="0 0 560 220" className="block w-full" role="img" aria-label={`Ilustrasi rel: ${dilemma.title}`}>
        <defs>
          <linearGradient id="ts-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCEBFA" />
            <stop offset="52%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
          <linearGradient id="ts-grass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCFCE7" />
            <stop offset="100%" stopColor="#BBF7D0" />
          </linearGradient>
          <linearGradient id="ts-tram" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="55%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
          <linearGradient id="ts-beam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="560" height="220" fill="url(#ts-sky)" />
        <path d="M0 132 C95 102 185 124 285 96 C395 66 475 88 560 72 V220 H0 Z" fill="url(#ts-grass)" opacity="0.62" />
        <path d="M0 156 C130 144 260 148 560 138 V220 H0 Z" fill="#CBD5E1" opacity="0.45" />
        <path d="M18 156 H550 V178 H18 Z" fill="#94A3B8" opacity="0.24" />
        <path d="M198 164 C252 164 272 86 332 86 H550 V108 H332 C282 108 264 176 198 176 Z" fill="#94A3B8" opacity="0.24" />
        {Array.from({ length: 18 }, (_, i) => (
          <rect key={i} x={18 + i * 30} y="158" width="6" height="19" rx="1.5" fill="#78716C" opacity="0.58" />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={`b-${i}`} x={330 + i * 30} y="88" width="6" height="18" rx="1.5" fill="#78716C" opacity="0.52" />
        ))}
        <path d="M10 162H550" fill="none" stroke={decision === 'straight' ? '#DC2626' : '#475569'} strokeWidth="3.8" strokeLinecap="round" />
        <path d="M10 172H550" fill="none" stroke={decision === 'straight' ? '#DC2626' : '#334155'} strokeWidth="3.8" strokeLinecap="round" />
        <path d="M195 162C250 162 270 92 330 92H550" fill="none" stroke={decision === 'branch' ? '#2563EB' : '#64748B'} strokeWidth="3.8" strokeLinecap="round" />
        <path d="M195 172C256 172 276 102 330 102H550" fill="none" stroke={decision === 'branch' ? '#2563EB' : '#475569'} strokeWidth="3.8" strokeLinecap="round" />

        <rect x="330" y="24" width="118" height="22" rx="11" fill="#FFFFFF" opacity="0.92" stroke="#93C5FD" strokeWidth="1.2" />
        <text x="389" y="38.5" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#1D4ED8">
          CABANG ({dilemma.branchCount})
        </text>
        <rect x="330" y="186" width="118" height="22" rx="11" fill="#FFFFFF" opacity="0.92" stroke="#FCA5A5" strokeWidth="1.2" />
        <text x="389" y="200.5" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#B91C1C">
          LURUS ({dilemma.straightCount})
        </text>

        {renderGroup(dilemma.branchCount, dilemma.branchIcon, 370, 82)}
        {renderGroup(dilemma.straightCount, dilemma.straightIcon, 370, 152)}

        <g transform="translate(185,188)">
          <rect x="-13" y="7" width="26" height="9" rx="4" fill="#334155" />
          <motion.g
            animate={{ rotate: decision === 'branch' ? -28 : 24 }}
            transition={leverTransition}
            style={{ transformOrigin: '0px 8px' }}
          >
            <line x1="0" y1="8" x2="0" y2="-16" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            <circle cx="0" cy="-18" r="6.5" fill={decision === 'branch' ? '#2563EB' : '#DC2626'} stroke="#FFFFFF" strokeWidth="1.8" />
          </motion.g>
        </g>

        <motion.g animate={tramAnimate} transition={tramTransition}>
          {decision && !reducedMotion && (
            <ellipse cx="14" cy="128" rx="12" ry="6" fill="#CBD5E1" opacity="0.58" />
          )}
          <g transform="translate(26,118)">
            <ellipse cx="36" cy="46" rx="34" ry="4" fill="rgba(15,23,42,0.22)" />
            <polygon points="69,24 128,12 128,42 69,34" fill="url(#ts-beam)" />
            <path d="M22 4L34 -7L46 4" fill="none" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="18" y1="-8" x2="50" y2="-8" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
            <rect x="0" y="3" width="70" height="35" rx="9" fill="url(#ts-tram)" />
            <rect x="2" y="24" width="66" height="4" fill="#FBBF24" opacity="0.9" />
            <rect x="8" y="9" width="16" height="12" rx="3.5" fill="#E0F2FE" />
            <rect x="27" y="9" width="16" height="12" rx="3.5" fill="#E0F2FE" />
            <rect x="46" y="9" width="16" height="12" rx="3.5" fill="#FEF08A" />
            <rect x="65" y="24" width="5" height="6" rx="2" fill="#FEF9C3" />
            <circle cx="17" cy="40" r="6.5" fill="#1E293B" />
            <circle cx="17" cy="40" r="2.6" fill="#94A3B8" />
            <circle cx="53" cy="40" r="6.5" fill="#1E293B" />
            <circle cx="53" cy="40" r="2.6" fill="#94A3B8" />
          </g>
        </motion.g>
      </svg>
    </div>
  );
}
