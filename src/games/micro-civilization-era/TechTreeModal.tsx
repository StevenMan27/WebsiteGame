import { useEffect } from 'react';
import { CIV_ERAS, TECHS } from './data';

interface TechTreeModalProps {
  open: boolean;
  era: number;
  science: number;
  unlockedTechs: readonly string[];
  onUnlock: (techId: string) => void;
  onClose: () => void;
}

export function TechTreeModal({
  open,
  era,
  science,
  unlockedTechs,
  onUnlock,
  onClose,
}: TechTreeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, open]);

  if (!open) return null;
  const owned = new Set(unlockedTechs);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pohon Teknologi 8 Era"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1120]/75 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="tactile-card w-full max-w-3xl max-h-[86dvh] flex flex-col overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-[var(--border-strong)] bg-[var(--bg-subtle)] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Pohon Teknologi ({unlockedTechs.length}/{TECHS.length})</h2>
            <p className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
              Riset tersedia: <strong>{Math.floor(science)}</strong> · Era aktif: {era}/8
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pohon teknologi"
            className="tactile-btn-flat min-h-[44px] touch-manipulation px-3 bg-[var(--bg-surface)] text-xs font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
          >
            Tutup
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex flex-col gap-4">
          {CIV_ERAS.map((eraInfo) => {
            const list = TECHS.filter((t) => t.era === eraInfo.id);
            const lockedEra = eraInfo.id > era;
            return (
              <div key={eraInfo.id} className="flex flex-col gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full border border-[var(--border-strong)]" style={{ backgroundColor: eraInfo.color }} />
                  <span>Era {eraInfo.id}: {eraInfo.name}</span>
                  {lockedEra && <span className="font-mono text-[10px] text-[var(--text-secondary)]">(Terkunci)</span>}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {list.map((tech) => {
                    const done = owned.has(tech.id);
                    const canBuy = !done && !lockedEra && science >= tech.costSci;
                    return (
                      <button
                        key={tech.id}
                        type="button"
                        disabled={!canBuy}
                        onClick={() => onUnlock(tech.id)}
                        aria-pressed={done}
                        className={`tactile-btn-flat min-h-[44px] touch-manipulation p-2.5 text-left text-xs flex flex-col gap-0.5 transition-colors duration-150 ease-[var(--ease-out-expo)] ${
                          done
                            ? 'bg-[#DCFCE7] text-[#14532D]'
                            : canBuy
                              ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] border-[var(--accent)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]'
                              : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] opacity-70'
                        }`}
                      >
                        <div className="font-bold flex items-center justify-between gap-1">
                          <span className="truncate">{tech.name}</span>
                          <span className="font-mono text-[10px] shrink-0">
                            {done ? 'OK' : `${tech.costSci}`}
                          </span>
                        </div>
                        <div className="text-[11px] opacity-85">{tech.bonus}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
