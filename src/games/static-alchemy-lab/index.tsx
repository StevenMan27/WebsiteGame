import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { GameShell } from '../../app/components/GameShell';
import { useSound } from '../../engine/useSound';
import { sanitizeUserText } from '../../engine/security';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { meta } from './meta';
import {
  CATEGORY_META,
  ELEMENTS,
  ELEMENT_CATEGORIES,
  ELEMENT_MAP,
  type ElementCategory,
} from './data';
import {
  combineElements,
  countCraftableNew,
  createInitialState,
  filterDiscoveredElements,
  findSmartHint,
  makeRecipeKey,
  validateSavedState,
  type SavedAlchemyState,
  type SmartHint,
} from './logic';
import { ElementTile } from './ElementTile';
import { WorkbenchPanel, type CombineFeedback } from './WorkbenchPanel';

const STATE_KEY = 'state_static-alchemy-lab';

export default function StaticAlchemyLab() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [saved, setSaved, clearSaved] = useStorageState<SavedAlchemyState>(
    STATE_KEY,
    createInitialState(),
    validateSavedState,
  );
  const [slotA, setSlotA] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ElementCategory | 'all'>('all');
  const [activeHint, setActiveHint] = useState<SmartHint | null>(null);
  const [feedback, setFeedback] = useState<CombineFeedback | null>(null);
  const [lastNewIds, setLastNewIds] = useState<readonly string[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);
  const resetTimerRef = useRef<number | null>(null);
  const stampRef = useRef(0);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const discoveredSet = useMemo(() => new Set(saved.discovered), [saved.discovered]);
  const totalCount = ELEMENTS.length;
  const discoveredCount = saved.discovered.length;
  const progressPct = Math.round((discoveredCount / totalCount) * 100);
  const craftableCount = useMemo(() => countCraftableNew(discoveredSet), [discoveredSet]);
  const filteredElements = useMemo(
    () => filterDiscoveredElements(saved.discovered, query, category),
    [saved.discovered, query, category],
  );

  const performCombine = useCallback(
    (a: string, b: string) => {
      const outputs = combineElements(a, b);
      stampRef.current += 1;
      const stamp = stampRef.current;

      if (outputs.length === 0) {
        sound.error();
        setFeedback({ kind: 'fail', a, b, outputs: [], stamp });
        setLastNewIds([]);
        setSaved((prev) => ({ ...prev, attempts: prev.attempts + 1 }));
        return;
      }

      const fresh = outputs.filter((id) => !discoveredSet.has(id));
      const isNew = fresh.length > 0;
      if (isNew) {
        const nextTotal = discoveredSet.size + fresh.length;
        if (nextTotal === totalCount || nextTotal % 25 === 0) sound.milestone();
        else sound.success();
        updateBestScore(meta.slug, nextTotal, {
          mode: 'higher',
          label: `${nextTotal}/${totalCount}`,
        });
        setLastNewIds(fresh);
        if (activeHint && makeRecipeKey(activeHint.a, activeHint.b) === makeRecipeKey(a, b)) {
          setActiveHint(null);
        }
      } else {
        sound.click();
        setLastNewIds([]);
      }

      setFeedback({ kind: isNew ? 'new' : 'repeat', a, b, outputs, stamp });
      setSaved((prev) => {
        const nextSet = new Set(prev.discovered);
        for (const out of outputs) nextSet.add(out);
        const nextRecent = [{ a, b, outputs, at: Date.now() }, ...prev.recent].slice(0, 20);
        return {
          ...prev,
          discovered: Array.from(nextSet),
          attempts: prev.attempts + 1,
          recent: nextRecent,
        };
      });
    },
    [activeHint, discoveredSet, setSaved, sound, totalCount],
  );

  const handleSelectElement = useCallback(
    (id: string) => {
      if (!slotA) {
        sound.click();
        setSlotA(id);
        return;
      }
      const first = slotA;
      setSlotA(null);
      performCombine(first, id);
    },
    [performCombine, slotA, sound],
  );

  const handleDropElement = useCallback(
    (id: string) => {
      if (!ELEMENT_MAP.has(id) || !discoveredSet.has(id)) return;
      handleSelectElement(id);
    },
    [discoveredSet, handleSelectElement],
  );

  const handleHint = useCallback(() => {
    const skipKey = activeHint ? makeRecipeKey(activeHint.a, activeHint.b) : undefined;
    const hint = findSmartHint(discoveredSet, undefined, skipKey);
    sound.click();
    setActiveHint(hint);
    if (hint) {
      setSaved((prev) => ({ ...prev, hintsUsed: prev.hintsUsed + 1 }));
    }
  }, [activeHint, discoveredSet, setSaved, sound]);

  const handleReset = useCallback(() => {
    if (!confirmReset) {
      setConfirmReset(true);
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = window.setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    setConfirmReset(false);
    clearSaved();
    setSaved(createInitialState());
    setSlotA(null);
    setActiveHint(null);
    setFeedback(null);
    setLastNewIds([]);
    sound.click();
  }, [clearSaved, confirmReset, setSaved, sound]);

  const hud = (
    <>
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] font-bold">
        {discoveredCount}/{totalCount}
      </span>
      <span className="hidden sm:inline px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] font-semibold">
        {progressPct}%
      </span>
      <span className="hidden md:inline px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
        Coba {saved.attempts}
      </span>
    </>
  );

  return (
    <GameShell meta={meta} hud={hud} onReset={handleReset}>
      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5 items-start">
        <WorkbenchPanel
          slotA={slotA}
          discoveredCount={discoveredCount}
          totalCount={totalCount}
          craftableCount={craftableCount}
          activeHint={activeHint}
          feedback={feedback}
          recent={saved.recent}
          confirmReset={confirmReset}
          reducedMotion={reducedMotion}
          onClearSlotA={() => setSlotA(null)}
          onDropElement={handleDropElement}
          onHint={handleHint}
          onCombinePair={performCombine}
        />

        <section aria-label="Koleksi Elemen" className="tactile-card p-4 flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-base font-bold">Koleksi ({filteredElements.length})</h2>
            <input
              type="search"
              value={query}
              maxLength={40}
              onChange={(e) => setQuery(sanitizeUserText(e.target.value, 40))}
              placeholder="Cari elemen..."
              aria-label="Cari elemen yang sudah ditemukan"
              className="min-h-[44px] touch-manipulation sm:w-64 px-3 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-sm text-[var(--text-primary)]"
            />
          </div>

          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
            role="tablist"
            aria-label="Filter kategori elemen"
          >
            <button
              type="button"
              role="tab"
              aria-selected={category === 'all'}
              onClick={() => setCategory('all')}
              className={`tactile-btn-flat min-h-[44px] touch-manipulation px-3 text-xs font-bold whitespace-nowrap ${
                category === 'all'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
              }`}
            >
              Semua ({discoveredCount})
            </button>
            {ELEMENT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                onClick={() => setCategory(cat)}
                className={`tactile-btn-flat min-h-[44px] touch-manipulation px-3 text-xs font-bold whitespace-nowrap ${
                  category === cat
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {CATEGORY_META[cat].label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 max-h-[540px] overflow-y-auto pr-1">
            {filteredElements.map((el) => (
              <ElementTile
                key={el.id}
                element={el}
                compact
                selected={slotA === el.id}
                hinted={activeHint?.a === el.id || activeHint?.b === el.id}
                isNew={lastNewIds.includes(el.id)}
                onSelect={handleSelectElement}
              />
            ))}
            {filteredElements.length === 0 && (
              <p className="col-span-full text-center text-sm text-[var(--text-secondary)] py-8">
                Tidak ada elemen yang cocok dengan filter ini.
              </p>
            )}
          </div>
        </section>
      </div>
    </GameShell>
  );
}
