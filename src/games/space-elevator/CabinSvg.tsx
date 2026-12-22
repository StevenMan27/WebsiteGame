import { motion } from 'framer-motion';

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
      className="h-56 w-40 shrink-0"
      aria-label="Kabin lift kaca"
      animate={moving && !reducedMotion ? { x: [0, -1, 1, 0], y: [0, -1, 1, 0] } : { x: 0, y: 0 }}
      transition={{ duration: 0.28, repeat: Infinity }}
    >
      {/* Tether cable */}
      <line x1="90" y1="0" x2="90" y2="260" stroke={space ? '#94A3B8' : '#0F172A'} strokeWidth="8" />
      <line x1="90" y1="0" x2="90" y2="260" stroke="#E2E8F0" strokeWidth="2" strokeDasharray="10 10" />

      {/* Top clamp */}
      <rect x="74" y="42" width="32" height="14" rx="3" fill="#475569" stroke="#FFFFFF" strokeWidth="2" />

      {/* Glass cabin */}
      <rect x="34" y="56" width="112" height="132" rx="18" fill="#0F172A" stroke="#FACC15" strokeWidth="4" />
      <rect x="46" y="70" width="88" height="82" rx="10" fill={space ? '#020617' : '#BAE6FD'} stroke="#94A3B8" strokeWidth="2" />
      {/* Passenger silhouette inside glass */}
      <circle cx="90" cy="112" r="9" fill={space ? '#38BDF8' : '#0F172A'} />
      <path d="M74 148C74 126 106 126 106 148Z" fill={space ? '#38BDF8' : '#0F172A'} />
      {/* Status LED bar */}
      <rect x="58" y="164" width="64" height="10" rx="5" fill={moving ? '#4ADE80' : '#F59E0B'} />

      {/* Bottom clamp */}
      <rect x="74" y="188" width="32" height="14" rx="3" fill="#475569" stroke="#FFFFFF" strokeWidth="2" />
    </motion.svg>
  );
}
