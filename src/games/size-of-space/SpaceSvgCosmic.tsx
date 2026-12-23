import type { SpaceObject } from './data';
import { SpaceSvgSmall } from './SpaceSvgSmall';

interface CosmicSvgProps {
  object: SpaceObject;
  className?: string;
}

export function SpaceSvgCosmic({ object, className = 'w-full h-full' }: CosmicSvgProps) {
  const { key, color, secondary, name } = object;
  const gId = `scg-${key}`;
  const blurId = `${gId}-b`;

  switch (key) {
    case 'earth_orbit':
    case 'neptune_orbit': {
      const isEarth = key === 'earth_orbit';
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs>
            <radialGradient id={`${gId}-disk`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.28" />
              <stop offset="32%" stopColor={color} stopOpacity="0.14" />
              <stop offset="78%" stopColor={color} stopOpacity="0.06" />
              <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${gId}-sun`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="32%" stopColor="#FDE047" />
              <stop offset="68%" stopColor="#F59E0B" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${gId}-orb`} cx="0.35" cy="0.32" r="0.68">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor={secondary} />
              <stop offset="100%" stopColor="#0F172A" />
            </radialGradient>
            <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.5" />
            </filter>
          </defs>
          <circle cx="100" cy="100" r="96" fill={`url(#${gId}-disk)`} />
          <circle cx="100" cy="100" r="80" fill="none" stroke={color} strokeWidth="6" opacity="0.18" filter={`url(#${blurId})`} />
          <circle cx="100" cy="100" r="80" fill="none" stroke={color} strokeWidth="1.6" strokeDasharray={isEarth ? '6 6' : undefined} opacity="0.82" />
          <path d="M100 20 A80 80 0 0 1 180 100" fill="none" stroke="#E0F2FE" strokeWidth="2.2" strokeLinecap="round" opacity="0.68" />
          {!isEarth && (
            <>
              <circle cx="100" cy="100" r="56" fill="none" stroke="#93C5FD" strokeWidth="1.2" opacity="0.38" />
              <circle cx="100" cy="100" r="36" fill="none" stroke="#60A5FA" strokeWidth="1" opacity="0.36" />
              <circle cx="100" cy="100" r="20" fill="none" stroke="#FDE047" strokeWidth="0.9" opacity="0.36" />
              <circle cx="136" cy="100" r="2.2" fill="#FDE68A" opacity="0.7" />
              <circle cx="62" cy="59" r="3.4" fill="#FDBA74" opacity="0.85" />
            </>
          )}
          <circle cx="100" cy="100" r={isEarth ? 28 : 20} fill={`url(#${gId}-sun)`} />
          <circle cx="100" cy="100" r={isEarth ? 8 : 5} fill="#FFFBEB" />
          <circle cx="180" cy="100" r={isEarth ? 14 : 11} fill={secondary} opacity="0.28" filter={`url(#${blurId})`} />
          <circle cx="180" cy="100" r={isEarth ? 7 : 5.5} fill={`url(#${gId}-orb)`} />
        </svg>
      );
    }
    case 'm87':
    case 'ton618': {
      const isTon = key === 'ton618';
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs>
            <radialGradient id={`${gId}-halo`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor={secondary} stopOpacity="0.92" />
              <stop offset="48%" stopColor={color} stopOpacity="0.46" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${gId}-jet-up`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#F5F3FF" stopOpacity="0.9" />
              <stop offset="30%" stopColor="#A78BFA" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${gId}-jet-dn`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F5F3FF" stopOpacity="0.9" />
              <stop offset="30%" stopColor="#A78BFA" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </linearGradient>
            <filter id={blurId} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>
          <circle cx="100" cy="100" r="95" fill={`url(#${gId}-halo)`} />
          {isTon && (
            <g transform="rotate(-14 100 100)" filter={`url(#${blurId})`}>
              <path d="M96 96 C92 58 88 26 78 2 L122 2 C112 26 108 58 104 96 Z" fill={`url(#${gId}-jet-up)`} opacity="0.72" />
              <path d="M96 104 C92 142 88 174 78 198 L122 198 C112 174 108 142 104 104 Z" fill={`url(#${gId}-jet-dn)`} opacity="0.72" />
              <line x1="100" y1="4" x2="100" y2="196" stroke="#F8FAFC" strokeWidth="2.5" opacity="0.65" />
            </g>
          )}
          <g transform="rotate(-14 100 100)">
            <ellipse cx="100" cy="96" rx="58" ry="48" fill="none" stroke={secondary} strokeWidth="10" opacity="0.34" filter={`url(#${blurId})`} />
            <ellipse cx="100" cy="100" rx="90" ry="20" fill="none" stroke={color} strokeWidth="14" opacity="0.55" filter={`url(#${blurId})`} />
            <ellipse cx="100" cy="100" rx="86" ry="16" fill="none" stroke={secondary} strokeWidth="6" opacity="0.88" />
            <circle cx="100" cy="100" r="39" fill="#020307" />
            <circle cx="100" cy="100" r="41" fill="none" stroke="#FFFBEB" strokeWidth="2" opacity="0.8" />
            <path d="M14 102 C48 124 152 124 186 102" fill="none" stroke="#FFFFFF" strokeWidth="2.4" opacity="0.72" filter={`url(#${blurId})`} />
          </g>
        </svg>
      );
    }
    case 'oort': {
      const specks = Array.from({ length: 44 }, (_, i) => {
        const ang = (i * 2.39996) % (Math.PI * 2);
        const rad = 28 + ((i * 19) % 62);
        return {
          x: Number((100 + Math.cos(ang) * rad).toFixed(1)),
          y: Number((100 + Math.sin(ang) * rad).toFixed(1)),
          r: Number((0.7 + (i % 4) * 0.45).toFixed(2)),
          op: Number((0.28 + ((i * 7) % 6) * 0.1).toFixed(2)),
        };
      });
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs>
            <radialGradient id={`${gId}-shell`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.16" />
              <stop offset="48%" stopColor="#94A3B8" stopOpacity="0.22" />
              <stop offset="78%" stopColor="#BAE6FD" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>
            <filter id={blurId} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.2" />
            </filter>
          </defs>
          <circle cx="100" cy="100" r="95" fill={`url(#${gId}-shell)`} />
          <ellipse cx="100" cy="100" rx="54" ry="22" fill="none" stroke="#38BDF8" strokeWidth="8" opacity="0.22" transform="rotate(-18 100 100)" filter={`url(#${blurId})`} />
          {specks.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 3 === 0 ? '#E0F2FE' : '#CBD5E1'} opacity={s.op} />
          ))}
          <circle cx="100" cy="100" r="10" fill="#FDE047" opacity="0.26" filter={`url(#${blurId})`} />
          <circle cx="100" cy="100" r="3.2" fill="#FEFCE8" />
        </svg>
      );
    }
    case 'ring_nebula':
    case 'pillars':
    case 'crab':
    case 'orion':
    case 'tarantula':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs>
            <radialGradient id={`${gId}-neb`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
              <stop offset="38%" stopColor={color} stopOpacity="0.72" />
              <stop offset="72%" stopColor={secondary} stopOpacity="0.4" />
              <stop offset="100%" stopColor={secondary} stopOpacity="0" />
            </radialGradient>
            <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>
          <circle cx="100" cy="100" r="94" fill={`url(#${gId}-neb)`} />
          <g fill="none" stroke={secondary} strokeWidth="7" opacity="0.42" strokeLinecap="round" filter={`url(#${blurId})`}>
            <path d="M36 92 C72 40 128 54 166 86" />
            <path d="M40 132 C88 172 138 148 168 110" />
            <path d="M68 38 C118 82 78 134 92 168" />
          </g>
          <circle cx="100" cy="100" r="4" fill="#FFFFFF" opacity="0.92" />
        </svg>
      );
    case 'milky_way':
    case 'andromeda':
    case 'smc':
    case 'ic1101':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs>
            <radialGradient id={`${gId}-core`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="30%" stopColor={color} stopOpacity="0.78" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </radialGradient>
            <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4.5" />
            </filter>
          </defs>
          <g transform={key === 'andromeda' ? 'rotate(-28 100 100)' : 'rotate(12 100 100)'}>
            <ellipse cx="100" cy="100" rx="94" ry={key === 'andromeda' ? 38 : 66} fill={`url(#${gId}-core)`} />
            {key !== 'smc' && key !== 'ic1101' && (
              <g fill="none" stroke="#E0F2FE" strokeWidth="7" opacity="0.45" strokeLinecap="round" filter={`url(#${blurId})`}>
                <path d="M100 100 C138 78 166 96 178 118" />
                <path d="M100 100 C62 122 34 104 22 82" />
                <path d="M100 100 C124 138 98 160 74 170" />
                <path d="M100 100 C76 62 102 40 126 30" />
              </g>
            )}
            <ellipse cx="100" cy="100" rx="22" ry={key === 'andromeda' ? 14 : 18} fill="#FFFFFF" opacity="0.9" filter={`url(#${blurId})`} />
          </g>
        </svg>
      );
    case 'local_group':
    case 'virgo':
    case 'laniakea':
    case 'sloan':
    case 'universe': {
      const isUniverse = key === 'universe';
      const nodes: [number, number, number][] = isUniverse
        ? [[100, 100, 5], [64, 72, 3.6], [136, 76, 3.8], [72, 134, 3.4], [132, 132, 3.8], [100, 48, 3.2], [100, 152, 3.2], [46, 100, 3], [154, 100, 3.2], [84, 96, 2.4], [118, 108, 2.6]]
        : [[60, 74, 4.2], [100, 100, 6.2], [142, 82, 4.6], [116, 134, 3.8], [78, 128, 3.6], [156, 124, 3.4], [48, 118, 3.2], [134, 48, 3.6], [86, 46, 3.4]];
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs>
            <radialGradient id={`${gId}-web`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor={isUniverse ? '#22D3EE' : color} stopOpacity="0.46" />
              <stop offset="56%" stopColor={isUniverse ? '#4F46E5' : secondary} stopOpacity="0.28" />
              <stop offset="92%" stopColor="#070B14" stopOpacity={isUniverse ? 0.86 : 0.14} />
              <stop offset="100%" stopColor={isUniverse ? '#38BDF8' : '#05070E'} stopOpacity={isUniverse ? 0.9 : 0} />
            </radialGradient>
            <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.2" />
            </filter>
          </defs>
          <circle cx="100" cy="100" r="93" fill={`url(#${gId}-web)`} />
          {isUniverse && (
            <circle cx="100" cy="100" r="91" fill="none" stroke="#67E8F9" strokeWidth="2.8" opacity="0.55" filter={`url(#${blurId})`} />
          )}
          <g stroke={isUniverse ? '#A5F3FC' : color} strokeWidth={isUniverse ? 4.5 : 6} opacity="0.28" fill="none" strokeLinecap="round" filter={`url(#${blurId})`}>
            <path d="M22 108 C64 58 118 82 180 76" />
            <path d="M36 60 C84 120 132 128 166 138" />
            <path d="M62 162 C98 112 124 72 146 36" />
            {key === 'laniakea' && <path d="M18 148 C78 90 122 92 182 146" stroke={secondary} />}
            {isUniverse && <path d="M100 12 C64 68 136 132 100 188" stroke="#818CF8" />}
          </g>
          <g stroke={isUniverse ? '#E0F2FE' : secondary} strokeWidth="1.3" opacity="0.58" fill="none" strokeLinecap="round">
            <path d="M22 108 C64 58 118 82 180 76" />
            <path d="M36 60 C84 120 132 128 166 138" />
            <path d="M62 162 C98 112 124 72 146 36" />
            {key === 'laniakea' && <path d="M18 148 C78 90 122 92 182 146" />}
          </g>
          {nodes.map(([x, y, r], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={r * 2.6} fill={i % 2 === 0 ? '#E0F2FE' : secondary} opacity="0.34" filter={`url(#${blurId})`} />
              <circle cx={x} cy={y} r={r * 0.65} fill="#FFFFFF" opacity="0.92" />
            </g>
          ))}
        </svg>
      );
    }
    default:
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs>
            <radialGradient id={`${gId}-halo`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor={secondary} stopOpacity="0.95" />
              <stop offset="56%" stopColor={color} stopOpacity="0.6" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${gId}-body`} cx="0.36" cy="0.34" r="0.72">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
              <stop offset="38%" stopColor={secondary} />
              <stop offset="82%" stopColor={color} />
              <stop offset="100%" stopColor="#1C0906" stopOpacity="0.92" />
            </radialGradient>
            <filter id={blurId} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>
          <circle cx="100" cy="100" r="97" fill={`url(#${gId}-halo)`} />
          <circle cx="100" cy="100" r="68" fill={`url(#${gId}-body)`} />
          <g filter={`url(#${blurId})`} opacity="0.34">
            <ellipse cx="80" cy="112" rx="18" ry="12" fill={color} />
            <ellipse cx="122" cy="84" rx="22" ry="14" fill={color} />
            <ellipse cx="96" cy="70" rx="14" ry="9" fill="#FFFBEB" />
          </g>
        </svg>
      );
  }
}

export function SpaceObjectSvg({ object, className = 'w-full h-full' }: CosmicSvgProps) {
  if (object.id <= 28) {
    return <SpaceSvgSmall object={object} className={className} />;
  }
  return <SpaceSvgCosmic object={object} className={className} />;
}
