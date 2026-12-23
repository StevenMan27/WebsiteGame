import { useState, type KeyboardEvent } from 'react';
import {
  exportChronicleText, SECRET_ENDINGS, type DynastySave,
} from './dynastyEngine';
import {
  BUILDING_INFO, PROVINCES, type BuildingKind, type TaxLevel,
} from './mapProvinces';

interface KingdomTabsProps {
  tab: 'map' | 'chronicle' | 'endings';
  save: DynastySave;
  unlockedEndings: string[];
  onSetTax: (provinceId: number, tax: TaxLevel) => void;
  onBuild: (provinceId: number, building: Exclude<BuildingKind, 'none'>) => void;
}

export function KingdomTabs({ tab, save, unlockedEndings, onSetTax, onBuild }: KingdomTabsProps) {
  const [selectedId, setSelectedId] = useState(6);

  if (tab === 'map') {
    const def = PROVINCES.find((p) => p.id === selectedId) ?? PROVINCES[0];
    const pState = save.provinces.find((p) => p.id === selectedId);
    const onProvinceKey = (e: KeyboardEvent<SVGGElement>, id: number): void => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setSelectedId(id);
      }
    };
    return (
      <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.7fr] gap-3">
        <div className="rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-2.5">
          <svg viewBox="0 0 486 244" role="img" aria-label="Peta 12 provinsi kerajaan" className="w-full h-auto rounded-[8px] bg-[#DBEAFE] border border-[var(--border-subtle)]">
            {PROVINCES.map((p) => {
              const st = save.provinces.find((x) => x.id === p.id);
              const selected = p.id === selectedId;
              return (
                <g key={p.id} role="button" tabIndex={0} aria-pressed={selected} aria-label={`Provinsi ${p.name}`}
                  onClick={() => setSelectedId(p.id)} onKeyDown={(e) => onProvinceKey(e, p.id)}
                  className="cursor-pointer touch-manipulation outline-none focus-visible:opacity-85">
                  <polygon
                    points={p.polygon}
                    fill={p.color}
                    stroke={selected ? '#0F172A' : '#334155'}
                    strokeWidth={selected ? 4 : 2}
                  />
                  <text x={p.cx} y={p.cy - 2} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0F172A">{p.name.split(' ')[0]}</text>
                  <text x={p.cx} y={p.cy + 10} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#1E293B">
                    {st && st.building !== 'none' ? `${st.building.toUpperCase()} L${st.level}` : st?.tax.toUpperCase()}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {def && pState && (
          <div className="rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-3 flex flex-col gap-2.5">
            <div>
              <div className="text-sm font-extrabold">{def.name}</div>
              <div className="text-xs font-semibold text-[var(--text-muted)]">Spesialisasi: {def.specialty.toUpperCase()} · Pajak: {pState.tax.toUpperCase()}</div>
            </div>
            <div className="flex gap-1.5">
              {(['low', 'normal', 'high'] as const).map((tx) => (
                <button key={tx} type="button" aria-pressed={pState.tax === tx} onClick={() => onSetTax(def.id, tx)}
                  className={`min-h-[44px] min-w-[44px] flex-1 touch-manipulation rounded-[7px] border border-[var(--border-strong)] py-1.5 text-[11px] font-extrabold cursor-pointer transition-colors duration-150 ${pState.tax === tx ? 'bg-[#0F172A] text-white' : 'bg-[var(--bg-elevated)]'}`}>
                  {tx === 'low' ? 'Rendah' : tx === 'normal' ? 'Normal' : 'Tinggi'}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(['farm', 'market', 'fort', 'academy'] as const).map((b) => {
                const info = BUILDING_INFO[b];
                const isBuilt = pState.building === b && pState.level >= 3;
                return (
                  <button key={b} type="button" disabled={save.pillars.kas < info.cost || isBuilt} onClick={() => onBuild(def.id, b)}
                    className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-[8px] border border-[var(--border-strong)] bg-[#FEF3C7] text-[#78350F] disabled:opacity-45 disabled:cursor-not-allowed p-2 text-[11px] font-extrabold cursor-pointer transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#FDE68A]`}>
                    {info.label} (-{info.cost} Kas)
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (tab === 'chronicle') {
    return (
      <div className="rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-sm font-extrabold">Chronicle Log ({save.chronicle.length} catatan)</span>
          <button type="button" onClick={() => exportChronicleText(save)}
            className="min-h-[44px] min-w-[44px] touch-manipulation rounded-[8px] border border-[var(--border-strong)] bg-[#0F172A] px-3 py-1.5 text-xs font-extrabold text-[#FDE68A] cursor-pointer transition-colors duration-150">
            Ekspor Kronik (.txt)
          </button>
        </div>
        <div className="max-h-72 overflow-y-auto flex flex-col gap-1.5 text-xs font-semibold pr-1">
          {[...save.chronicle].reverse().map((c, idx) => (
            <div key={idx} className="rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5">
              <span className="font-mono font-extrabold text-[#B45309]">Thn {c.year} · M{c.season}:</span> {c.text}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-3 flex flex-col gap-2.5">
      <div className="text-sm font-extrabold">Galeri Ending Rahasia ({unlockedEndings.length}/{SECRET_ENDINGS.length})</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {SECRET_ENDINGS.map((end) => {
          const open = unlockedEndings.includes(end.id);
          return (
            <div key={end.id} className={`rounded-[10px] border p-2.5 ${open ? 'border-[#D97706] bg-[#FEF3C7] text-[#78350F]' : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]'}`}>
              <div className="text-xs font-extrabold">{open ? end.title : 'Ending Terkunci'}</div>
              <div className="text-[11px] font-semibold mt-0.5">{open ? end.desc : 'Capai kondisi rahasia untuk membukanya.'}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
