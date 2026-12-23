import { useRef } from 'react';
import type { PointerEvent } from 'react';
import { motion } from 'framer-motion';
import { resolveTransition, TRANSITION_PANEL, TRANSITION_FAST } from '../../engine/motionPresets';
import { HARDWARE_PARTS } from './data';
import type { BodySize, HardwarePart, PhoneSide, PlacedPart } from './data';

interface Props {
  body: BodySize;
  colorHex: string;
  side: PhoneSide;
  parts: readonly PlacedPart[];
  selectedUid: number | null;
  reducedMotion: boolean;
  onSelect: (uid: number | null) => void;
  onMove: (uid: number, x: number, y: number) => void;
}

function PartVisual({ def }: { def: HardwarePart }) {
  if (def.id === 'cam3' || def.id === 'cam5') {
    const dots = def.id === 'cam5' ? [[20, 20], [50, 20], [76, 18], [20, 50], [50, 50]] : [[22, 20], [50, 20], [22, 46]];
    return (
      <svg viewBox={`0 0 ${def.w} ${def.h}`} className="h-full w-full drop-shadow-md" aria-hidden>
        <defs>
          <linearGradient id={`pcam-${def.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width={def.w - 4} height={def.h - 4} rx="14" fill={`url(#pcam-${def.id})`} stroke="rgba(148,163,184,0.45)" strokeWidth="1.4" />
        {dots.map(([cx, cy], i) => {
          const r = i === 2 && def.id === 'cam5' ? 7 : 10;
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill="#0F172A" stroke="#64748B" strokeWidth="1.6" />
              <circle cx={cx} cy={cy} r={r * 0.62} fill={def.accent} opacity="0.88" />
              <circle cx={(cx ?? 0) - r * 0.28} cy={(cy ?? 0) - r * 0.28} r={r * 0.22} fill="#FFFFFF" opacity="0.65" />
            </g>
          );
        })}
      </svg>
    );
  }
  if (def.id === 'fan') {
    return (
      <svg viewBox="0 0 60 60" className="h-full w-full drop-shadow-sm" aria-hidden>
        <rect x="2" y="2" width="56" height="56" rx="14" fill="#0F172A" stroke={def.accent} strokeWidth="2" strokeOpacity="0.8" />
        <circle cx="30" cy="30" r="20" fill="#1E293B" stroke={def.accent} strokeWidth="1.2" strokeOpacity="0.5" />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <path key={deg} d="M30 30 Q36 18 30 12 Q24 18 30 30 Z" fill={def.accent} opacity="0.72" transform={`rotate(${deg} 30 30)`} />
        ))}
        <circle cx="30" cy="30" r="6" fill="#0F172A" stroke={def.accent} strokeWidth="1.5" />
      </svg>
    );
  }
  if (def.id === 'solar') {
    return (
      <svg viewBox="0 0 106 66" className="h-full w-full drop-shadow-sm" aria-hidden>
        <defs>
          <linearGradient id="psol-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="55%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="102" height="62" rx="8" fill="url(#psol-bg)" stroke="#60A5FA" strokeWidth="1.2" strokeOpacity="0.6" />
        <path d="M36 2V64M70 2V64M2 23H104M2 44H104" stroke="#93C5FD" strokeWidth="1" strokeOpacity="0.5" />
        <path d="M8 2 L44 2 L16 64 L2 64 Z" fill="#FFFFFF" opacity="0.1" />
      </svg>
    );
  }
  if (def.id === 'magsafe') {
    return (
      <svg viewBox="0 0 66 66" className="h-full w-full" aria-hidden>
        <circle cx="33" cy="33" r="24" fill="none" stroke="rgba(255,255,255,0.82)" strokeWidth="6" />
        <line x1="33" y1="57" x2="33" y2="65" stroke="rgba(255,255,255,0.82)" strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  }
  if (def.kind === 'cam') {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-full border border-[#CBD5E1] bg-[#0F172A]">
        <div className="h-1/2 w-1/2 rounded-full border border-white/60" style={{ backgroundColor: def.accent }} />
      </div>
    );
  }
  if (def.id === 'cup') {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-full border-4 border-[#0F172A]" style={{ backgroundColor: def.accent }}>
        <div className="h-2/3 w-2/3 rounded-full border border-[#0F172A] bg-[#FDE68A]" />
      </div>
    );
  }
  return (
    <div
      className="flex h-full w-full items-center justify-center border border-[#0F172A] px-1 text-center font-mono text-[9px] font-bold leading-tight text-white"
      style={{ backgroundColor: def.accent, borderRadius: def.id === 'oled' ? 12 : 4 }}
    >
      {def.id === 'oled' ? 'DISPLAY' : def.label.split(' ')[0]}
    </div>
  );
}

