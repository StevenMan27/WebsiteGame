import { motion } from 'framer-motion';
import type { Transition } from 'framer-motion';
import { EASE_OUT_EXPO, resolveTransition } from '../../engine/motionPresets';
import type { CreatureShape } from './data';

const FLOAT_PRESET: Transition = {
  duration: 4.2,
  repeat: Infinity,
  ease: EASE_OUT_EXPO,
};

interface Props {
  shape: CreatureShape;
  color: string;
  reducedMotion: boolean;
}

export function CreatureSvg({ shape, color, reducedMotion }: Props) {
  const gid = `cr-${shape}-${color.replace('#', '')}`;

  return (
    <motion.svg
      viewBox="0 0 112 68"
      className="h-16 w-28 shrink-0 drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
      aria-hidden
      animate={reducedMotion ? undefined : { y: [0, -5, 0], rotate: [0, 1.4, -1.2, 0] }}
      transition={resolveTransition(FLOAT_PRESET, reducedMotion)}
    >
      <defs>
        <radialGradient id={`${gid}-b`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="35%" stopColor={color} stopOpacity="0.96" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.88" />
        </radialGradient>
        <linearGradient id={`${gid}-f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.9" />
          <stop offset="100%" stopColor={color} stopOpacity="0.25" />
        </linearGradient>
        <radialGradient id={`${gid}-g`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor={color} stopOpacity="0.65" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>

      {shape === 'fish' && (
        <g>
          <path d="M74 34 C86 24 98 16 104 16 C98 28 98 40 104 52 C98 52 86 44 74 34 Z" fill={`url(#${gid}-f)`} />
          <path d="M40 20 C48 10 60 12 64 20 Z" fill={`url(#${gid}-f)`} />
          <path d="M12 34 C22 14 60 12 80 34 C60 56 22 54 12 34 Z" fill={`url(#${gid}-b)`} />
          <path d="M22 30 C36 22 52 22 64 28" fill="none" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.3" strokeLinecap="round" />
          <circle cx="29" cy="30" r="3.6" fill="#0F172A" />
          <circle cx="28" cy="28.8" r="1.3" fill="#FFFFFF" />
        </g>
      )}
      {shape === 'whale' && (
        <g>
          <path d="M84 34 C94 24 102 18 108 18 C102 28 100 32 108 44 C100 44 92 40 84 34 Z" fill={`url(#${gid}-f)`} />
          <path d="M10 38 C16 14 62 12 88 34 C72 52 24 54 10 38 Z" fill={`url(#${gid}-b)`} />
          <path d="M16 40 C30 48 54 48 70 40" fill="none" stroke="#BAE6FD" strokeWidth="1.6" opacity="0.35" strokeLinecap="round" />
          <path d="M44 42 C48 52 58 54 62 46" fill={`url(#${gid}-f)`} />
          <circle cx="26" cy="32" r="2.6" fill="#0F172A" />
          <circle cx="25.2" cy="31.2" r="1" fill="#FFFFFF" />
        </g>
      )}
      {shape === 'shark' && (
        <g>
          <path d="M42 22 C44 10 54 8 60 22 Z" fill={`url(#${gid}-f)`} />
          <path d="M84 34 C96 18 104 12 106 16 C99 28 98 38 104 54 C96 52 90 44 84 34 Z" fill={`url(#${gid}-f)`} />
          <path d="M8 36 C24 18 64 16 86 34 C64 52 24 50 8 36 Z" fill={`url(#${gid}-b)`} />
          <path d="M36 30 V40 M41 30 V40 M46 31 V39" stroke="#0F172A" strokeWidth="1.2" opacity="0.45" strokeLinecap="round" />
          <circle cx="26" cy="31" r="2.8" fill="#0F172A" />
          <circle cx="25.2" cy="30" r="1" fill="#FFFFFF" />
        </g>
      )}
      {shape === 'jelly' && (
        <g>
          <ellipse cx="56" cy="24" rx="34" ry="20" fill={`url(#${gid}-g)`} opacity="0.65" />
          <path d="M30 30 C30 8 82 8 82 30 C70 26 42 26 30 30 Z" fill={`url(#${gid}-b)`} />
          <path d="M38 20 C44 12 64 12 72 20" fill="none" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.35" strokeLinecap="round" />
          <path d="M36 30 C32 42 38 52 34 62 M48 30 C52 44 44 54 49 64 M62 30 C58 42 66 52 61 62 M74 30 C78 40 72 50 76 60" stroke={color} strokeWidth="2.2" fill="none" opacity="0.72" strokeLinecap="round" />
        </g>
      )}
      {shape === 'squid' && (
        <g>
          <path d="M10 34 C24 16 42 18 52 26 L52 42 C42 50 24 52 10 34 Z" fill={`url(#${gid}-b)`} />
          <path d="M52 24 C66 20 84 22 98 18 M52 31 C68 29 86 33 102 31 M52 38 C68 42 84 46 98 48" stroke={color} strokeWidth="2.6" fill="none" strokeLinecap="round" opacity="0.82" />
          <circle cx="48" cy="29" r="3.4" fill="#0F172A" />
          <circle cx="47" cy="27.8" r="1.3" fill="#FFFFFF" />
        </g>
      )}
      {shape === 'angler' && (
        <g>
          <circle cx="14" cy="22" r="13" fill={`url(#${gid}-g)`} opacity="0.85" />
          <path d="M36 20 C24 4 14 8 14 20" fill="none" stroke="#CBD5E1" strokeWidth="1.8" strokeLinecap="round" opacity="0.75" />
          <circle cx="14" cy="22" r="3.6" fill="#FEF08A" />
          <path d="M76 36 C88 26 98 20 102 22 C96 32 96 42 102 52 C96 54 86 48 76 36 Z" fill={`url(#${gid}-f)`} />
          <path d="M22 38 C28 16 66 16 80 36 C68 58 28 56 22 38 Z" fill={`url(#${gid}-b)`} />
          <path d="M26 42 L32 37 L36 44 L42 38 L46 44" fill="none" stroke="#F8FAFC" strokeWidth="1.6" strokeLinejoin="round" opacity="0.85" />
          <circle cx="38" cy="29" r="2.8" fill="#FEF08A" />
        </g>
      )}
      {shape === 'ray' && (
        <g>
          <path d="M84 34 C94 34 102 36 108 32" stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.75" />
          <path d="M12 34 C32 16 56 10 86 34 C56 58 32 52 12 34 Z" fill={`url(#${gid}-b)`} />
          <path d="M26 32 C42 22 58 22 70 30" fill="none" stroke="#BAE6FD" strokeWidth="1.5" opacity="0.32" strokeLinecap="round" />
        </g>
      )}
      {shape === 'crab' && (
        <g>
          <path d="M36 32 C24 22 14 22 12 28 M36 38 C22 38 14 44 12 50 M76 32 C88 22 98 22 100 28 M76 38 C90 38 98 44 100 50" stroke={color} strokeWidth="2.8" fill="none" strokeLinecap="round" opacity="0.8" />
          <ellipse cx="56" cy="36" rx="24" ry="15" fill={`url(#${gid}-b)`} />
          <circle cx="48" cy="30" r="2.6" fill="#0F172A" />
          <circle cx="64" cy="30" r="2.6" fill="#0F172A" />
          <circle cx="47.2" cy="29.2" r="0.9" fill="#FFFFFF" />
          <circle cx="63.2" cy="29.2" r="0.9" fill="#FFFFFF" />
        </g>
      )}
      {shape === 'sub' && (
        <g>
          <ellipse cx="56" cy="36" rx="34" ry="16" fill={`url(#${gid}-b)`} />
          <path d="M44 22 C44 14 68 14 68 22 Z" fill={`url(#${gid}-b)`} />
          <circle cx="40" cy="36" r="5.5" fill="#7DD3FC" opacity="0.9" />
          <circle cx="56" cy="36" r="5.5" fill="#7DD3FC" opacity="0.9" />
          <circle cx="38.5" cy="34.5" r="1.8" fill="#FFFFFF" opacity="0.8" />
          <circle cx="54.5" cy="34.5" r="1.8" fill="#FFFFFF" opacity="0.8" />
          <ellipse cx="14" cy="36" rx="10" ry="6" fill="#FEF08A" opacity="0.28" />
        </g>
      )}
    </motion.svg>
  );
}
