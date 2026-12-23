import { motion } from 'framer-motion';
import {
  DIRECTIONS,
  SYMBOLS,
  getDirectionPoint,
  getHeatColor,
  type RadarPhase,
  type RoundStimulus,
  type SymbolKind,
} from './logic';

const SIZE = 360;
const CENTER = SIZE / 2;
const STIMULUS_RADIUS = SIZE * 0.42;

export function SymbolGlyph({ kind, x, y, r, color }: { kind: SymbolKind; x: number; y: number; r: number; color: string }) {
  if (kind === 'circle') return <circle cx={x} cy={y} r={r} fill={color} stroke="rgba(255,255,255,0.6)" strokeWidth={1.5} />;
  if (kind === 'square') return <rect x={x - r} y={y - r} width={r * 2} height={r * 2} rx={4} fill={color} stroke="rgba(255,255,255,0.6)" strokeWidth={1.5} />;
  if (kind === 'triangle') {
    const pts = `${x},${y - r * 1.1} ${x + r * 1.05},${y + r * 0.85} ${x - r * 1.05},${y + r * 0.85}`;
    return <polygon points={pts} fill={color} stroke="rgba(255,255,255,0.6)" strokeWidth={1.5} strokeLinejoin="round" />;
  }
  const starPts = Array.from({ length: 10 }, (_, idx) => {
    const rad = idx % 2 === 0 ? r * 1.15 : r * 0.5;
    const angle = (-90 + idx * 36) * (Math.PI / 180);
    return `${x + Math.cos(angle) * rad},${y + Math.sin(angle) * rad}`;
  }).join(' ');
  return <polygon points={starPts} fill={color} stroke="rgba(255,255,255,0.6)" strokeWidth={1.4} strokeLinejoin="round" />;
}

interface RadarScreenProps {
  readonly phase: RadarPhase;
  readonly stimulus: RoundStimulus | null;
  readonly reducedMotion: boolean;
}

export function RadarScreen({ phase, stimulus, reducedMotion }: RadarScreenProps) {
  const activeDef = stimulus ? SYMBOLS.find((s) => s.kind === stimulus.symbol) ?? null : null;
  const activePos = stimulus ? getDirectionPoint(stimulus.dirId, STIMULUS_RADIUS, CENTER, CENTER) : null;

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="w-full max-w-[360px] rounded-full border border-sky-400/25 bg-[#070E1C] shadow-[var(--shadow-md)]"
      role="img"
      aria-label="Layar radar penglihatan periferal"
    >
      <defs>
        <radialGradient id="pvr-bg" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.16" />
          <stop offset="62%" stopColor="#0F172A" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#020617" stopOpacity="1" />
        </radialGradient>
        <linearGradient id="pvr-sweep" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
        </linearGradient>
        <filter id="pvr-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <circle cx={CENTER} cy={CENTER} r={176} fill="url(#pvr-bg)" />
      <circle cx={CENTER} cy={CENTER} r={158} fill="none" stroke="#38BDF8" strokeOpacity={0.22} strokeWidth={1.5} />
      <circle cx={CENTER} cy={CENTER} r={112} fill="none" stroke="#38BDF8" strokeOpacity={0.14} strokeWidth={1.2} strokeDasharray="4 5" />
      <circle cx={CENTER} cy={CENTER} r={66} fill="none" stroke="#38BDF8" strokeOpacity={0.18} strokeWidth={1.2} />
      {DIRECTIONS.map((d) => {
        const pt = getDirectionPoint(d.id, 158, CENTER, CENTER);
        return <line key={d.id} x1={CENTER} y1={CENTER} x2={pt.x} y2={pt.y} stroke="#38BDF8" strokeOpacity={0.12} strokeWidth={1} />;
      })}
      {!reducedMotion && (
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 4.5, ease: 'linear' }}
          style={{ transformOrigin: `${CENTER}px ${CENTER}px` }}
        >
          <path d={`M ${CENTER} ${CENTER} L ${CENTER} ${CENTER - 158} A 158 158 0 0 1 ${CENTER + 112} ${CENTER - 112} Z`} fill="url(#pvr-sweep)" />
        </motion.g>
      )}
      <path d={`M ${CENTER - 12} ${CENTER} H ${CENTER + 12} M ${CENTER} ${CENTER - 12} V ${CENTER + 12}`} stroke="#E0F2FE" strokeWidth={3} strokeLinecap="round" filter="url(#pvr-glow)" />
      {(phase === 'flash' || phase === 'feedback') && activePos && activeDef && (
        <g filter="url(#pvr-glow)">
          <SymbolGlyph kind={activeDef.kind} x={activePos.x} y={activePos.y} r={15} color={activeDef.color} />
        </g>
      )}
    </svg>
  );
}

export interface HeatEntry {
  readonly dirId: number;
  readonly code: string;
  readonly count: number;
  readonly ratio: number | null;
}

export function HeatmapRadar({ perDir }: { readonly perDir: readonly HeatEntry[] }) {
  return (
    <svg
      viewBox="0 0 240 240"
      className="w-full max-w-[230px] rounded-full border border-sky-400/20 bg-[#070E1C] shadow-[var(--shadow-md)]"
      role="img"
      aria-label="Heatmap akurasi 8 arah"
    >
      <circle cx={120} cy={120} r={96} fill="none" stroke="#38BDF8" strokeOpacity={0.18} strokeWidth={1.5} />
      <circle cx={120} cy={120} r={54} fill="none" stroke="#38BDF8" strokeOpacity={0.14} strokeWidth={1.2} strokeDasharray="4 4" />
      {perDir.map((entry) => {
        const pt = getDirectionPoint(entry.dirId, 76, 120, 120);
        return (
          <g key={entry.dirId}>
            <circle cx={pt.x} cy={pt.y} r={24} fill={getHeatColor(entry.ratio)} opacity={0.22} />
            <circle cx={pt.x} cy={pt.y} r={19} fill={getHeatColor(entry.ratio)} stroke="rgba(255,255,255,0.45)" strokeWidth={1.2} />
            <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontFamily="monospace" fontSize={11} fontWeight={700} fill="#0F172A">
              {entry.code}
            </text>
          </g>
        );
      })}
      <path d="M114 120H126M120 114V126" stroke="#E0F2FE" strokeWidth={2.2} strokeLinecap="round" />
    </svg>
  );
}
