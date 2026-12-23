import { useRef } from 'react';
import type { MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { EASE_OUT_EXPO, resolveTransition } from '../../engine/motionPresets';
import type { ImpactResult } from './physics';

const RING_TRANSITION = { duration: 0.45, ease: EASE_OUT_EXPO };
const METEOR_TRANSITION = { duration: 0.45, ease: EASE_OUT_EXPO };

export interface CityPin {
  id: string;
  name: string;
  x: number;
  y: number;
}

export const CITIES: readonly CityPin[] = [
  { id: 'jkt', name: 'Jakarta', x: 636, y: 248 },
  { id: 'tky', name: 'Tokyo', x: 702, y: 140 },
  { id: 'nyc', name: 'New York', x: 230, y: 132 },
  { id: 'lon', name: 'London', x: 392, y: 102 },
  { id: 'par', name: 'Paris', x: 404, y: 112 },
  { id: 'cai', name: 'Kairo', x: 468, y: 162 },
  { id: 'syd', name: 'Sydney', x: 718, y: 312 },
  { id: 'sin', name: 'Singapura', x: 622, y: 224 },
  { id: 'rio', name: 'Rio', x: 296, y: 292 },
  { id: 'mum', name: 'Mumbai', x: 556, y: 184 },
  { id: 'la', name: 'Los Angeles', x: 126, y: 146 },
  { id: 'seo', name: 'Seoul', x: 678, y: 138 },
];

interface Props {
  target: { x: number; y: number };
  launched: boolean;
  result: ImpactResult | null;
  reducedMotion: boolean;
  onPickPoint: (x: number, y: number, cityName?: string) => void;
}

function kmToPx(km: number): number {
  if (km <= 0) return 0;
  return Math.min(185, Math.max(7, Math.log10(km + 1) * 46));
}

export function WorldMapSvg({ target, launched, result, reducedMotion, onPickPoint }: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const onMapClick = (e: MouseEvent<SVGSVGElement>): void => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / Math.max(1, rect.width)) * 800);
    const y = Math.round(((e.clientY - rect.top) / Math.max(1, rect.height)) * 400);
    onPickPoint(Math.max(10, Math.min(790, x)), Math.max(10, Math.min(390, y)));
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[#062B47] shadow-[var(--shadow-md)]">
      <svg
        ref={svgRef}
        viewBox="0 0 800 400"
        onClick={onMapClick}
        className="block w-full touch-manipulation cursor-crosshair select-none"
        role="img"
        aria-label="Peta dunia sasaran asteroid"
      >
        <defs>
          <clipPath id="mapClip">
            <rect width="800" height="400" />
          </clipPath>
          <radialGradient id="wm-ocean" cx="0.48" cy="0.44" r="0.68">
            <stop offset="0%" stopColor="#0E5C8A" />
            <stop offset="58%" stopColor="#083B5E" />
            <stop offset="100%" stopColor="#041F35" />
          </radialGradient>
          <linearGradient id="wm-land" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="42%" stopColor="#16A34A" />
            <stop offset="100%" stopColor="#166534" />
          </linearGradient>
          <linearGradient id="wm-ice" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <filter id="wm-shelf" x="-8%" y="-8%" width="116%" height="116%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <filter id="wm-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g clipPath="url(#mapClip)">
          <rect width="800" height="400" fill="url(#wm-ocean)" />
          <path d="M0 100H800M0 200H800M0 300H800M200 0V400M400 0V400M600 0V400" stroke="rgba(186,230,253,0.12)" strokeWidth="0.9" strokeDasharray="3 5" />
          {/* Coastal continental shelf glow */}
          <g fill="#38BDF8" opacity="0.22" filter="url(#wm-shelf)">
            <path d="M58 76 C92 48 202 44 252 68 C274 80 264 118 242 146 C224 168 198 184 184 206 C172 214 156 198 134 176 C108 156 76 146 66 118 C58 100 44 88 58 76 Z" />
            <path d="M214 212 C252 204 294 226 322 260 C332 288 302 326 276 364 C258 378 240 356 238 326 C230 288 206 266 206 238 C206 226 204 216 214 212 Z" />
            <path d="M368 78 C394 54 452 52 488 78 C550 48 660 44 734 86 C754 114 736 164 696 192 C652 216 616 226 576 216 C546 210 518 190 488 164 C470 150 444 138 408 134 C374 132 356 104 368 78 Z" />
            <path d="M388 140 C426 128 468 140 494 172 C516 204 504 248 486 290 C474 322 446 336 428 318 C416 286 410 248 394 222 C372 198 366 154 388 140 Z" />
            <path d="M640 278 C674 260 720 264 742 296 C752 322 726 346 692 346 C662 346 632 330 634 304 C634 292 630 284 640 278 Z" />
          </g>
          {/* Organic curved continents */}
          <g fill="url(#wm-land)" stroke="#052E16" strokeOpacity="0.45" strokeWidth="1.1">
            <path d="M58 76 C92 48 202 44 252 68 C274 80 264 118 242 146 C224 168 198 184 184 206 C172 214 156 198 134 176 C108 156 76 146 66 118 C58 100 44 88 58 76 Z" />
            <path d="M214 212 C252 204 294 226 322 260 C332 288 302 326 276 364 C258 378 240 356 238 326 C230 288 206 266 206 238 C206 226 204 216 214 212 Z" />
            <path d="M368 78 C394 54 452 52 488 78 C550 48 660 44 734 86 C754 114 736 164 696 192 C652 216 616 226 576 216 C546 210 518 190 488 164 C470 150 444 138 408 134 C374 132 356 104 368 78 Z" />
            <path d="M388 140 C426 128 468 140 494 172 C516 204 504 248 486 290 C474 322 446 336 428 318 C416 286 410 248 394 222 C372 198 366 154 388 140 Z" />
            {/* SE Asia & Indonesian archipelago */}
            <path d="M600 228 C616 224 628 232 634 244 C618 244 606 238 600 228 Z" />
            <path d="M626 246 C642 244 656 248 670 250 C668 258 644 256 626 252 Z" />
            <path d="M642 222 C658 218 670 228 664 238 C652 240 642 232 642 222 Z" />
            {/* Japan */}
            <path d="M694 128 C704 122 710 132 706 146 C698 154 692 146 694 128 Z" />
            {/* UK */}
            <path d="M382 92 C390 88 398 96 396 108 C388 112 380 104 382 92 Z" />
            {/* Australia */}
            <path d="M640 278 C674 260 720 264 742 296 C752 322 726 346 692 346 C662 346 632 330 634 304 C634 292 630 284 640 278 Z" />
          </g>
          {/* Greenland */}
          <path d="M276 34 C298 22 328 28 334 52 C336 68 312 80 294 74 C280 64 268 44 276 34 Z" fill="url(#wm-ice)" stroke="#64748B" strokeOpacity="0.4" strokeWidth="1" />

          {/* 4 Impact Rings */}
          {result && (
            <g pointerEvents="none" filter="url(#wm-glow)">
              {[
                { r: kmToPx(result.wind1PsiKm), fill: 'rgba(250,204,21,0.18)', stroke: '#FDE047' },
                { r: kmToPx(result.shock20PsiKm), fill: 'rgba(249,115,22,0.26)', stroke: '#FB923C' },
                { r: kmToPx(result.fireballKm), fill: 'rgba(239,68,68,0.42)', stroke: '#F87171' },
                { r: result.airburst ? 0 : kmToPx(result.craterKm), fill: '#0F172A', stroke: '#FFFFFF' },
              ].map((ring, idx) =>
                ring.r > 0 ? (
                  <motion.circle
                    key={`${target.x}-${target.y}-${idx}`}
                    cx={target.x}
                    cy={target.y}
                    initial={reducedMotion ? { r: ring.r } : { r: 2, opacity: 0.9 }}
                    animate={{ r: ring.r, opacity: 1 }}
                    transition={resolveTransition({ ...RING_TRANSITION, duration: 0.45 + idx * 0.12 }, reducedMotion)}
                    fill={ring.fill}
                    stroke={ring.stroke}
                    strokeWidth="1.6"
                  />
                ) : null,
              )}
            </g>
          )}

          {/* Falling meteor animation */}
          {launched && !reducedMotion && (
            <motion.line
              key={`m-${target.x}-${target.y}-${result?.megatonsTnt ?? 0}`}
              x1={target.x - 120}
              y1={target.y - 120}
              x2={target.x}
              y2={target.y}
              stroke="#FEF08A"
              strokeWidth="6"
              strokeLinecap="round"
              filter="url(#wm-glow)"
              initial={{ pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: 0 }}
              transition={resolveTransition(METEOR_TRANSITION, reducedMotion)}
            />
          )}

          {/* 12 Cities */}
          {CITIES.map((city) => {
            const selected = Math.hypot(city.x - target.x, city.y - target.y) < 10;
            return (
              <g
                key={city.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onPickPoint(city.x, city.y, city.name);
                }}
                style={{ cursor: 'pointer' }}
              >
                {selected && <circle cx={city.x} cy={city.y} r="10" fill="#FACC15" opacity="0.28" />}
                <circle cx={city.x} cy={city.y} r={selected ? 5.5 : 3.8} fill={selected ? '#FACC15' : '#F8FAFC'} stroke="#0F172A" strokeWidth="1.4" />
                <text x={city.x + 8} y={city.y + 3} fontSize="9.5" fontFamily="sans-serif" fontWeight="700" fill="#F8FAFC" stroke="rgba(2,6,23,0.75)" strokeWidth="2.8" paintOrder="stroke">
                  {city.name}
                </text>
              </g>
            );
          })}

          {/* Crosshair at target */}
          <g pointerEvents="none" stroke="#F87171" strokeWidth="1.8" strokeLinecap="round">
            <circle cx={target.x} cy={target.y} r="10" fill="none" strokeDasharray="3 3" />
            <line x1={target.x - 14} y1={target.y} x2={target.x - 6} y2={target.y} />
            <line x1={target.x + 6} y1={target.y} x2={target.x + 14} y2={target.y} />
            <line x1={target.x} y1={target.y - 14} x2={target.x} y2={target.y - 6} />
            <line x1={target.x} y1={target.y + 6} x2={target.x} y2={target.y + 14} />
          </g>
        </g>
      </svg>
    </div>
  );
}
