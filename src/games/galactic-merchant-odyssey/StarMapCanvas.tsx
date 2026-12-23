import { STAR_SYSTEMS, calcJumpFuel, getStarSystem, type StarSystemDef } from './galaxy';

interface StarMapCanvasProps {
  currentSystemId: string;
  contractSystemId: string | null;
  fuel: number;
  fuelDiscount: number;
  onJump: (system: StarSystemDef) => void;
}

export function StarMapCanvas({
  currentSystemId,
  contractSystemId,
  fuel,
  fuelDiscount,
  onJump,
}: StarMapCanvasProps) {
  const current = getStarSystem(currentSystemId);

  return (
    <div className="relative w-full rounded-2xl border border-[var(--border-strong)] bg-[#05070E] overflow-hidden shadow-[var(--shadow-md)]">
      <img
        src="./images/space/milky_way.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-32 mix-blend-screen"
      />
      <div className="relative z-10 mx-auto w-full max-w-[525px]">
        <svg viewBox="0 0 100 100" className="w-full h-auto block aspect-[5/4]" role="img" aria-label="Peta galaksi 20 sistem bintang">
          {/* Nearby route lines */}
          {STAR_SYSTEMS.map((sys) => {
            if (sys.id === current.id) return null;
            const rawFuel = calcJumpFuel(current, sys);
            if (rawFuel > 28 && sys.id !== contractSystemId) return null;
            const affordable = fuel >= Math.max(3, Math.round(rawFuel * (1 - fuelDiscount)));
            return (
              <line
                key={sys.id}
                x1={current.x}
                y1={current.y}
                x2={sys.x}
                y2={sys.y}
                stroke={sys.id === contractSystemId ? '#FACC15' : affordable ? '#38BDF8' : '#475569'}
                strokeWidth={sys.id === contractSystemId ? 0.65 : 0.35}
                strokeDasharray="1.4 1.2"
                opacity={affordable ? 0.72 : 0.35}
              />
            );
          })}

          {/* Star nodes (visual layer) */}
          {STAR_SYSTEMS.map((sys) => {
            const isCurr = sys.id === current.id;
            const isTarget = sys.id === contractSystemId;
            return (
              <g key={sys.id} aria-hidden="true">
                {isCurr && (
                  <circle cx={sys.x} cy={sys.y} r="3.9" fill="none" stroke="#38BDF8" strokeWidth="0.7" />
                )}
                {isTarget && (
                  <circle cx={sys.x} cy={sys.y} r="3.2" fill="none" stroke="#FACC15" strokeWidth="0.6" strokeDasharray="1 0.8" />
                )}
                <circle cx={sys.x} cy={sys.y} r={isCurr ? 2.2 : 1.75} fill={sys.color} stroke="#05070E" strokeWidth="0.35" />
                <text
                  x={sys.x}
                  y={sys.y + 4.3}
                  textAnchor="middle"
                  fontSize="2.2"
                  fontFamily="sans-serif"
                  fontWeight="bold"
                  fill={isCurr ? '#38BDF8' : isTarget ? '#FEF08A' : '#CBD5E1'}
                >
                  {sys.name.split(' ')[0]}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Interactive hit targets over each reachable system */}
        {STAR_SYSTEMS.map((sys) => {
          if (sys.id === current.id) return null;
          const rawFuel = calcJumpFuel(current, sys);
          if (rawFuel > 28 && sys.id !== contractSystemId) return null;
          const cost = Math.max(3, Math.round(rawFuel * (1 - fuelDiscount)));
          const affordable = fuel >= cost;
          return (
            <button
              key={sys.id}
              type="button"
              onClick={() => onJump(sys)}
              aria-label={`Lompat ke ${sys.name}, biaya ${cost} BBM${affordable ? '' : ', bahan bakar kurang'}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] touch-manipulation rounded-full bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEF08A] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/10"
              style={{ left: `${sys.x}%`, top: `${sys.y}%` }}
            />
          );
        })}
      </div>
      <div className="relative z-10 px-3 py-1.5 bg-[#0F172A] border-t border-white/15 flex items-center justify-between text-[11px] font-mono text-[#BAE6FD]">
        <span>Lokasi: <strong>{current.name}</strong> ({current.economy.toUpperCase()})</span>
        <span>Bahaya Lv.{current.danger}/5</span>
      </div>
    </div>
  );
}