export function PhoneCanvas({
  body,
  colorHex,
  side,
  parts,
  selectedUid,
  reducedMotion,
  onSelect,
  onMove,
}: Props) {
  const dragRef = useRef<{ uid: number; dx: number; dy: number } | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const visibleParts = parts.filter((p) => p.side === side);
  const partMap = new Map(HARDWARE_PARTS.map((h) => [h.id, h]));
  const flipTransition = resolveTransition(
    { ...TRANSITION_PANEL, duration: 0.45 },
    reducedMotion,
  );
  const popTransition = resolveTransition({ ...TRANSITION_FAST, duration: 0.16 }, reducedMotion);

  const onPartDown = (e: PointerEvent<HTMLDivElement>, p: PlacedPart, def: HardwarePart): void => {
    e.stopPropagation();
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    onSelect(p.uid);
    dragRef.current = {
      uid: p.uid,
      dx: e.clientX - rect.left - p.x,
      dy: e.clientY - rect.top - p.y,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture error.
    }
    const maxW = Math.max(0, body.width - def.w);
    const maxH = Math.max(0, body.height - def.h);
    onMove(p.uid, Math.max(0, Math.min(maxW, p.x)), Math.max(0, Math.min(maxH, p.y)));
  };

  const onPartMove = (e: PointerEvent<HTMLDivElement>, def: HardwarePart): void => {
    const drag = dragRef.current;
    const frame = frameRef.current;
    if (!drag || !frame) return;
    const rect = frame.getBoundingClientRect();
    const rawX = e.clientX - rect.left - drag.dx;
    const rawY = e.clientY - rect.top - drag.dy;
    const x = Math.max(0, Math.min(body.width - def.w, Math.round(rawX)));
    const y = Math.max(0, Math.min(body.height - def.h, Math.round(rawY)));
    onMove(drag.uid, x, y);
  };

  const onPartUp = (): void => {
    dragRef.current = null;
  };

  return (
    <div
      className="flex min-h-[450px] items-center justify-center rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[#F1F5F9] to-[#E2E8F0] p-6 shadow-[var(--shadow-md)] dark:from-[#0F172A] dark:to-[#1E293B]"
      style={{ perspective: '1000px' }}
      onPointerDown={() => onSelect(null)}
    >
      <motion.div
        animate={{ rotateY: side === 'back' ? 180 : 0 }}
        transition={flipTransition}
        style={{ width: body.width, height: body.height, transformStyle: 'preserve-3d' }}
        className="relative"
      >
        <div
          ref={frameRef}
          className="relative h-full w-full overflow-hidden rounded-[32px] border-[3px] border-[#334155] shadow-[0_24px_48px_rgba(15,23,42,0.34),inset_0_1px_1px_rgba(255,255,255,0.35)]"
          style={{
            backgroundColor: colorHex,
            transform: side === 'back' ? 'rotateY(180deg)' : 'none',
          }}
        >
          <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 font-mono text-[9px] font-bold uppercase tracking-widest text-white/40">
            {side === 'front' ? 'DEPAN' : 'BELAKANG'}
          </span>
          {visibleParts.map((p) => {
            const def = partMap.get(p.partId);
            if (!def) return null;
            const selected = p.uid === selectedUid;
            return (
              <motion.div
                key={p.uid}
                initial={reducedMotion ? false : { scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={popTransition}
                onPointerDown={(e) => onPartDown(e, p, def)}
                onPointerMove={(e) => onPartMove(e, def)}
                onPointerUp={onPartUp}
                onPointerCancel={onPartUp}
                style={{ left: p.x, top: p.y, width: def.w, height: def.h }}
                className={`absolute cursor-grab touch-none select-none active:cursor-grabbing ${
                  selected ? 'z-20 ring-2 ring-[#FBBF24] ring-offset-1 ring-offset-[#0F172A]' : 'z-10'
                }`}
                title={def.label}
              >
                <PartVisual def={def} />
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
