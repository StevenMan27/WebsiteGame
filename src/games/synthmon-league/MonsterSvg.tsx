import { getSpecies, type BodyShape } from './monsters';

interface MonsterSvgProps {
  dexId: number;
  size?: number;
  silhouette?: boolean;
  className?: string;
}

function renderOrganicBody(
  shape: BodyShape,
  bodyFill: string,
  accentFill: string,
  rim: string,
  stage: 1 | 2 | 3,
) {
  const s = 0.86 + stage * 0.08;
  switch (shape) {
    case 'avian':
      return (
        <g transform={`scale(${s})`}>
          <path d="M-18,-2 C-40,-24 -58,-18 -54,2 C-46,8 -32,6 -22,12 Z" fill={accentFill} />
          <path d="M18,-2 C40,-24 58,-18 54,2 C46,8 32,6 22,12 Z" fill={accentFill} />
          <path d="M0,-30 C24,-30 34,-8 30,14 C24,30 -24,30 -30,14 C-34,-8 -24,-30 0,-30 Z" fill={bodyFill} />
          <path d="M-14,-22 C-4,-28 8,-28 16,-20" fill="none" stroke={rim} strokeWidth="3" strokeLinecap="round" opacity="0.45" />
          <path d="M-8,2 C0,-2 8,2 0,15 Z" fill="#FDE047" />
          <path d="M-10,-28 C-14,-42 -2,-40 0,-30 C4,-42 14,-40 10,-28" fill={accentFill} />
        </g>
      );
    case 'serpent':
      return (
        <g transform={`scale(${s})`}>
          <path d="M-32,28 C-20,44 10,44 26,20 C36,4 36,-14 20,-22" fill="none" stroke={bodyFill} strokeWidth="22" strokeLinecap="round" />
          <path d="M-24,26 C-12,38 8,36 20,18" fill="none" stroke={rim} strokeWidth="4" strokeLinecap="round" opacity="0.32" />
          <path d="M18,-18 C32,-30 46,-26 42,-8 C34,-2 24,-6 18,-10 Z" fill={accentFill} />
          <ellipse cx="0" cy="-6" rx="25" ry="23" fill={bodyFill} />
          <ellipse cx="-8" cy="-16" rx="9" ry="5" fill="#FFFFFF" opacity="0.22" transform="rotate(-20 -8 -16)" />
        </g>
      );
    case 'golem':
      return (
        <g transform={`scale(${s})`}>
          <rect x="-46" y="-12" width="19" height="36" rx="9.5" fill={accentFill} />
          <rect x="27" y="-12" width="19" height="36" rx="9.5" fill={accentFill} />
          <path d="M-24,-30 C-10,-36 10,-36 24,-30 C36,-20 38,8 28,24 C16,32 -16,32 -28,24 C-38,8 -36,-20 -24,-30 Z" fill={bodyFill} />
          <path d="M-18,-22 C-6,-28 8,-28 18,-22" fill="none" stroke={rim} strokeWidth="3.5" strokeLinecap="round" opacity="0.38" />
          <path d="M-14,16 L0,22 L14,16" fill="none" stroke={accentFill} strokeWidth="4" strokeLinecap="round" opacity="0.65" />
        </g>
      );
    case 'orb':
      return (
        <g transform={`scale(${s})`}>
          <ellipse cx="0" cy="2" rx="48" ry="13" fill="none" stroke={accentFill} strokeWidth="4.5" opacity="0.72" transform="rotate(-18)" />
          <circle cx="0" cy="0" r="30" fill={bodyFill} />
          <ellipse cx="-10" cy="-12" rx="12" ry="7" fill="#FFFFFF" opacity="0.28" transform="rotate(-26 -10 -12)" />
          <ellipse cx="0" cy="2" rx="48" ry="13" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.38" strokeDasharray="12 18" transform="rotate(-18)" />
        </g>
      );
    case 'blade':
      return (
        <g transform={`scale(${s})`}>
          <path d="M-14,-10 C-36,-18 -54,0 -44,24 C-30,22 -18,16 -12,12 Z" fill={accentFill} />
          <path d="M14,-10 C36,-18 54,0 44,24 C30,22 18,16 12,12 Z" fill={accentFill} />
          <path d="M0,-38 C16,-20 30,-2 24,18 C16,32 -16,32 -24,18 C-30,-2 -16,-20 0,-38 Z" fill={bodyFill} />
          <path d="M0,-30 C8,-16 14,-2 10,12" fill="none" stroke={rim} strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
        </g>
      );
    case 'beast':
    default:
      return (
        <g transform={`scale(${s})`}>
          <path d="M-24,-12 C-36,-32 -28,-46 -12,-34 C-8,-28 -8,-20 -12,-14 Z" fill={accentFill} />
          <path d="M24,-12 C36,-32 28,-46 12,-34 C8,-28 8,-20 12,-14 Z" fill={accentFill} />
          <path d="M0,-28 C22,-28 34,-12 32,12 C28,30 -28,30 -32,12 C-34,-12 -22,-28 0,-28 Z" fill={bodyFill} />
          <ellipse cx="0" cy="14" rx="18" ry="12" fill="#FFFFFF" opacity="0.22" />
          <path d="M-14,-20 C-4,-24 8,-24 14,-20" fill="none" stroke={rim} strokeWidth="3" strokeLinecap="round" opacity="0.4" />
        </g>
      );
  }
}

