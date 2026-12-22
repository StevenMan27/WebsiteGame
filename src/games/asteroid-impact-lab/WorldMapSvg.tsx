import { useRef } from 'react';
import type { MouseEvent } from 'react';
import { motion } from 'framer-motion';
import type { ImpactResult } from './physics';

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
    <div className="overflow-hidden border-2 border-[var(--border)] bg-[#0C4A6E] shadow-[4px_4px_0px_var(--shadow)]">
      <svg
        ref={svgRef}
        viewBox="0 0 800 400"
        onClick={onMapClick}
        className="block w-full cursor-crosshair select-none"
        role="img"
        aria-label="Peta dunia sasaran asteroid"
      >
        <defs>
          <clipPath id="mapClip">
            <rect width="800" height="400" />
          </clipPath>
        </defs>
        <g clipPath="url(#mapClip)">
          {/* Subtle lat/lon graticule */}
          <path d="M0 100H800M0 200H800M0 300H800M200 0V400M400 0V400M600 0V400" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
          {/* Stylized world continents */}
          <g fill="#15803D" stroke="#052E16" strokeWidth="1.5">
            {/* North America */}
            <path d="M62 72L135 58L240 66L262 110L234 156L194 186L172 208L152 198L128 166L92 140Z" />
            {/* Greenland */}
            <path d="M278 36L324 30L334 62L294 74Z" />
            {/* South America */}
            <path d="M214 214L276 226L318 264L304 318L268 366L242 350L232 292L208 248Z" />
            {/* Europe */}
            <path d="M372 72L448 64L486 92L464 128L418 134L384 122Z" />
            {/* Africa */}
            <path d="M388 142L458 142L506 184L492 252L466 322L432 324L412 268L382 206Z" />
            {/* Asia */}
            <path d="M472 68L618 56L722 92L734 146L682 186L632 216L586 218L550 202L502 162L472 126Z" />
            {/* Indonesia / SE Asia arch */}
            <path d="M608 228L668 238L662 256L602 248Z" />
            {/* Australia */}
            <path d="M642 276L718 272L738 320L696 344L648 328Z" />
          </g>

          {/* 4 Impact Rings */}
          {result && (
            <g pointerEvents="none">
              {[
                { r: kmToPx(result.wind1PsiKm), fill: 'rgba(250,204,21,0.22)', stroke: '#FACC15' },
                { r: kmToPx(result.shock20PsiKm), fill: 'rgba(249,115,22,0.28)', stroke: '#F97316' },
                { r: kmToPx(result.fireballKm), fill: 'rgba(239,68,68,0.42)', stroke: '#EF4444' },
                { r: result.airburst ? 0 : kmToPx(result.craterKm), fill: '#0F172A', stroke: '#FFFFFF' },
              ].map((ring, idx) =>
                ring.r > 0 ? (
                  <motion.circle
                    key={`${target.x}-${target.y}-${idx}`}
                    cx={target.x}
                    cy={target.y}
                    initial={reducedMotion ? { r: ring.r } : { r: 2, opacity: 0.9 }}
                    animate={{ r: ring.r, opacity: 1 }}
                    transition={{ duration: reducedMotion ? 0 : 0.45 + idx * 0.12 }}
                    fill={ring.fill}
                    stroke={ring.stroke}
                    strokeWidth="2"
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
              initial={{ pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: 0 }}
              transition={{ duration: 0.45 }}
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
                <circle cx={city.x} cy={city.y} r={selected ? 7 : 4.5} fill={selected ? '#FACC15' : '#FFFFFF'} stroke="#0F172A" strokeWidth="1.8" />
                <text x={city.x + 8} y={city.y + 3} fontSize="10" fontFamily="monospace" fontWeight="700" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" paintOrder="stroke">
                  {city.name}
                </text>
              </g>
            );
          })}

          {/* Crosshair at target */}
          <g pointerEvents="none" stroke="#EF4444" strokeWidth="2">
            <circle cx={target.x} cy={target.y} r="10" fill="none" />
            <line x1={target.x - 14} y1={target.y} x2={target.x + 14} y2={target.y} />
            <line x1={target.x} y1={target.y - 14} x2={target.x} y2={target.y + 14} />
          </g>
        </g>
      </svg>
    </div>
  );
}
