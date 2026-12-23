import { useCallback, useMemo, useState } from 'react';
import { GameShell } from '../../app/components/GameShell';
import type { SaveSlotBridge } from '../../app/components/SaveSlotModal';
import { estimateSaveBytes, exportSaveCode, importSaveCode } from '../../engine/saveManager';
import { readStorageJson, removeStorageKey, updateBestScore, writeStorageJson } from '../../engine/useStorage';
import {
  applyDecision, clampPillar, createInitialDynasty, loadUnlockedEndings, MAX_SEASONS,
  PILLAR_KEYS, PILLAR_LABELS, SAVE_SCHEMA_VERSION, saveUnlockedEnding,
  SEASONS_KC, SECRET_ENDINGS, validateDynastySave, type DynastySave,
} from './dynastyEngine';
import { ALL_EVENTS, DEFAULT_EVENT, EVENT_COUNT, type EventChoice, type PillarDelta } from './events';
import { KingdomTabs } from './KingdomTabs';
import { BUILDING_INFO, type BuildingKind, type TaxLevel } from './mapProvinces';
import { meta } from './meta';

type TabId = 'throne' | 'map' | 'chronicle' | 'endings';
const SAVE_KEY = 'save_kingdom-chronicles-rpg';
const TAB_LIST: readonly (readonly [TabId, string])[] = [
  ['throne', 'Tahta'],
  ['map', 'Peta 12 Provinsi'],
  ['chronicle', 'Kronik'],
  ['endings', 'Galeri Ending'],
];

function formatDelta(delta: PillarDelta): string {
  return PILLAR_KEYS
    .map((k) => {
      const v = delta[k];
      if (!v) return null;
      return `${PILLAR_LABELS[k]} ${v > 0 ? `+${v}` : v}`;
    })
    .filter((s): s is string => s !== null)
    .join(' · ');
}

