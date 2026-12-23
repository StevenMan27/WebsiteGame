import { MISSIONS } from './missions';

interface MissionPickerProps {
  completedIds: readonly number[];
  activeMissionId: number;
  onSelect: (missionId: number) => void;
}

export function MissionPicker({ completedIds, activeMissionId, onSelect }: MissionPickerProps) {
  return (
    <div className="rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-2.5">
      <div className="text-[11px] font-extrabold text-[var(--text-muted)] uppercase mb-1.5">Daftar 30 Misi</div>
      <div className="grid grid-cols-5 sm:grid-cols-6 gap-1">
        {MISSIONS.map((m) => {
          const done = completedIds.includes(m.id);
          const active = m.id === activeMissionId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelect(m.id)}
              aria-pressed={active}
              aria-label={`Misi ${m.id}: ${m.name}`}
              className={`min-h-[44px] min-w-[44px] touch-manipulation inline-flex items-center justify-center rounded-[6px] border py-1 text-[11px] font-mono font-extrabold cursor-pointer transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${
                active
                  ? 'border-[#0EA5E9] bg-[#0F172A] text-[#67E8F9]'
                  : done
                    ? 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
              }`}
            >
              {m.id}
            </button>
          );
        })}
      </div>
    </div>
  );
}
