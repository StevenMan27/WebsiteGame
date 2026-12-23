import { motion } from 'framer-motion';
import { EASE_OUT_EXPO, resolveTransition } from '../../engine/motionPresets';

const CABIN_TRANSITION = { duration: 0.45, repeat: Infinity, ease: EASE_OUT_EXPO };

interface Props {
  moving: boolean;
  km: number;
  reducedMotion: boolean;
}

export function CabinSvg({ moving, km, reducedMotion }: Props) {
  const space = km >= 100;
  return (
    <motion.svg
      viewBox="0 0 180 260"
      role="img"
      className="h-60 w-44 shrink-0 drop-shadow-[0_18px_32px_rgba(0,0,0,0.5)]"
      aria-label={moving ? 'Kabin lift kaca sedang bergerak' : 'Kabin lift kaca berhenti'}
      animate={moving && !reducedMotion ? { y: [0, -2.5, 1.5, 0] } : { y: 0 }}
      transition={resolveTransition(CABIN_TRANSITION, reducedMotion)}
    >
      <defs>
        <linearGradient id="cb-hull" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="45%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id="cb-glass" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={space ? '#1E293B' : '#E0F2FE'} />
          <stop offset="55%" stopColor={space ? '#020617' : '#38BDF8'} />
          <stop offset="100%" stopColor={space ? '#0F172A' : '#0369A1'} />
        </linearGradient>
        <linearGradient id="cb-tether" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="50%" stopColor={space ? '#E2E8F0' : '#94A3B8'} />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <radialGradient id="cb-thruster" cx="50%" cy="0%" r="100%">
          <stop offset="0%" stopColor={moving ? '#7DD3FC' : '#F59E0B'} stopOpacity="0.95" />
          <stop offset="100%" stopColor={moving ? '#2563EB' : '#F59E0B'} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Dual carbon nanotube tether cable */}
      <rect x="85" y="0" width="10" height="260" fill="url(#cb-tether)" opacity="0.85" />
      <line x1="90" y1="0" x2="90" y2="260" stroke="#F8FAFC" strokeWidth="1" opacity="0.45" strokeDasharray="12 10" />

      {/* Subtle climb exhaust glow when moving */}
      {moving && (
        <ellipse cx="90" cy="218" rx="34" ry="26" fill="url(#cb-thruster)" opacity="0.7" />
      )}

      {/* Upper & lower aerodynamic guide collars */}
      <path d="M68 48 C72 34 108 34 112 48 L120 62 L60 62 Z" fill="url(#cb-hull)" />
      <path d="M60 198 L120 198 L112 212 C108 224 72 224 68 212 Z" fill="url(#cb-hull)" />

      {/* Main pressurized capsule shell */}
      <rect x="34" y="58" width="112" height="142" rx="34" fill="url(#cb-hull)" />
      <rect x="38" y="62" width="104" height="134" rx="30" fill="#0F172A" opacity="0.88" />

      {/* Curved panoramic glass canopy */}
      <rect x="46" y="72" width="88" height="86" rx="22" fill="url(#cb-glass)" />
      {/* Specular glass reflection sweep */}
      <path d="M56 88 C66 76 86 76 94 82 L68 134 C58 124 54 108 56 88 Z" fill="#FFFFFF" opacity="0.26" />

      {/* Subtle occupant silhouette */}
      <circle cx="90" cy="116" r="8.5" fill={space ? '#38BDF8' : '#0F172A'} opacity="0.85" />
      <path d="M74 152 C74 130 106 130 106 152 Z" fill={space ? '#38BDF8' : '#0F172A'} opacity="0.85" />

      {/* Clean status strip */}
      <rect x="64" y="172" width="52" height="6" rx="3" fill={moving ? '#4ADE80' : '#FACC15'} />
      <circle cx="90" cy="175" r="14" fill={moving ? '#4ADE80' : '#FACC15'} opacity="0.18" />
    </motion.svg>
  );
}