export default function KingdomChroniclesRpgGame() {
  const [save, setSave] = useState<DynastySave>(() => {
    const raw = readStorageJson<unknown>(SAVE_KEY, null);
    return (raw ? validateDynastySave(raw) : null) ?? createInitialDynasty();
  });
  const [unlockedEndings, setUnlockedEndings] = useState<string[]>(() => loadUnlockedEndings());
  const [tab, setTab] = useState<TabId>('throne');
  const [notice, setNotice] = useState(`Total ${EVENT_COUNT} event berantai siap diuji selama 100 tahun.`);
  const [lastSavedAt, setLastSavedAt] = useState<number>(() => Date.now());

  const persist = useCallback((next: DynastySave): void => {
    writeStorageJson(SAVE_KEY, next);
    setLastSavedAt(Date.now());
    updateBestScore(meta.slug, next.season);
    if (next.endedId) {
      setUnlockedEndings(saveUnlockedEnding(next.endedId));
    }
  }, []);

  const handleChoose = useCallback((choice: EventChoice): void => {
    if (save.endedId) return;
    const { next, heirChanged } = applyDecision(save, choice);
    setSave(next);
    persist(next);
    if (next.endedId) {
      const end = SECRET_ENDINGS.find((e) => e.id === next.endedId);
      setNotice(`Dinasti berakhir: ${end?.title ?? next.endedId}!`);
    } else if (heirChanged) {
      setNotice(`Lonceng kerajaan berbunyi! ${next.rulerName} (${next.rulerTrait}) naik tahta.`);
    } else {
      setNotice(choice.logText);
    }
  }, [persist, save]);

  const handleSetTax = useCallback((provinceId: number, tax: TaxLevel): void => {
    const next: DynastySave = {
      ...save,
      provinces: save.provinces.map((p) => (p.id === provinceId ? { ...p, tax } : p)),
    };
    setSave(next);
    persist(next);
    setNotice(`Pajak provinsi #${provinceId} diubah menjadi ${tax.toUpperCase()}.`);
  }, [persist, save]);

  const handleBuild = useCallback((provinceId: number, building: Exclude<BuildingKind, 'none'>): void => {
    const info = BUILDING_INFO[building];
    if (save.pillars.kas < info.cost) {
      setNotice('Kas kerajaan tidak cukup untuk membangun.');
      return;
    }
    const next: DynastySave = {
      ...save,
      pillars: { ...save.pillars, kas: clampPillar(save.pillars.kas - info.cost) },
      provinces: save.provinces.map((p) => {
        if (p.id !== provinceId) return p;
        const level = p.building === building ? Math.min(3, p.level + 1) : 1;
        return { ...p, building, level };
      }),
    };
    setSave(next);
    persist(next);
    setNotice(`Membangun ${info.label} di provinsi #${provinceId}.`);
  }, [persist, save]);

  const handleReset = useCallback((): void => {
    removeStorageKey(SAVE_KEY);
    const fresh = createInitialDynasty();
    setSave(fresh);
    persist(fresh);
    setTab('throne');
    setNotice('Dinasti baru dimulai! Galeri Ending Rahasia tetap tersimpan.');
  }, [persist]);

  const saveBridge = useMemo<SaveSlotBridge>(() => ({
    schemaVersion: SAVE_SCHEMA_VERSION,
    lastSavedAt,
    byteSize: estimateSaveBytes(meta.slug, SAVE_SCHEMA_VERSION, save),
    exportCode: () => exportSaveCode(meta.slug, SAVE_SCHEMA_VERSION, save),
    importCode: (code: string) => {
      const res = importSaveCode(code, meta.slug, SAVE_SCHEMA_VERSION, validateDynastySave);
      if (!res.ok) return { ok: false, message: res.reason };
      setSave(res.data);
      persist(res.data);
      return { ok: true, message: 'Save Kingdom Chronicles berhasil dipulihkan.' };
    },
    resetSave: handleReset,
  }), [handleReset, lastSavedAt, persist, save]);

  const year = Math.floor((save.season - 1) / 4) + 1;
  const seasonInfo = SEASONS_KC[(save.season - 1) % 4] ?? SEASONS_KC[0];
  const activeEvent = ALL_EVENTS.find((e) => e.id === save.activeEventId) ?? ALL_EVENTS[0] ?? DEFAULT_EVENT;
  const endedDef = save.endedId ? SECRET_ENDINGS.find((e) => e.id === save.endedId) : undefined;

  const hud = (
    <div className="flex items-center gap-2 text-xs font-extrabold tabular-nums">
      <span className="px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)]">Thn {year}/100 · {seasonInfo?.name}</span>
      <span className="px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#FEF3C7] text-[#92400E]">Gen {save.generation}</span>
      <span className="hidden sm:inline px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#EDE9FE] text-[#5B21B6]">End {unlockedEndings.length}/10</span>
    </div>
  );

  return (
    <GameShell meta={meta} hud={hud} onReset={handleReset} saveBridge={saveBridge}>
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-3 rounded-[14px]" style={{ backgroundColor: seasonInfo?.bg }}>
        <div className="grid grid-cols-5 gap-2">
          {PILLAR_KEYS.map((k) => {
            const val = save.pillars[k];
            const critical = val <= 20;
            return (
              <div key={k} className={`rounded-[10px] border p-2 bg-white text-[#0F172A] ${critical ? 'border-[#DC2626]' : 'border-[#0F172A]'}`}>
                <div className="flex justify-between items-center text-[11px] font-extrabold">
                  <span>{PILLAR_LABELS[k]}</span>
                  <span className={critical ? 'text-[#DC2626]' : ''}>{val}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full" style={{ width: `${val}%`, backgroundColor: critical ? '#DC2626' : (seasonInfo?.accent ?? '#16A34A') }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Menu kerajaan">
            {TAB_LIST.map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-[8px] border border-[#0F172A] px-3 py-1.5 text-xs font-extrabold cursor-pointer transition-colors duration-150 ${tab === id ? 'bg-[#0F172A] text-[#FDE68A]' : 'bg-white text-[#0F172A]'}`}>
                {label}
              </button>
            ))}
          </div>
          <span className="text-xs font-extrabold text-[#0F172A] bg-white/80 border border-[#0F172A]/20 rounded-[8px] px-2.5 py-1">
            {save.rulerName} · {save.rulerTrait} · M{save.season}/{MAX_SEASONS}
          </span>
        </div>

        <p role="status" aria-live="polite" className="text-xs font-bold text-[#1E293B] bg-white/85 border border-[#0F172A]/20 rounded-[8px] px-3 py-1.5">{notice}</p>

        {tab === 'throne' && (
          endedDef ? (
            <div className="rounded-[14px] border border-[#0F172A] bg-[#FEF3C7] text-[#78350F] p-5 flex flex-col items-center text-center gap-3">
              <div className="text-xs font-extrabold uppercase tracking-wider">Akhir Dinasti · Generasi {save.generation}</div>
              <h2 className="text-2xl font-black">{endedDef.title}</h2>
              <p className="text-sm font-semibold max-w-md">{endedDef.desc}</p>
              <div className="text-xs font-bold">Bertahan {save.season} musim ({year} tahun) · {unlockedEndings.length}/10 ending terbuka.</div>
              <button type="button" onClick={handleReset} className="min-h-[44px] touch-manipulation rounded-[10px] border border-[#0F172A] bg-[#0F172A] px-5 py-2.5 text-sm font-extrabold text-[#FDE68A] cursor-pointer transition-colors duration-150">
                Mulai Dinasti Baru
              </button>
            </div>
          ) : activeEvent ? (
            <div className="rounded-[14px] border border-[#0F172A] bg-white text-[#0F172A] p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="rounded-[6px] border border-[#0F172A] bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-extrabold text-[#92400E]">{activeEvent.category}</span>
                <span className="text-xs font-mono font-bold text-[#64748B]">Musim {save.season} / {MAX_SEASONS}</span>
              </div>
              <div>
                <h2 className="text-xl font-black">{activeEvent.title}</h2>
                <p className="text-sm font-medium text-[#334155] mt-1.5">{activeEvent.text}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button type="button" onClick={() => handleChoose(activeEvent.left)}
                  className={`min-h-[44px] touch-manipulation rounded-[12px] border border-[#0F172A] bg-[#F8FAFC] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#FEF3C7] p-3.5 text-left cursor-pointer flex flex-col gap-1 transition-colors duration-150`}>
                  <span className="text-sm font-extrabold">{activeEvent.left.label}</span>
                  <span className="text-[11px] font-bold text-[#475569]">{formatDelta(activeEvent.left.delta)}</span>
                </button>
                <button type="button" onClick={() => handleChoose(activeEvent.right)}
                  className={`min-h-[44px] touch-manipulation rounded-[12px] border border-[#0F172A] bg-[#F8FAFC] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#E0F2FE] p-3.5 text-left cursor-pointer flex flex-col gap-1 transition-colors duration-150`}>
                  <span className="text-sm font-extrabold">{activeEvent.right.label}</span>
                  <span className="text-[11px] font-bold text-[#475569]">{formatDelta(activeEvent.right.delta)}</span>
                </button>
              </div>
            </div>
          ) : null
        )}

        {(tab === 'map' || tab === 'chronicle' || tab === 'endings') && (
          <KingdomTabs tab={tab} save={save} unlockedEndings={unlockedEndings} onSetTax={handleSetTax} onBuild={handleBuild} />
        )}
      </div>
    </GameShell>
  );
}
