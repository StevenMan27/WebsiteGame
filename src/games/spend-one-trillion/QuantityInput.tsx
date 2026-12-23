import { useEffect, useRef, useState } from 'react';

interface Props {
  value: number;
  max: number;
  label: string;
  onCommit: (next: number) => void;
}

/**
 * Quantity input with a draft string state. Commits on blur or Enter,
 * clamps to [0, max], and never converts an empty string into zero.
 */
export function QuantityInput({ value, max, label, onCommit }: Props) {
  const [draft, setDraft] = useState<string>(String(value));
  const focusedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!focusedRef.current) {
      setDraft(String(value));
    }
  }, [value]);

  const commit = (): void => {
    const trimmed = draft.trim();
    if (trimmed === '') {
      setDraft(String(value));
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
      setDraft(String(value));
      return;
    }
    const safeMax = Math.max(0, max);
    const clamped = Math.max(0, Math.min(safeMax, Math.floor(parsed)));
    setDraft(String(clamped));
    onCommit(clamped);
  };

  return (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      max={Math.max(0, max)}
      step={1}
      value={draft}
      aria-label={label}
      onFocus={() => {
        focusedRef.current = true;
      }}
      onChange={(event) => setDraft(event.target.value.slice(0, 9))}
      onBlur={() => {
        focusedRef.current = false;
        commit();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          commit();
        }
      }}
      className="min-h-[44px] w-full touch-manipulation border border-[var(--border)] bg-[var(--bg)] px-1 text-center font-mono text-xs font-bold tabular-nums text-[var(--ink)]"
    />
  );
}
