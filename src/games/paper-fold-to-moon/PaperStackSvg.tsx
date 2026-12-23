import { motion } from 'framer-motion';
import { MAX_COSMIC_FOLD, MOON_FOLD, type FoldMilestone } from './data';
import { resolveTransition, SPRING_SNAPPY } from '../../engine/motionPresets';

interface PaperStackSvgProps {
  fold: number;
  milestone: FoldMilestone;
  reducedMotion: boolean;
}

const THEME_SKY: Record<FoldMilestone['theme'], { top: string; mid: string; bottom: string; dark: boolean }> = {
  paper: { top: '#E2E8F0', mid: '#F1F5F9', bottom: '#CBD5E1', dark: false },
  room: { top: '#BFDBFE', mid: '#DBEAFE', bottom: '#EFF6FF', dark: false },
  city: { top: '#3B82F6', mid: '#93C5FD', bottom: '#DBEAFE', dark: false },
  sky: { top: '#0F172A', mid: '#1D4ED8', bottom: '#93C5FD', dark: true },
  space: { top: '#020617', mid: '#0F172A', bottom: '#1E293B', dark: true },
  cosmic: { top: '#020617', mid: '#1E1B4B', bottom: '#0F172A', dark: true },
};

export function PaperStackSvg({ fold, milestone, reducedMotion }: PaperStackSvgProps) {
  const sky = THEME_SKY[milestone.theme];
  const progress = Math.min(1, fold / MOON_FOLD);
  const stackHeight = Math.max(8, Math.round(16 + progress * 158));
  const topY = 216 - stackHeight;
  const visibleLayers = Math.min(18, Math.max(2, fold + 1));
  const layerGap = stackHeight / visibleLayers;
  const cosmicActive = fold > MOON_FOLD;
  const cosmicProgress = cosmicActive
    ? Math.min(1, (fold - MOON_FOLD) / (MAX_COSMIC_FOLD - MOON_FOLD))
    : 0;

  return (
    <svg
      viewBox="0 0 460 250"
      className="w-full h-auto rounded-2xl border border-[var(--border-strong)] shadow-[var(--shadow-md)] block"
      role="img"
      aria-label={`Tumpukan kertas lipatan ke-${fold}, setinggi ${milestone.name}`}
    >
      <defs>
        <linearGradient id="pf-sky-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sky.top} />
          <stop offset="55%" stopColor={sky.mid} />
          <stop offset="100%" stopColor={sky.bottom} />
        </linearGradient>
        <radialGradient id="pf-moon-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#FDE047" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FDE047" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pf-moon-body" cx="35%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </radialGradient>
        <linearGradient id="pf-paper-front" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="70%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id="pf-paper-side" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DBEAFE" />
          <stop offset="100%" stopColor="#93C5FD" />
        </linearGradient>
      </defs>

      <rect width="460" height="250" fill="url(#pf-sky-grad)" />

      {sky.dark && (
        <g>
          {[
            [48, 34, 1.5, 0.9], [116, 70, 1.1, 0.7], [174, 28, 1.8, 0.95], [244, 52, 1.0, 0.65],
            [308, 40, 1.3, 0.8], [392, 86, 1.6, 0.9], [428, 28, 1.2, 0.85], [76, 130, 1.1, 0.6],
            [140, 108, 0.9, 0.55], [344, 148, 1.3, 0.75], [408, 170, 1.0, 0.6],
          ].map(([x, y, r, o], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#F8FAFC" opacity={o} />
          ))}
        </g>
      )}

      {/* Luminous Moon with soft halo */}
      <g
        transform={`translate(${356 - cosmicProgress * 44}, ${56 + (1 - progress) * 26})`}
        opacity={milestone.theme === 'paper' ? 0.35 : 1}
      >
        <circle cx="0" cy="0" r={cosmicActive ? 42 : 56} fill="url(#pf-moon-halo)" />
        <circle cx="0" cy="0" r={cosmicActive ? 17 : 25} fill="url(#pf-moon-body)" />
        <circle cx="-7" cy="-5" r="4.5" fill="#94A3B8" opacity="0.32" />
        <circle cx="7" cy="7" r="6" fill="#64748B" opacity="0.24" />
        <text
          x="0"
          y={cosmicActive ? 32 : 42}
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
          fontSize="10"
          fontWeight="600"
          fill={sky.dark ? '#E2E8F0' : '#334155'}
        >
          Bulan 384 rb km
        </text>
      </g>

      {cosmicActive && (
        <g opacity={0.3 + cosmicProgress * 0.45} transform="translate(230, 120)">
          <ellipse rx={92 + cosmicProgress * 110} ry={24 + cosmicProgress * 32} fill="none" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="6 6" />
          <ellipse rx={58 + cosmicProgress * 64} ry={16 + cosmicProgress * 18} fill="none" stroke="#FBBF24" strokeWidth="1.2" opacity="0.7" />
        </g>
      )}

      {/* Soft ground plane & contact shadow */}
      <rect x="0" y="216" width="460" height="34" fill={sky.dark ? '#0B1120' : '#CBD5E1'} />
      <ellipse cx="228" cy="218" rx="74" ry="7" fill="#0F172A" opacity={sky.dark ? 0.55 : 0.16} />

      {/* Shaded 3D folded paper stack */}
      <motion.g
        initial={false}
        animate={{ y: 0 }}
        transition={resolveTransition(SPRING_SNAPPY, reducedMotion)}
      >
        <polygon points={`168,${topY} 268,${topY} 288,${topY - 12} 188,${topY - 12}`} fill="#FFFFFF" />
        <rect x="168" y={topY} width="100" height={stackHeight} fill="url(#pf-paper-front)" />
        <polygon points={`268,${topY} 288,${topY - 12} 288,${216 - 12} 268,216`} fill="url(#pf-paper-side)" />

        {Array.from({ length: visibleLayers }).map((_, i) => {
          const ly = topY + i * layerGap;
          if (ly >= 214) return null;
          return (
            <line key={i} x1="169" y1={ly} x2="267" y2={ly} stroke="#94A3B8" strokeWidth="0.75" opacity="0.55" />
          );
        })}
      </motion.g>

      {/* Clean frosted callout pill */}
      <g transform="translate(18, 18)">
        <rect width="128" height="44" rx="12" fill="#0F172A" opacity="0.76" />
        <text x="12" y="18" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fill="#93C5FD">
          LIPATAN #{fold}
        </text>
        <text x="12" y="34" fontFamily="JetBrains Mono, monospace" fontSize="13" fontWeight="700" fill="#F8FAFC">
          2^{fold} lapis
        </text>
      </g>
    </svg>
  );
}
