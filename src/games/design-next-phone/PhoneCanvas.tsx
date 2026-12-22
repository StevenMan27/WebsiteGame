import { useRef } from 'react';
import type { PointerEvent } from 'react';
import { motion } from 'framer-motion';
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
      <svg viewBox={`0 0 ${def.w} ${def.h}`} className="h-full w-full" aria-hidden>
        <rect x="2" y="2" width={def.w - 4} height={def.h - 4} rx="10" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
        {dots.map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={i === 2 && def.id === 'cam5' ? 7 : 10} fill={def.accent} stroke="#CBD5E1" strokeWidth="2" />
        ))}
      </svg>
    );
  }
  if (def.id === 'fan') {
    return (
      <svg viewBox="0 0 60 60" className="h-full w-full" aria-hidden>
        <rect x="2" y="2" width="56" height="56" rx="10" fill="#0F172A" stroke={def.accent} strokeWidth="3" />
        <circle cx="30" cy="30" r="19" fill="none" stroke={def.accent} strokeWidth="2.5" strokeDasharray="8 5" />
        <circle cx="30" cy="30" r="6" fill={def.accent} />
      </svg>
    );
  }
  if (def.id === 'solar') {
    return (
      <svg viewBox="0 0 106 66" className="h-full w-full" aria-hidden>
        <rect x="2" y="2" width="102" height="62" rx="4" fill="#1E3A8A" stroke="#0F172A" strokeWidth="2" />
        <path d="M36 2V64M70 2V64M2 23H104M2 44H104" stroke="#93C5FD" strokeWidth="1.5" />
      </svg>
    );
  }
  if (def.id === 'magsafe') {
    return (
      <svg viewBox="0 0 66 66" className="h-full w-full" aria-hidden>
        <circle cx="33" cy="33" r="24" fill="none" stroke="#E2E8F0" strokeWidth="7" />
        <line x1="33" y1="57" x2="33" y2="65" stroke="#E2E8F0" strokeWidth="7" strokeLinecap="round" />
      </svg>
    );
  }
  if (def.kind === 'cam') {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-full border-2 border-[#CBD5E1] bg-[#0F172A]">
        <div className="h-1/2 w-1/2 rounded-full border border-white/60" style={{ backgroundColor: def.accent }} />
      </div>
    );
  }
  if (def.id === 'cup') {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-full border-4 border-[#0F172A]" style={{ backgroundColor: def.accent }}>
        <div className="h-2/3 w-2/3 rounded-full border-2 border-[#0F172A] bg-[#FDE68A]" />
      </div>
    );
  }
  return (
    <div
      className="flex h-full w-full items-center justify-center border-2 border-[#0F172A] px-1 text-center font-mono text-[9px] font-bold leading-tight text-white"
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
      className="flex min-h-[450px] items-center justify-center border-2 border-[var(--border)] bg-[#F1F5F9] p-6 shadow-[4px_4px_0px_var(--shadow)]"
      style={{ perspective: '1000px' }}
      onPointerDown={() => onSelect(null)}
    >
      <motion.div
        animate={{ rotateY: side === 'back' ? 180 : 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{ width: body.width, height: body.height, transformStyle: 'preserve-3d' }}
        className="relative"
      >
        <div
          ref={frameRef}
          className="relative h-full w-full overflow-hidden rounded-[26px] border-4 border-[#0F172A] shadow-[8px_8px_0px_rgba(15,23,42,0.28)]"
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
                transition={{ duration: 0.16 }}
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
