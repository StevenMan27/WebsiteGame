interface HudProps {
  completed: number;
  credits: number;
  trace: number;
}

export function Hud({ completed, credits, trace }: HudProps) {
  const traceHigh = trace >= 75;

  return (
    <div className="flex items-center gap-2 text-xs font-mono font-extrabold tabular-nums">
      <span className="px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#0F172A] text-[#34D399]">{completed}/30</span>
      <span className="px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#FEF3C7] text-[#92400E]">{credits} cr</span>
      <span className={`px-2 py-1 rounded-[6px] border border-[var(--border-strong)] ${traceHigh ? 'bg-[#FEE2E2] text-[#991B1B]' : 'bg-[#E0F2FE] text-[#075985]'}`}>
        TRACE {trace.toFixed(0)}%
      </span>
    </div>
  );
}
