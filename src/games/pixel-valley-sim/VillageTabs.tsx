import { FISH_LIST, LIVESTOCK, MUSEUM_TOTAL, NPC_QUESTS, SEEDS } from './data';
import { getSeedDef, type FarmSaveState } from './farmEngine';

interface VillageTabsProps {
  tab: 'barn' | 'quest' | 'museum';
  state: FarmSaveState;
  onBuyLivestock: (id: string, cost: number, name: string) => void;
  onClaimQuest: (qid: string, targetItem: string, qty: number, reward: number) => void;
}

const BUY_BTN = 'rounded-[8px] border border-[var(--border-strong)] bg-[#0EA5E9] min-h-[44px] touch-manipulation px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer';
const CLAIM_BTN = 'rounded-[8px] border border-[var(--border-strong)] bg-[#16A34A] disabled:opacity-45 min-h-[44px] touch-manipulation px-2.5 py-1 text-[11px] font-extrabold text-white cursor-pointer shrink-0';

export function VillageTabs({ tab, state, onBuyLivestock, onClaimQuest }: VillageTabsProps) {
  if (tab === 'barn') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {LIVESTOCK.map((lv) => {
          const owned = state.livestock[lv.id] ?? 0;
          return (
            <div key={lv.id} className="rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-3 flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-extrabold">{lv.name} ({owned})</div>
                <div className="text-xs font-semibold text-[var(--text-muted)]">{lv.product}: +{lv.dailyValue}g/hari</div>
              </div>
              <button
                type="button"
                onClick={() => onBuyLivestock(lv.id, lv.cost, lv.name)}
                className={BUY_BTN}
              >
                Beli {lv.cost}g
              </button>
            </div>
          );
        })}
      </div>
    );
  }

  if (tab === 'quest') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {NPC_QUESTS.map((q) => {
          const done = state.completedQuests.includes(q.id);
          const have = state.harvestedCounts[q.targetItem] ?? 0;
          const def = getSeedDef(q.targetItem);
          return (
            <div key={q.id} className="rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">{q.npc}: {q.title}</div>
                <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                  {def?.name ?? q.targetItem} {have}/{q.qty} · Hadiah {q.reward}g
                </div>
              </div>
              <button
                type="button"
                disabled={done || have < q.qty}
                onClick={() => onClaimQuest(q.id, q.targetItem, q.qty, q.reward)}
                className={CLAIM_BTN}
              >
                {done ? 'Selesai' : 'Serahkan'}
              </button>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-3">
      <div className="text-sm font-extrabold mb-2">Museum Desa ({state.museum.length}/{MUSEUM_TOTAL})</div>
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-1.5 text-[11px] font-bold">
        {[...SEEDS, ...FISH_LIST].map((item) => {
          const found = state.museum.includes(item.id);
          return (
            <div
              key={item.id}
              className={`rounded-[6px] border px-2 py-1 truncate ${
                found
                  ? 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]'
              }`}
            >
              {found ? item.name : '???'}
            </div>
          );
        })}
      </div>
    </div>
  );
}
