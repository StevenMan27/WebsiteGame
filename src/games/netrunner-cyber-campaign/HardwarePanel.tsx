import type { NetRunnerSave } from './commands';
import { HARDWARE_SPECS, type HardwareKey } from './missions';

interface HardwarePanelProps {
  save: NetRunnerSave;
  onBuy: (key: HardwareKey) => void;
}

export function HardwarePanel({ save, onBuy }: HardwarePanelProps) {
  return (
    <div className="rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-3 flex flex-col gap-2.5">
      <div className="text-sm font-extrabold">Hardware Rig (6 Tier)</div>
      {HARDWARE_SPECS.map((spec) => {
        const tier = save.hardware[spec.key];
        const cost = spec.costs[tier];
        const maxed = tier >= 6 || cost === undefined;
        return (
          <div key={spec.key} className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span>{spec.label}</span>
              <span className="font-mono text-[var(--accent-soft-ink)]">T{tier}/6</span>
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">{spec.effectLabel}</div>
            <button
              type="button"
              disabled={maxed || save.credits < cost}
              onClick={() => onBuy(spec.key)}
              className="min-h-[44px] touch-manipulation inline-flex items-center justify-center rounded-[7px] border border-[var(--border-strong)] bg-[#0F172A] disabled:opacity-45 py-1.5 text-[11px] font-extrabold text-[#67E8F9] cursor-pointer transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
            >
              {maxed ? 'MAX TIER' : `Upgrade (${cost} cr)`}
            </button>
          </div>
        );
      })}
    </div>
  );
}
