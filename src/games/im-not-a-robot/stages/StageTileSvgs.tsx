export function TrafficTileSvg({ hasLight, seed }: { hasLight: boolean; seed: number }) {
  return (
    <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id={`tl-sky-${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={seed % 2 === 0 ? '#DBEAFE' : '#E0F2FE'} />
          <stop offset="100%" stopColor="#F1F5F9" />
        </linearGradient>
        <linearGradient id={`tl-road-${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>
      <rect width="80" height="80" fill={`url(#tl-sky-${seed})`} />
      <rect x="0" y="58" width="80" height="22" fill={`url(#tl-road-${seed})`} />
      <line x1="0" y1="68" x2="80" y2="68" stroke="#F8FAFC" strokeWidth="1.5" strokeDasharray="8 6" opacity="0.5" />
      {hasLight ? (
        <g>
          <rect x="37.5" y="46" width="5" height="24" fill="#475569" />
          <rect x="26" y="10" width="28" height="44" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="1.2" />
          <circle cx="40" cy="21" r="6.2" fill="#EF4444" opacity="0.28" />
          <circle cx="40" cy="21" r="4.4" fill="#EF4444" />
          <circle cx="38.5" cy="19.5" r="1.3" fill="#FECACA" />
          <circle cx="40" cy="32" r="6.2" fill="#FACC15" opacity="0.28" />
          <circle cx="40" cy="32" r="4.4" fill="#FACC15" />
          <circle cx="38.5" cy="30.5" r="1.3" fill="#FEF9C3" />
          <circle cx="40" cy="43" r="6.2" fill="#22C55E" opacity="0.28" />
          <circle cx="40" cy="43" r="4.4" fill="#22C55E" />
          <circle cx="38.5" cy="41.5" r="1.3" fill="#DCFCE7" />
        </g>
      ) : (
        <g>
          <rect x={14 + (seed % 3) * 8} y="24" width="30" height="36" fill="#64748B" rx="3" />
          <rect x={20 + (seed % 3) * 8} y="32" width="6" height="7" rx="1.5" fill="#E0F2FE" />
          <rect x={31 + (seed % 3) * 8} y="32" width="6" height="7" rx="1.5" fill="#E0F2FE" />
          <rect x={20 + (seed % 3) * 8} y="44" width="6" height="7" rx="1.5" fill="#FEF3C7" opacity="0.85" />
          <circle cx="62" cy="46" r="11" fill="#22C55E" opacity="0.72" />
          <circle cx="58" cy="42" r="6" fill="#4ADE80" opacity="0.5" />
        </g>
      )}
    </svg>
  );
}

export function BikeTileSvg({ idx }: { idx: number }) {
  const isFullBike = idx === 2 || idx === 3;
  const isEdgeBar = idx === 5;
  return (
    <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id={`bk-sky-${idx}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={idx % 2 === 0 ? '#E2E8F0' : '#DBEAFE'} />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>
      </defs>
      <rect width="80" height="80" fill={`url(#bk-sky-${idx})`} />
      <rect x="0" y="56" width="80" height="24" fill="#CBD5E1" />
      {isFullBike && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="40" cy="64" rx="26" ry="3.5" fill="#0F172A" opacity="0.14" stroke="none" />
          <circle cx="23" cy="52" r="12" stroke="#1E293B" strokeWidth="2.6" />
          <circle cx="23" cy="52" r="2.2" fill="#64748B" stroke="none" />
          <circle cx="57" cy="52" r="12" stroke="#1E293B" strokeWidth="2.6" />
          <circle cx="57" cy="52" r="2.2" fill="#64748B" stroke="none" />
          <path d="M23 52 L38 35 L52 35 L57 52 M38 35 L42 52 L23 52 M52 35 L50 25 H58" stroke="#2563EB" strokeWidth="2.8" />
          <path d="M33 31 H41" stroke="#0F172A" strokeWidth="3" />
        </g>
      )}
      {isEdgeBar && (
        <g stroke="#2563EB" strokeWidth="3.2" fill="none" strokeLinecap="round">
          <path d="M-4 32 H16 L20 26 H10" />
          <circle cx="10" cy="52" r="12" stroke="#1E293B" strokeWidth="2.6" strokeDasharray="36 40" />
          <text x="48" y="42" fontSize="9" fontWeight="600" fill="#64748B" stroke="none" fontFamily="sans-serif">
            Trotoar
          </text>
        </g>
      )}
      {!isFullBike && !isEdgeBar && (
        <g>
          <ellipse cx="40" cy="63" rx="22" ry="3.5" fill="#0F172A" opacity="0.14" />
          <path d="M16 40 L24 31 H52 L64 40 V54 H16 Z" fill="#64748B" />
          <rect x="25" y="34" width="26" height="8" rx="2" fill="#DBEAFE" opacity="0.85" />
          <circle cx="26" cy="56" r="7" fill="#1E293B" />
          <circle cx="26" cy="56" r="3" fill="#CBD5E1" />
          <circle cx="54" cy="56" r="7" fill="#1E293B" />
          <circle cx="54" cy="56" r="3" fill="#CBD5E1" />
        </g>
      )}
    </svg>
  );
}
