import { getSpecies, type BodyShape } from './monsters';

interface MonsterSvgProps {
  dexId: number;
  size?: number;
  silhouette?: boolean;
  className?: string;
}

function renderBody(shape: BodyShape, fill: string, stroke: string, accent: string, stage: 1 | 2 | 3) {
  const s = 0.88 + stage * 0.08;
  switch (shape) {
    case 'avian':
      return (
        <g transform={`scale(${s})`}>
          <polygon points="-22,-4 -56,-22 -42,14" fill={accent} stroke={stroke} strokeWidth="3.5" />
          <polygon points="22,-4 56,-22 42,14" fill={accent} stroke={stroke} strokeWidth="3.5" />
          <ellipse cx="0" cy="4" rx="28" ry="26" fill={fill} stroke={stroke} strokeWidth="4" />
          <polygon points="-7,4 7,4 0,18" fill="#FDE047" stroke={stroke} strokeWidth="2.5" />
        </g>
      );
    case 'serpent':
      return (
        <g transform={`scale(${s})`}>
          <path d="M-30,28 Q-12,44 12,24 T32,-8" fill="none" stroke={fill} strokeWidth="20" strokeLinecap="round" />
          <path d="M-30,28 Q-12,44 12,24 T32,-8" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" opacity="0.35" />
          <circle cx="0" cy="-6" r="24" fill={fill} stroke={stroke} strokeWidth="4" />
          <polygon points="22,-16 40,-24 30,-2" fill={accent} stroke={stroke} strokeWidth="3" />
        </g>
      );
    case 'golem':
      return (
        <g transform={`scale(${s})`}>
          <rect x="-42" y="-12" width="16" height="32" rx="6" fill={accent} stroke={stroke} strokeWidth="3.5" />
          <rect x="26" y="-12" width="16" height="32" rx="6" fill={accent} stroke={stroke} strokeWidth="3.5" />
          <polygon points="-28,-28 28,-28 34,26 -34,26" fill={fill} stroke={stroke} strokeWidth="4" />
        </g>
      );
    case 'orb':
      return (
        <g transform={`scale(${s})`}>
          <ellipse cx="0" cy="0" rx="44" ry="12" fill="none" stroke={accent} strokeWidth="4" transform="rotate(-18)" />
          <circle cx="0" cy="0" r="28" fill={fill} stroke={stroke} strokeWidth="4" />
        </g>
      );
    case 'blade':
      return (
        <g transform={`scale(${s})`}>
          <polygon points="-44,18 -14,-18 -20,26" fill={accent} stroke={stroke} strokeWidth="3.5" />
          <polygon points="44,18 14,-18 20,26" fill={accent} stroke={stroke} strokeWidth="3.5" />
          <polygon points="0,-36 30,2 0,30 -30,2" fill={fill} stroke={stroke} strokeWidth="4" />
        </g>
      );
    case 'beast':
    default:
      return (
        <g transform={`scale(${s})`}>
          <polygon points="-24,-18 -34,-42 -8,-26" fill={accent} stroke={stroke} strokeWidth="3.5" />
          <polygon points="24,-18 34,-42 8,-26" fill={accent} stroke={stroke} strokeWidth="3.5" />
          <polygon points="-26,-24 26,-24 34,12 22,30 -22,30 -34,12" fill={fill} stroke={stroke} strokeWidth="4" />
        </g>
      );
  }
}

export function MonsterSvg({ dexId, size = 96, silhouette = false, className = '' }: MonsterSvgProps) {
  const sp = getSpecies(dexId);
  const fill = silhouette ? '#334155' : sp.primaryColor;
  const accent = silhouette ? '#475569' : sp.accentColor;
  const stroke = '#0F172A';
  const eyeOffset = 9 + (sp.familyIdx % 3) * 2;
  const showCrown = sp.stage === 3 && !silhouette;
  const showAura = sp.stage >= 2 && !silhouette;

  return (
    <svg
      width={size}
      height={size}
      viewBox="-64 -64 128 128"
      role="img"
      aria-label={silhouette ? 'Spesies belum ditemukan' : sp.name}
      className={className}
    >
      {showAura && (
        <circle cx="0" cy="0" r={sp.stage === 3 ? 54 : 46} fill="none" stroke={accent} strokeWidth="2.5" strokeDasharray={sp.stage === 3 ? '8 5' : '5 7'} opacity="0.7" />
      )}
      {renderBody(sp.shape, fill, stroke, accent, sp.stage)}
      {showCrown && (
        <polygon points="-14,-34 -7,-48 0,-36 7,-48 14,-34" fill="#FACC15" stroke={stroke} strokeWidth="2.5" />
      )}
      {!silhouette && (
        <>
          <circle cx={-eyeOffset} cy="-4" r="6" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <circle cx={eyeOffset} cy="-4" r="6" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <circle cx={-eyeOffset} cy="-4" r="2.8" fill={stroke} />
          <circle cx={eyeOffset} cy="-4" r="2.8" fill={stroke} />
          {sp.familyIdx % 2 === 0 ? (
            <path d="M-8,10 Q0,16 8,10" fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          ) : (
            <polygon points="-6,10 6,10 0,16" fill="#FDE047" stroke={stroke} strokeWidth="1.5" />
          )}
        </>
      )}
    </svg>
  );
}
