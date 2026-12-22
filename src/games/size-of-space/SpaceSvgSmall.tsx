import type { SpaceObject } from './data';

interface SmallSvgProps {
  object: SpaceObject;
  className?: string;
}

export function SpaceSvgSmall({ object, className = 'w-full h-full' }: SmallSvgProps) {
  const { key, color, secondary, name } = object;
  const gId = `ssg-${key}`;

  switch (key) {
    case 'astronaut':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <ellipse cx="100" cy="182" rx="34" ry="8" fill="#38BDF8" opacity="0.2" />
          <rect x="74" y="84" width="52" height="58" rx="14" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="3" />
          <rect x="64" y="92" width="12" height="36" rx="6" fill="#CBD5E1" />
          <rect x="124" y="92" width="12" height="36" rx="6" fill="#CBD5E1" />
          <rect x="78" y="138" width="18" height="34" rx="8" fill="#E2E8F0" />
          <rect x="104" y="138" width="18" height="34" rx="8" fill="#E2E8F0" />
          <rect x="86" y="98" width="28" height="18" rx="4" fill="#0F172A" />
          <circle cx="94" cy="107" r="3" fill="#38BDF8" /><circle cx="106" cy="107" r="3" fill="#F97316" />
          <circle cx="100" cy="54" r="30" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="3" />
          <rect x="78" y="38" width="44" height="30" rx="14" fill="#0F172A" />
          <path d="M84 48 Q100 38 114 48" fill="none" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'voyager1':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <line x1="100" y1="88" x2="178" y2="34" stroke="#94A3B8" strokeWidth="3" />
          <line x1="100" y1="100" x2="22" y2="124" stroke="#CBD5E1" strokeWidth="5" />
          <line x1="100" y1="106" x2="152" y2="156" stroke="#94A3B8" strokeWidth="4" />
          <ellipse cx="100" cy="86" rx="58" ry="22" fill="#E2E8F0" stroke="#64748B" strokeWidth="3" />
          <ellipse cx="100" cy="88" rx="18" ry="8" fill="#94A3B8" />
          <line x1="100" y1="86" x2="100" y2="48" stroke="#F8FAFC" strokeWidth="3" />
          <circle cx="100" cy="48" r="5" fill="#FACC15" />
          <rect x="82" y="106" width="36" height="24" rx="4" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="100" cy="118" r="7" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <rect x="14" y="114" width="22" height="14" rx="3" fill="#475569" />
          <rect x="144" y="148" width="22" height="14" rx="3" fill="#F97316" />
        </svg>
      );
    case 'hubble':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <rect x="12" y="84" width="58" height="28" rx="2" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="2" />
          <rect x="130" y="84" width="58" height="28" rx="2" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="2" />
          <line x1="26" y1="84" x2="26" y2="112" stroke="#93C5FD" strokeWidth="1" /><line x1="42" y1="84" x2="42" y2="112" stroke="#93C5FD" strokeWidth="1" />
          <line x1="158" y1="84" x2="158" y2="112" stroke="#93C5FD" strokeWidth="1" /><line x1="174" y1="84" x2="174" y2="112" stroke="#93C5FD" strokeWidth="1" />
          <g transform="rotate(-18 100 100)">
            <rect x="74" y="34" width="52" height="132" rx="8" fill="#CBD5E1" stroke="#64748B" strokeWidth="3" />
            <rect x="78" y="28" width="44" height="18" rx="3" fill="#475569" />
            <rect x="70" y="102" width="60" height="36" rx="4" fill="#94A3B8" />
            <ellipse cx="100" cy="34" rx="18" ry="6" fill="#0F172A" />
          </g>
        </svg>
      );
    case 'iss':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <rect x="18" y="96" width="164" height="8" rx="2" fill="#CBD5E1" />
          {[22, 42, 138, 158].map((x) => (
            <g key={x}>
              <rect x={x} y="38" width="14" height="54" rx="1" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.2" />
              <rect x={x} y="108" width="14" height="54" rx="1" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.2" />
            </g>
          ))}
          <rect x="92" y="62" width="16" height="76" rx="4" fill="#F8FAFC" stroke="#64748B" strokeWidth="2" />
          <rect x="74" y="90" width="52" height="20" rx="5" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
          <circle cx="100" cy="100" r="6" fill="#38BDF8" />
        </svg>
      );
    case 'bennu':
    case 'vesta':
    case 'phobos':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs><radialGradient id={gId} cx="0.35" cy="0.3" r="0.7"><stop offset="0%" stopColor={color} /><stop offset="100%" stopColor="#1E293B" /></radialGradient></defs>
          <path d={key === 'bennu' ? 'M100 26 L154 74 L166 112 L134 166 L82 174 L38 134 L34 78 Z' : 'M96 30 C148 26 176 62 170 112 C164 156 128 176 80 168 C34 160 22 118 32 76 C42 42 64 32 96 30 Z'} fill={`url(#${gId})`} stroke={secondary} strokeWidth="2.5" />
          <circle cx="78" cy="84" r="18" fill="#0F172A" opacity="0.28" />
          <circle cx="128" cy="118" r="14" fill="#0F172A" opacity="0.25" />
          <circle cx="94" cy="138" r="9" fill="#0F172A" opacity="0.3" />
          <circle cx="118" cy="68" r="7" fill="#0F172A" opacity="0.22" />
        </svg>
      );
    case 'comet67p':
    case 'halley':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs><linearGradient id={gId} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={secondary} stopOpacity="0.85" /><stop offset="100%" stopColor={secondary} stopOpacity="0" /></linearGradient></defs>
          <polygon points="74,88 188,22 192,62 96,120" fill={`url(#${gId})`} opacity="0.65" />
          {key === 'comet67p' ? (
            <g fill={color} stroke="#94A3B8" strokeWidth="2.5">
              <ellipse cx="78" cy="116" rx="44" ry="30" transform="rotate(-18 78 116)" />
              <ellipse cx="114" cy="88" rx="26" ry="20" transform="rotate(20 114 88)" />
            </g>
          ) : (
            <g>
              <circle cx="74" cy="112" r="38" fill={secondary} opacity="0.25" />
              <ellipse cx="74" cy="112" rx="26" ry="18" transform="rotate(-24 74 112)" fill={color} stroke="#E2E8F0" strokeWidth="2" />
            </g>
          )}
        </svg>
      );
    case 'neutron':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs><radialGradient id={gId} cx="0.5" cy="0.5" r="0.5"><stop offset="0%" stopColor="#FFFFFF" /><stop offset="45%" stopColor="#38BDF8" /><stop offset="100%" stopColor="#0284C7" stopOpacity="0" /></radialGradient></defs>
          <path d="M100 100 L64 12 L106 6 Z" fill="#38BDF8" opacity="0.5" />
          <path d="M100 100 L136 188 L94 194 Z" fill="#38BDF8" opacity="0.5" />
          <ellipse cx="100" cy="100" rx="82" ry="34" fill="none" stroke="#7DD3FC" strokeWidth="2" opacity="0.45" transform="rotate(-20 100 100)" />
          <circle cx="100" cy="100" r="68" fill={`url(#${gId})`} opacity="0.65" />
          <circle cx="100" cy="100" r="32" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="4" />
        </svg>
      );
    case 'sgr_a':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs><radialGradient id={gId} cx="0.5" cy="0.5" r="0.5"><stop offset="0%" stopColor="#F97316" stopOpacity="0.9" /><stop offset="60%" stopColor="#EA580C" stopOpacity="0.35" /><stop offset="100%" stopColor="#EA580C" stopOpacity="0" /></radialGradient></defs>
          <circle cx="100" cy="100" r="88" fill={`url(#${gId})`} />
          <ellipse cx="100" cy="100" rx="86" ry="22" fill="none" stroke="#FDBA74" strokeWidth="8" opacity="0.78" transform="rotate(-12 100 100)" />
          <circle cx="100" cy="100" r="46" fill="#000000" stroke="#FB923C" strokeWidth="4" />
          <ellipse cx="100" cy="102" rx="86" ry="20" fill="none" stroke="#FED7AA" strokeWidth="3" opacity="0.9" transform="rotate(-12 100 100)" />
        </svg>
      );
    case 'saturn':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs><radialGradient id={gId} cx="0.35" cy="0.3" r="0.75"><stop offset="0%" stopColor="#FEF08A" /><stop offset="60%" stopColor="#D97706" /><stop offset="100%" stopColor="#78350F" /></radialGradient></defs>
          <g transform="rotate(-16 100 100)">
            <ellipse cx="100" cy="100" rx="92" ry="24" fill="none" stroke="#FEF3C7" strokeWidth="14" opacity="0.5" />
            <ellipse cx="100" cy="100" rx="74" ry="18" fill="none" stroke="#CBD5E1" strokeWidth="5" opacity="0.45" />
            <circle cx="100" cy="100" r="42" fill={`url(#${gId})`} />
            <path d="M60 92 Q100 102 140 92" fill="none" stroke="#FEF9C3" strokeWidth="4" opacity="0.5" />
            <path d="M62 110 Q100 118 138 110" fill="none" stroke="#92400E" strokeWidth="4" opacity="0.4" />
            <path d="M8 100 A92 24 0 0 0 192 100" fill="none" stroke="#FDE68A" strokeWidth="12" opacity="0.92" />
            <path d="M24 100 A76 19 0 0 0 176 100" fill="none" stroke="#92400E" strokeWidth="3" opacity="0.65" />
          </g>
        </svg>
      );
    case 'sun':
    case 'proxima':
    case 'sirius':
    case 'pollux':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs>
            <radialGradient id={`${gId}-glow`} cx="0.5" cy="0.5" r="0.5"><stop offset="0%" stopColor={secondary} /><stop offset="55%" stopColor={color} stopOpacity="0.6" /><stop offset="100%" stopColor={color} stopOpacity="0" /></radialGradient>
            <radialGradient id={`${gId}-core`} cx="0.38" cy="0.34" r="0.7"><stop offset="0%" stopColor="#FFFFFF" /><stop offset="45%" stopColor={secondary} /><stop offset="100%" stopColor={color} /></radialGradient>
          </defs>
          <circle cx="100" cy="100" r="96" fill={`url(#${gId}-glow)`} />
          <circle cx="100" cy="100" r="64" fill={`url(#${gId}-core)`} />
        </svg>
      );
    default: {
      const isEarth = key === 'earth';
      const isJupiter = key === 'jupiter';
      const isUranus = key === 'uranus';
      const isCratered = key === 'moon' || key === 'mercury' || key === 'ceres' || key === 'europa';
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs>
            <radialGradient id={gId} cx="0.34" cy="0.3" r="0.72">
              <stop offset="0%" stopColor={isEarth ? '#60A5FA' : color} />
              <stop offset="100%" stopColor={isEarth ? '#1E3A8A' : key === 'neptune' ? '#1E3A8A' : '#0F172A'} />
            </radialGradient>
            <clipPath id={`${gId}-clip`}><circle cx="100" cy="100" r="72" /></clipPath>
          </defs>
          {isUranus && <ellipse cx="100" cy="100" rx="22" ry="92" fill="none" stroke="#BAE6FD" strokeWidth="4" opacity="0.55" transform="rotate(14 100 100)" />}
          <circle cx="100" cy="100" r="72" fill={`url(#${gId})`} />
          <g clipPath={`url(#${gId}-clip)`}>
            {isEarth && (
              <>
                <path d="M58 68 C78 52 108 58 102 86 C94 106 72 108 62 90 Z" fill="#22C55E" opacity="0.92" />
                <path d="M108 108 C132 96 154 114 142 142 C126 154 102 144 108 108 Z" fill="#16A34A" opacity="0.9" />
                <path d="M44 128 Q100 112 162 128" fill="none" stroke="#FFFFFF" strokeWidth="6" opacity="0.3" />
              </>
            )}
            {isJupiter && (
              <>
                <rect x="24" y="54" width="152" height="14" fill="#FDE68A" opacity="0.6" />
                <rect x="24" y="78" width="152" height="18" fill="#B45309" opacity="0.55" />
                <rect x="24" y="106" width="152" height="14" fill="#FEF3C7" opacity="0.55" />
                <rect x="24" y="130" width="152" height="16" fill="#92400E" opacity="0.55" />
                <ellipse cx="122" cy="116" rx="18" ry="10" fill="#DC2626" opacity="0.88" />
              </>
            )}
            {key === 'mars' && <path d="M62 84 Q104 96 144 80" fill="none" stroke="#7F1D1D" strokeWidth="10" opacity="0.5" strokeLinecap="round" />}
            {key === 'pluto' && <path d="M98 112 C86 96 68 104 76 122 C84 138 98 144 98 144 C98 144 112 138 120 122 C128 104 110 96 98 112 Z" fill="#F5F5F4" opacity="0.72" />}
            {key === 'europa' && (
              <g stroke="#92400E" strokeWidth="2.5" opacity="0.55" fill="none">
                <path d="M36 72 L164 118" /><path d="M44 140 L152 64" /><path d="M72 34 L126 168" />
              </g>
            )}
            {isCratered && (
              <g fill="#0F172A" opacity="0.24">
                <circle cx="76" cy="76" r="14" /><circle cx="122" cy="112" r="19" /><circle cx="88" cy="134" r="10" /><circle cx="128" cy="68" r="8" />
              </g>
            )}
            {(key === 'neptune' || key === 'venus' || key === 'titan') && (
              <g stroke={secondary} strokeWidth="7" opacity="0.32" fill="none">
                <path d="M22 76 Q100 90 178 72" /><path d="M22 118 Q100 132 178 114" />
              </g>
            )}
            <circle cx="100" cy="100" r="72" fill="none" stroke="#FFFFFF" strokeWidth="6" opacity="0.12" />
          </g>
          <circle cx="100" cy="100" r="72" fill="none" stroke={secondary} strokeWidth="1.5" opacity="0.35" />
        </svg>
      );
    }
  }
}