export function MonsterSvg({ dexId, size = 96, silhouette = false, className = '' }: MonsterSvgProps) {
  const sp = getSpecies(dexId);
  const id = `sm-${dexId}-${silhouette ? 's' : 'c'}`;
  const eyeOffset = 9.5 + (sp.familyIdx % 3) * 1.8;

  return (
    <svg
      width={size}
      height={size}
      viewBox="-64 -64 128 128"
      role="img"
      aria-label={silhouette ? 'Spesies belum ditemukan' : sp.name}
      className={className}
    >
      <defs>
        <radialGradient id={`${id}-body`} cx="35%" cy="28%" r="76%">
          <stop offset="0%" stopColor={silhouette ? '#475569' : '#FFFFFF'} stopOpacity={silhouette ? 1 : 0.42} />
          <stop offset="32%" stopColor={silhouette ? '#334155' : sp.primaryColor} />
          <stop offset="100%" stopColor={silhouette ? '#0F172A' : '#0F172A'} stopOpacity={silhouette ? 1 : 0.72} />
        </radialGradient>
        <linearGradient id={`${id}-acc`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={silhouette ? '#475569' : sp.accentColor} />
          <stop offset="100%" stopColor={silhouette ? '#1E293B' : sp.primaryColor} stopOpacity="0.9" />
        </linearGradient>
        <radialGradient id={`${id}-aura`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={sp.accentColor} stopOpacity="0.42" />
          <stop offset="100%" stopColor={sp.accentColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft contact shadow */}
      <ellipse cx="0" cy="40" rx={24 + sp.stage * 5} ry="6" fill="#0F172A" opacity={silhouette ? 0.14 : 0.2} />

      {/* Evolution ambient halo */}
      {!silhouette && sp.stage >= 2 && (
        <circle cx="0" cy="0" r={sp.stage === 3 ? 56 : 48} fill={`url(#${id}-aura)`} opacity={sp.stage === 3 ? 0.9 : 0.55} />
      )}

      {renderOrganicBody(sp.shape, `url(#${id}-body)`, `url(#${id}-acc)`, sp.accentColor, sp.stage)}

      {!silhouette && sp.stage === 3 && (
        <path d="M-12,-34 L-7,-46 L0,-37 L7,-46 L12,-34 Z" fill="#FDE047" opacity="0.95" />
      )}

      {!silhouette && (
        <>
          <circle cx={-eyeOffset} cy="-4" r="6.4" fill="#FFFFFF" />
          <circle cx={eyeOffset} cy="-4" r="6.4" fill="#FFFFFF" />
          <circle cx={-eyeOffset} cy="-3.5" r="3.4" fill="#0F172A" />
          <circle cx={eyeOffset} cy="-3.5" r="3.4" fill="#0F172A" />
          <circle cx={-eyeOffset - 1.3} cy="-5.2" r="1.4" fill="#FFFFFF" />
          <circle cx={eyeOffset - 1.3} cy="-5.2" r="1.4" fill="#FFFFFF" />
          {sp.familyIdx % 2 === 0 ? (
            <path d="M-7,10 Q0,15 7,10" fill="none" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
          ) : (
            <path d="M-5,10 Q0,16 5,10 Z" fill="#FDE047" opacity="0.9" />
          )}
        </>
      )}
    </svg>
  );
}
