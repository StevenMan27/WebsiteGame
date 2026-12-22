import type { SpaceObject } from './data';
import { SpaceSvgSmall } from './SpaceSvgSmall';

interface CosmicSvgProps {
  object: SpaceObject;
  className?: string;
}

export function SpaceSvgCosmic({ object, className = 'w-full h-full' }: CosmicSvgProps) {
  const { key, color, secondary, name } = object;
  const gId = `scg-${key}`;

  switch (key) {
    case 'earth_orbit':
    case 'neptune_orbit':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <circle cx="100" cy="100" r="82" fill="none" stroke={color} strokeWidth="2.5" strokeDasharray={key === 'earth_orbit' ? '6 5' : undefined} opacity="0.85" />
          {key === 'neptune_orbit' && (
            <>
              <circle cx="100" cy="100" r="56" fill="none" stroke="#93C5FD" strokeWidth="1.5" opacity="0.45" />
              <circle cx="100" cy="100" r="34" fill="none" stroke="#60A5FA" strokeWidth="1.2" opacity="0.4" />
              <circle cx="100" cy="100" r="18" fill="none" stroke="#FDE047" strokeWidth="1" opacity="0.4" />
            </>
          )}
          <circle cx="100" cy="100" r={key === 'earth_orbit' ? 12 : 7} fill="#FBBF24" />
          <circle cx="182" cy="100" r={key === 'earth_orbit' ? 7 : 6} fill={secondary} stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      );
    case 'm87':
    case 'ton618':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs>
            <radialGradient id={gId} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor={secondary} stopOpacity="0.95" />
              <stop offset="52%" stopColor={secondary} stopOpacity="0.35" />
              <stop offset="100%" stopColor={secondary} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r="94" fill={`url(#${gId})`} />
          {key === 'ton618' && (
            <>
              <polygon points="100,100 84,6 116,6" fill="#C084FC" opacity="0.42" />
              <polygon points="100,100 84,194 116,194" fill="#C084FC" opacity="0.42" />
            </>
          )}
          <ellipse cx="100" cy="100" rx="88" ry="22" fill="none" stroke={secondary} strokeWidth="9" opacity="0.82" transform="rotate(-14 100 100)" />
          <circle cx="100" cy="100" r="44" fill="#000000" stroke={secondary} strokeWidth="4.5" />
          <ellipse cx="100" cy="100" rx="86" ry="18" fill="none" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.65" transform="rotate(-14 100 100)" />
        </svg>
      );
    case 'oort':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <circle cx="100" cy="100" r="88" fill={secondary} opacity="0.1" />
          <circle cx="100" cy="100" r="82" fill="none" stroke="#94A3B8" strokeWidth="10" strokeDasharray="3 9" opacity="0.55" />
          <circle cx="100" cy="100" r="64" fill="none" stroke="#38BDF8" strokeWidth="6" strokeDasharray="2 7" opacity="0.5" />
          <circle cx="100" cy="100" r="42" fill="none" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 6" opacity="0.4" />
          <circle cx="100" cy="100" r="5" fill="#FDE047" />
        </svg>
      );
    case 'ring_nebula':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs><radialGradient id={gId} cx="0.5" cy="0.5" r="0.5"><stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.2" /><stop offset="55%" stopColor="#2DD4BF" stopOpacity="0.88" /><stop offset="78%" stopColor="#F43F5E" stopOpacity="0.85" /><stop offset="100%" stopColor="#F43F5E" stopOpacity="0" /></radialGradient></defs>
          <ellipse cx="100" cy="100" rx="84" ry="66" fill={`url(#${gId})`} transform="rotate(-18 100 100)" />
          <ellipse cx="100" cy="100" rx="34" ry="26" fill="#05070E" opacity="0.72" transform="rotate(-18 100 100)" />
          <circle cx="100" cy="100" r="4" fill="#FFFFFF" />
        </svg>
      );
    case 'pillars':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs><linearGradient id={gId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FDE68A" /><stop offset="30%" stopColor="#0F766E" /><stop offset="100%" stopColor="#042F2E" /></linearGradient></defs>
          <circle cx="100" cy="100" r="88" fill="#0F766E" opacity="0.22" />
          <path d="M40 180 L48 86 Q56 54 74 70 L82 180 Z" fill={`url(#${gId})`} />
          <path d="M84 180 L94 42 Q108 18 122 44 L128 180 Z" fill={`url(#${gId})`} />
          <path d="M128 180 L138 102 Q150 78 164 104 L168 180 Z" fill={`url(#${gId})`} />
          <circle cx="104" cy="36" r="4" fill="#FFFFFF" /><circle cx="62" cy="68" r="3" fill="#FEF08A" />
        </svg>
      );
    case 'crab':
    case 'orion':
    case 'tarantula':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs><radialGradient id={gId} cx="0.5" cy="0.5" r="0.5"><stop offset="0%" stopColor="#FFFFFF" /><stop offset="35%" stopColor={color} stopOpacity="0.88" /><stop offset="72%" stopColor={secondary} stopOpacity="0.48" /><stop offset="100%" stopColor={secondary} stopOpacity="0" /></radialGradient></defs>
          <circle cx="100" cy="100" r="92" fill={`url(#${gId})`} />
          <g fill="none" stroke={secondary} strokeWidth="3.5" opacity="0.55" strokeLinecap="round">
            <path d="M36 90 Q80 42 138 56" /><path d="M44 134 Q100 162 162 114" />
            <path d="M68 42 Q112 96 76 164" /><path d="M132 38 Q92 102 146 154" />
          </g>
        </svg>
      );
    case 'milky_way':
    case 'andromeda':
    case 'smc':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs><radialGradient id={gId} cx="0.5" cy="0.5" r="0.5"><stop offset="0%" stopColor="#FEF9C3" /><stop offset="32%" stopColor={color} stopOpacity="0.8" /><stop offset="100%" stopColor={color} stopOpacity="0" /></radialGradient></defs>
          <g transform={key === 'andromeda' ? 'rotate(-28 100 100)' : 'rotate(12 100 100)'}>
            <ellipse cx="100" cy="100" rx="92" ry={key === 'andromeda' ? 38 : 66} fill={`url(#${gId})`} />
            {key !== 'smc' && (
              <g fill="none" stroke="#E0F2FE" strokeWidth="4.5" opacity="0.6" strokeLinecap="round">
                <path d="M100 100 C138 80 164 98 176 118" /><path d="M100 100 C62 120 36 102 24 82" />
                <path d="M100 100 C122 136 98 158 76 168" /><path d="M100 100 C78 64 102 42 124 32" />
              </g>
            )}
            <ellipse cx="100" cy="100" rx="22" ry={key === 'andromeda' ? 14 : 18} fill="#FFFFFF" opacity="0.92" />
          </g>
        </svg>
      );
    case 'ic1101':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs><radialGradient id={gId} cx="0.5" cy="0.5" r="0.5"><stop offset="0%" stopColor="#FFFFFF" /><stop offset="35%" stopColor="#FEF08A" /><stop offset="70%" stopColor="#F59E0B" stopOpacity="0.4" /><stop offset="100%" stopColor="#F59E0B" stopOpacity="0" /></radialGradient></defs>
          <ellipse cx="100" cy="100" rx="94" ry="70" fill={`url(#${gId})`} transform="rotate(-12 100 100)" />
        </svg>
      );
    case 'local_group':
    case 'virgo':
    case 'laniakea':
    case 'sloan':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs><radialGradient id={gId} cx="0.5" cy="0.5" r="0.5"><stop offset="0%" stopColor={color} stopOpacity="0.35" /><stop offset="100%" stopColor="#05070E" stopOpacity="0" /></radialGradient></defs>
          <circle cx="100" cy="100" r="92" fill={`url(#${gId})`} />
          <g stroke={color} strokeWidth="2.2" opacity="0.62" fill="none" strokeLinecap="round">
            <path d="M24 112 Q78 60 120 96 T178 72" />
            <path d="M36 62 Q92 128 158 134" />
            <path d="M62 162 Q100 100 144 38" />
            {key === 'laniakea' && <path d="M18 148 Q100 94 182 146" stroke={secondary} />}
          </g>
          {[[60, 74], [100, 100], [142, 82], [116, 134], [78, 128], [156, 124], [48, 118], [134, 48], [86, 46]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i === 1 ? 6 : 3.5} fill={i % 2 === 0 ? '#FFFFFF' : secondary} />
          ))}
        </svg>
      );
    case 'universe':
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs><radialGradient id={gId} cx="0.5" cy="0.5" r="0.5"><stop offset="0%" stopColor="#22D3EE" stopOpacity="0.38" /><stop offset="55%" stopColor="#4F46E5" stopOpacity="0.45" /><stop offset="92%" stopColor="#0F172A" stopOpacity="0.9" /><stop offset="100%" stopColor="#22D3EE" stopOpacity="0.95" /></radialGradient></defs>
          <circle cx="100" cy="100" r="92" fill={`url(#${gId})`} stroke="#22D3EE" strokeWidth="2.5" />
          <g stroke="#BAE6FD" strokeWidth="1.2" opacity="0.55" fill="none">
            <path d="M22 100 Q72 44 128 84 T182 102" />
            <path d="M40 50 Q100 104 166 56" />
            <path d="M40 150 Q104 92 162 148" />
            <path d="M98 14 Q62 100 102 186" />
            <path d="M102 14 Q142 100 98 186" />
          </g>
          {[[100, 100], [64, 72], [136, 76], [72, 134], [132, 132], [100, 52], [100, 148], [46, 100], [154, 100]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i === 0 ? 4.5 : 2.6} fill="#FFFFFF" opacity={i === 0 ? 0.95 : 0.78} />
          ))}
        </svg>
      );
    default:
      // Giant stars (Arcturus, Aldebaran, Rigel, Pistol, Antares, Betelgeuse, VY CMa, UY Scuti, Stephenson 2-18)
      return (
        <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
          <defs>
            <radialGradient id={`${gId}-halo`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor={secondary} stopOpacity="0.95" />
              <stop offset="56%" stopColor={color} stopOpacity="0.65" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${gId}-body`} cx="0.36" cy="0.34" r="0.7">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <stop offset="38%" stopColor={secondary} />
              <stop offset="100%" stopColor={color} />
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r="98" fill={`url(#${gId}-halo)`} />
          <circle cx="100" cy="100" r="68" fill={`url(#${gId}-body)`} />
          <circle cx="80" cy="112" r="10" fill={color} opacity="0.28" />
          <circle cx="122" cy="84" r="14" fill={color} opacity="0.24" />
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
