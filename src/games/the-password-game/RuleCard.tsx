import { motion } from 'framer-motion';
import { SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import { SPONSORS, type ColorTarget, type FlagItem } from './data';
import type { RuleResult } from './rules';

interface RuleCardProps {
  rule: RuleResult;
  captcha: string;
  color: ColorTarget;
  flag: FlagItem;
  reducedMotion: boolean;
  onRefreshCaptcha: () => void;
  onInsertText: (text: string) => void;
}

function FlagSvg({ flag }: { flag: FlagItem }) {
  const [c1, c2, c3] = flag.colors;
  return (
    <svg viewBox="0 0 90 60" className="w-24 h-16 rounded-[6px] border border-[var(--border-strong)] shrink-0" aria-label={`Bendera ${flag.country}`}>
      {flag.pattern === 'h2' && (
        <>
          <rect x="0" y="0" width="90" height="30" fill={c1} />
          <rect x="0" y="30" width="90" height="30" fill={c2} />
        </>
      )}
      {flag.pattern === 'h3' && (
        <>
          <rect x="0" y="0" width="90" height="20" fill={c1} />
          <rect x="0" y="20" width="90" height="20" fill={c2} />
          <rect x="0" y="40" width="90" height="20" fill={c3} />
        </>
      )}
      {flag.pattern === 'v3' && (
        <>
          <rect x="0" y="0" width="30" height="60" fill={c1} />
          <rect x="30" y="0" width="30" height="60" fill={c2} />
          <rect x="60" y="0" width="30" height="60" fill={c3} />
        </>
      )}
      {flag.pattern === 'circle' && (
        <>
          <rect x="0" y="0" width="90" height="60" fill={c1} />
          <circle cx="45" cy="30" r="15" fill={c2} />
        </>
      )}
      {flag.pattern === 'nordic' && (
        <>
          <rect x="0" y="0" width="90" height="60" fill={c1} />
          <rect x="26" y="0" width="12" height="60" fill={c2} />
          <rect x="0" y="24" width="90" height="12" fill={c2} />
        </>
      )}
      {flag.pattern === 'cross' && (
        <>
          <rect x="0" y="0" width="90" height="60" fill={c1} />
          <rect x="39" y="12" width="12" height="36" fill={c2} />
          <rect x="27" y="24" width="36" height="12" fill={c2} />
        </>
      )}
      {flag.pattern === 'diagonal' && (
        <>
          <rect x="0" y="0" width="90" height="60" fill={c1} />
          <polygon points="0,0 90,0 0,60" fill={c2} />
        </>
      )}
    </svg>
  );
}

function CaptchaSvg({ code }: { code: string }) {
  return (
    <svg viewBox="0 0 180 56" className="w-[180px] h-[56px] rounded-[8px] border border-[var(--border-strong)] bg-[#F8FAFC]" aria-label={`CAPTCHA ${code}`}>
      <line x1="0" y1="18" x2="180" y2="34" stroke="#94A3B8" strokeWidth="1.5" />
      <line x1="0" y1="42" x2="180" y2="14" stroke="#CBD5E1" strokeWidth="2" />
      {code.split('').map((ch, idx) => (
        <text
          key={`${idx}-${ch}`}
          x={22 + idx * 31}
          y={36 + (idx % 2 === 0 ? -3 : 4)}
          fontFamily="monospace"
          fontSize="26"
          fontWeight="bold"
          fill={idx % 2 === 0 ? '#0F172A' : '#1D4ED8'}
          transform={`rotate(${idx % 2 === 0 ? -9 : 9} ${22 + idx * 31} 34)`}
        >
          {ch}
        </text>
      ))}
    </svg>
  );
}

export function RuleCard({
  rule,
  captcha,
  color,
  flag,
  reducedMotion,
  onRefreshCaptcha,
  onInsertText,
}: RuleCardProps) {
  return (
    <motion.article
      layout={!reducedMotion}
      transition={resolveTransition(SPRING_SNAPPY, reducedMotion)}
      className={`rounded-[10px] border border-[var(--border-strong)] overflow-hidden shadow-[var(--shadow-sm)] ${
        rule.passed ? 'bg-[#F0FDF4] text-[#14532D]' : 'bg-[#FEF2F2] text-[#7F1D1D]'
      }`}
    >
      <div
        className={`px-3.5 py-2 border-b border-[var(--border-strong)] flex items-center justify-between gap-2 text-xs font-bold ${
          rule.passed ? 'bg-[#DCFCE7]' : 'bg-[#FEE2E2]'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="w-5 h-5 rounded-full border border-[var(--border-strong)] bg-white text-[#0F172A] flex items-center justify-center font-mono text-[11px] shrink-0">
            {rule.id}
          </span>
          <span className="truncate">{rule.title}</span>
        </span>
        <span className="font-mono uppercase shrink-0">
          {rule.passed ? 'OK' : 'BELUM'}
        </span>
      </div>

      <div className="p-3.5 flex flex-col gap-2.5 text-sm leading-snug">
        <p className="font-medium">{rule.description}</p>
        {rule.detail && (
          <p className="font-mono text-xs font-bold tabular-nums opacity-85">
            {rule.detail}
          </p>
        )}

        {rule.id === 8 && (
          <div className="grid grid-cols-3 gap-2 pt-1">
            {SPONSORS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onInsertText(s.name)}
                style={{ backgroundColor: s.bg, color: s.accent }}
                className="min-h-[48px] min-w-[44px] touch-manipulation px-2 py-1.5 rounded-[8px] border border-[var(--border-strong)] text-center flex flex-col items-center justify-center transition-[opacity,background-color] duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-90"
              >
                <span className="text-[11px] font-bold leading-tight">{s.name}</span>
                <span className="text-[10px] opacity-80 leading-tight">{s.tagline}</span>
              </button>
            ))}
          </div>
        )}

        {rule.id === 10 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <CaptchaSvg code={captcha} />
            <button
              type="button"
              onClick={onRefreshCaptcha}
              className="tactile-btn-flat touch-manipulation min-h-[44px] px-3 bg-white text-[#0F172A] text-xs font-bold"
            >
              Ganti CAPTCHA
            </button>
          </div>
        )}

        {rule.id === 11 && (
          <div className="flex items-center gap-3 pt-1">
            <span
              className="w-12 h-12 rounded-[8px] border border-[var(--border-strong)] shrink-0"
              style={{ backgroundColor: color.hex }}
              aria-hidden="true"
            />
            <div className="text-xs font-mono font-bold">
              <div>{color.name}</div>
              <div>{color.hex}</div>
            </div>
          </div>
        )}

        {rule.id === 13 && (
          <div className="flex items-center gap-3 pt-1">
            <FlagSvg flag={flag} />
            <div className="text-xs font-semibold">
              Bendera: <strong>{flag.country}</strong>
            </div>
          </div>
        )}
      </div>
    </motion.article>
  );
}
