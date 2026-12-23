import { clampFinite } from '../../engine/security';
import { STEPS } from './presets';
import type { InstrumentDef, InstrumentId } from './presets';

interface SequencerRowProps {
  inst: InstrumentDef;
  cells: readonly boolean[];
  step: number;
  muted: boolean;
  volume: number;
  onToggleMute: (id: InstrumentId) => void;
  onVolume: (id: InstrumentId, volume: number) => void;
  onToggleCell: (id: InstrumentId, idx: number) => void;
}

export function SequencerRow({
  inst,
  cells,
  step,
  muted,
  volume,
  onToggleMute,
  onVolume,
  onToggleCell,
}: SequencerRowProps) {
  const safeVolume = clampFinite(volume, 0, 1, 0.5);
  return (
    <div className="flex items-center gap-2">
      <div className="flex w-44 shrink-0 items-center justify-between gap-2 text-white">
        <span className="font-mono text-xs font-bold">{inst.label}</span>
        <button
          type="button"
          aria-pressed={muted}
          aria-label={muted ? `Aktifkan ${inst.label}` : `Bisukan ${inst.label}`}
          onClick={() => onToggleMute(inst.id)}
          className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-lg border px-1.5 font-mono text-[10px] font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${
            muted ? 'border-[#EF4444] bg-[#B91C1C] text-white' : 'border-white/25 bg-[#1E293B] text-[#E2E8F0]'
          }`}
        >
          {muted ? 'M' : 'ON'}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.1}
          value={safeVolume}
          aria-label={`Volume ${inst.label}`}
          aria-valuetext={`${Math.round(safeVolume * 100)} persen`}
          onChange={(e) => onVolume(inst.id, clampFinite(Number(e.target.value), 0, 1, safeVolume))}
          className="min-h-[44px] w-16 touch-manipulation accent-[#60A5FA]"
        />
      </div>

      <div className="grid flex-1 grid-cols-16 gap-1">
        {Array.from({ length: STEPS }, (_, i) => {
          const active = cells[i] ?? false;
          const isPlayhead = step === i;
          const beatBreak = i % 4 === 0 && i > 0 ? 'ml-1' : '';
          return (
            <button
              key={i}
              type="button"
              aria-label={`${inst.label} langkah ${i + 1}${active ? ' aktif' : ''}`}
              aria-pressed={active}
              onClick={() => onToggleCell(inst.id, i)}
              style={active ? { backgroundColor: inst.color } : undefined}
              className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-md border p-0 transition-[transform,opacity,border-color] duration-100 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${beatBreak} ${
                isPlayhead ? 'scale-[1.06] border-white ring-1 ring-white/80' : 'border-[#334155]'
              } ${active ? 'opacity-100' : i % 4 === 0 ? 'bg-[#1E293B]' : 'bg-[#0F172A]'}`}
            />
          );
        })}
      </div>
    </div>
  );
}
