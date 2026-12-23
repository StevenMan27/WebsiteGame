import type { RefObject } from 'react';

const RIGHT = 'text-[#4ADE80]';
const WRONG = 'text-[#F87171] underline decoration-[#F87171] decoration-2 underline-offset-2';

interface Props {
  visible: string[];
  committed: string[];
  typed: string;
  idx: number;
  scrollRef: RefObject<HTMLDivElement | null>;
  caretRef: RefObject<HTMLDivElement | null>;
  activeElRef: RefObject<HTMLSpanElement | null>;
}

export function WordStream({ visible, committed, typed, idx, scrollRef, caretRef, activeElRef }: Props) {
  return (
    <div className="relative h-full overflow-hidden">
      <div ref={scrollRef} className="relative font-mono text-xl leading-[40px] text-[#64748B] will-change-transform">
        <div ref={caretRef} aria-hidden className="pointer-events-none absolute left-0 top-0 h-[40px] w-[2px] bg-[#4ADE80]" />
        {visible.map((w, i) => {
          const done = committed[i];
          if (i < idx) {
            return (
              <span key={i} className={`mr-[1ch] inline-block ${done === w ? RIGHT : WRONG}`}>
                {w}
              </span>
            );
          }
          if (i === idx) {
            const chars = Array.from(w);
            const extra = typed.length > w.length ? typed.slice(w.length) : '';
            return (
              <span key={i} className="mr-[1ch] inline-block text-[#E2E8F0]">
                {chars.map((c, ci) => {
                  const t = typed[ci];
                  const cls = t === undefined ? '' : t === c ? RIGHT : WRONG;
                  return (
                    <span key={ci} ref={ci === typed.length ? activeElRef : undefined} className={cls}>
                      {c}
                    </span>
                  );
                })}
                {extra.length > 0 && <span className={WRONG}>{extra}</span>}
                <span ref={typed.length >= w.length ? activeElRef : undefined} />
              </span>
            );
          }
          return (
            <span key={i} className="mr-[1ch] inline-block">
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
}
