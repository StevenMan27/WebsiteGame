import { motion } from 'framer-motion';
import type { CreatureShape } from './data';

interface Props {
  shape: CreatureShape;
  color: string;
  reducedMotion: boolean;
}

export function CreatureSvg({ shape, color, reducedMotion }: Props) {
  return (
    <motion.svg
      viewBox="0 0 96 56"
      className="h-14 w-24 shrink-0"
      aria-hidden
      animate={reducedMotion ? undefined : { y: [0, -4, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      {shape === 'fish' && (
        <g>
          <polygon points="72,28 92,14 92,42" fill={color} opacity="0.85" />
          <ellipse cx="44" cy="28" rx="30" ry="16" fill={color} stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="28" cy="24" r="3" fill="#0F172A" />
        </g>
      )}
      {shape === 'whale' && (
        <g>
          <path d="M8 28C16 10 56 8 76 26L92 16L88 28L92 40L76 30C56 44 18 44 8 28Z" fill={color} stroke="#93C5FD" strokeWidth="1.5" />
          <circle cx="24" cy="26" r="2.5" fill="#FFFFFF" />
        </g>
      )}
      {shape === 'shark' && (
        <g>
          <polygon points="36,12 52,24 32,24" fill={color} />
          <path d="M8 28C20 14 60 16 78 28L94 16L88 28L94 40L78 28C60 40 20 42 8 28Z" fill={color} stroke="#FFFFFF" strokeWidth="1.2" />
          <circle cx="26" cy="25" r="2.5" fill="#0F172A" />
        </g>
      )}
      {shape === 'jelly' && (
        <g>
          <path d="M26 26C26 8 70 8 70 26Z" fill={color} opacity="0.85" stroke="#FFFFFF" strokeWidth="1.2" />
          <path d="M34 26Q30 40 36 50M44 26Q48 40 42 52M54 26Q50 42 56 50M62 26Q66 38 60 48" stroke={color} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </g>
      )}
      {shape === 'squid' && (
        <g>
          <polygon points="8,28 38,14 38,42" fill={color} stroke="#FFFFFF" strokeWidth="1.2" />
          <rect x="34" y="18" width="22" height="20" rx="6" fill={color} />
          <path d="M56 22H88M56 28H92M56 34H86" stroke={color} strokeWidth="3" strokeLinecap="round" />
          <circle cx="48" cy="24" r="3" fill="#FFFFFF" />
        </g>
      )}
      {shape === 'angler' && (
        <g>
          <path d="M22 18Q10 4 4 16" fill="none" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="4" cy="18" r="5" fill="#FACC15" />
          <ellipse cx="46" cy="30" rx="26" ry="18" fill={color} stroke="#FFFFFF" strokeWidth="1.4" />
          <polygon points="70,30 88,18 88,42" fill={color} />
          <circle cx="32" cy="26" r="3" fill="#FEF08A" />
        </g>
      )}
      {shape === 'ray' && (
        <g>
          <polygon points="10,28 48,8 78,28 48,48" fill={color} stroke="#93C5FD" strokeWidth="1.5" />
          <line x1="78" y1="28" x2="94" y2="28" stroke={color} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {shape === 'crab' && (
        <g>
          <ellipse cx="48" cy="30" rx="20" ry="12" fill={color} stroke="#FFFFFF" strokeWidth="1.4" />
          <path d="M28 30L14 22M28 34L14 38M68 30L82 22M68 34L82 38" stroke={color} strokeWidth="3" strokeLinecap="round" />
          <circle cx="42" cy="26" r="2" fill="#0F172A" />
          <circle cx="54" cy="26" r="2" fill="#0F172A" />
        </g>
      )}
      {shape === 'sub' && (
        <g>
          <rect x="20" y="18" width="54" height="22" rx="11" fill={color} stroke="#0F172A" strokeWidth="2" />
          <rect x="38" y="10" width="16" height="10" fill={color} stroke="#0F172A" strokeWidth="2" />
          <circle cx="34" cy="29" r="5" fill="#BAE6FD" stroke="#0F172A" strokeWidth="1.5" />
          <circle cx="52" cy="29" r="5" fill="#BAE6FD" stroke="#0F172A" strokeWidth="1.5" />
        </g>
      )}
    </motion.svg>
  );
}
