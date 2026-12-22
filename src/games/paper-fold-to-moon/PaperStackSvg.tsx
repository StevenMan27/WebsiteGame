import { motion } from 'framer-motion';
import { MAX_COSMIC_FOLD, MOON_FOLD, type FoldMilestone } from './data';
import { resolveTransition, SPRING_SNAPPY } from '../../engine/motionPresets';

interface PaperStackSvgProps {
  fold: number;
  milestone: FoldMilestone;
  reducedMotion: boolean;
}

const THEME_SKY: Record<FoldMilestone['theme'], { top: string; bottom: string; dark: boolean }> = {
  paper: { top: '#F1F5F9', bottom: '#E2E8F0', dark: false },
  room: { top: '#DBEAFE', bottom: '#EFF6FF', dark: false },
  city: { top: '#93C5FD', bottom: '#DBEAFE', dark: false },
  sky: { top: '#1D4ED8', bottom: '#93C5FD', dark: true },
  space: { top: '#05070E', bottom: '#1E293B', dark: true },
  cosmic: { top: '#020617', bottom: '#172554', dark: true },
};

export function PaperStackSvg({ fold, milestone, reducedMotion }: PaperStackSvgProps) {
  const sky = THEME_SKY[milestone.theme];
  const progress = Math.min(1, fold / MOON_FOLD);
  const stackHeight = Math.max(6, Math.round(14 + progress * 156));
  const topY = 216 - stackHeight;
  const visibleLayers = Math.min(16, Math.max(1, fold + 1));
  const layerGap = visibleLayers > 1 ? stackHeight / visibleLayers : stackHeight;
  const cosmicActive = fold > MOON_FOLD;
  const cosmicProgress = cosmicActive
    ? Math.min(1, (fold - MOON_FOLD) / (MAX_COSMIC_FOLD - MOON_FOLD))
    : 0;

  return (
    <svg
      viewBox="0 0 460 250"
      className="w-full h-auto rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] block"
      role="img"
      aria-label={`Tumpukan kertas lipatan ke-${fold}, setinggi ${milestone.name}`}
    >
      <defs>
        <linearGradient id="pf-sky-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sky.top} />
          <stop offset="100%" stopColor={sky.bottom} />
        </linearGradient>
      </defs>

      <rect width="460" height="250" fill="url(#pf-sky-grad)" />

      {sky.dark && (
        <g opacity={0.85}>
          <circle cx="52" cy="36" r="1.8" fill="#F8FAFC" />
          <circle cx="118" cy="72" r="1.4" fill="#BAE6FD" />
          <circle cx="170" cy="28" r="2" fill="#FDE68A" />
          <circle cx="310" cy="42" r="1.6" fill="#F8FAFC" />
          <circle cx="388" cy="86" r="2" fill="#93C5FD" />
          <circle cx="424" cy="30" r="1.5" fill="#F8FAFC" />
          <circle cx="74" cy="128" r="1.2" fill="#E2E8F0" />
          <circle cx="352" cy="148" r="1.4" fill="#FDE68A" />
        </g>
      )}

      {/* Moon landmark visible as stack climbs toward fold 42 */}
      <g
        transform={`translate(${356 - cosmicProgress * 40}, ${52 + (1 - progress) * 28})`}
        opacity={milestone.theme === 'paper' ? 0.25 : 1}
      >
        <circle cx="0" cy="0" r={cosmicActive ? 18 : 26} fill="#FDE68A" stroke="#0F172A" strokeWidth="2" />
        <circle cx="-8" cy="-6" r="4" fill="#FCD34D" />
        <circle cx="7" cy="8" r="5" fill="#FCD34D" />
        <text
          x="0"
          y={cosmicActive ? 34 : 42}
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
          fontWeight="700"
          fill={sky.dark ? '#FDE68A' : '#0F172A'}
        >
          Bulan 384rb km
        </text>
      </g>

      {/* Subtle cosmic rings beyond fold 42 */}
      {cosmicActive && (
        <g opacity={0.35 + cosmicProgress * 0.45} transform="translate(230, 120)">
          <ellipse rx={90 + cosmicProgress * 110} ry={24 + cosmicProgress * 32} fill="none" stroke="#60A5FA" strokeWidth="2" strokeDasharray="6 6" />
          <ellipse rx={55 + cosmicProgress * 65} ry={16 + cosmicProgress * 18} fill="none" stroke="#F59E0B" strokeWidth="1.5" />
        </g>
      )}

      {/* Ground surface */}
      <rect x="0" y="216" width="460" height="34" fill={sky.dark ? '#0F172A' : '#CBD5E1'} />
      <line x1="0" y1="216" x2="460" y2="216" stroke="#0F172A" strokeWidth="2.5" />

      {/* 3D-feel folded paper stack */}
      <motion.g
        initial={false}
        animate={{ y: 0 }}
        transition={resolveTransition(SPRING_SNAPPY, reducedMotion)}
      >
        <polygon
          points={`168,${topY} 268,${topY} 288,${topY - 12} 188,${topY - 12}`}
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2"
        />
        <rect
          x="168"
          y={topY}
          width="100"
          height={stackHeight}
          fill="#F8FAFC"
          stroke="#0F172A"
          strokeWidth="2"
        />
        <polygon
          points={`268,${topY} 288,${topY - 12} 288,${216 - 12} 268,216`}
          fill="#DBEAFE"
          stroke="#0F172A"
          strokeWidth="2"
        />

        {Array.from({ length: visibleLayers }).map((_, i) => {
          const ly = topY + i * layerGap;
          if (ly >= 214) return null;
          return (
            <line
              key={i}
              x1="170"
              y1={ly}
              x2="266"
              y2={ly}
              stroke="#93C5FD"
              strokeWidth="1"
            />
          );
        })}
      </motion.g>

      {/* Height callout badge */}
      <g transform="translate(20, 20)">
        <rect width="128" height="44" rx="8" fill="#0F172A" />
        <text x="12" y="18" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="#94A3B8">
          LIPATAN #{fold}
        </text>
        <text x="12" y="35" fontFamily="JetBrains Mono, monospace" fontSize="13" fontWeight="700" fill="#F8FAFC">
          2^{fold} lapis
        </text>
      </g>
    </svg>
  );
}
