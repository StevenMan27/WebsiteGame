import { useCallback, useMemo, useState } from 'react';
import { GameShell } from '../../app/components/GameShell';
import type { SaveSlotBridge } from '../../app/components/SaveSlotModal';
import { estimateSaveBytes, exportSaveCode, importSaveCode } from '../../engine/saveManager';
import { useSound } from '../../engine/useSound';
import { readStorageJson, removeStorageKey, updateBestScore, writeStorageJson } from '../../engine/useStorage';
import { meta } from './meta';
import { CARDS, getCardDef, resolveCardStats, type CardDef } from './cards';
import { RELICS, getRelicDef } from './relics';
import { pickSpireEnemy } from './enemies';
import { NODE_LABELS, generateFullSpireMap, type SpireNode } from './mapGen';
import {
  SAVE_SCHEMA_VERSION, createInitialSpireSave, endPlayerTurn, playCombatCard,
  shuffleCards, startBattle, validateSpireSave, type BattleState, type SpireSaveState,
} from './battleEngine';
import { SpireBattleView } from './SpireBattleView';

const SAVE_KEY = 'save_arcane-deckbuilder-spire';
type ViewMode = 'map' | 'battle' | 'reward' | 'campfire' | 'shop' | 'event' | 'victory' | 'defeat' | 'compendium';

function pickRewards(count: number): CardDef[] {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  return shuffleCards(pool).slice(0, count);
}

export default function ArcaneDeckbuilderSpire() {
  const sound = useSound();
  const [save, setSave] = useState<SpireSaveState>(() =>
    readStorageJson<SpireSaveState | null>(SAVE_KEY, null, validateSpireSave) ?? createInitialSpireSave(),
  );
  const [view, setView] = useState<ViewMode>('map');
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [rewards, setRewards] = useState<CardDef[]>([]);
  const [shopCards, setShopCards] = useState<CardDef[]>([]);
  const [shopRelicId, setShopRelicId] = useState<string | null>(null);
  const [msg, setMsg] = useState('Pilih node awal di Act 1 untuk memulai pendakian.');
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(() => Date.now());

  const persist = useCallback((next: SpireSaveState) => {
    setSave(next);
    writeStorageJson(SAVE_KEY, next);
    setLastSavedAt(Date.now());
  }, []);

  const allNodes = useMemo(() => generateFullSpireMap(save.seed), [save.seed]);
  const actNodes = useMemo(() => allNodes.filter((n) => n.act === save.act), [allNodes, save.act]);
  const currentNode = useMemo(() => allNodes.find((n) => n.id === save.nodeId) ?? null, [allNodes, save.nodeId]);
  const selectableIds = useMemo(() => {
    if (!currentNode || currentNode.kind === 'boss') {
      return new Set(actNodes.filter((n) => n.row === 0).map((n) => n.id));
    }
    return new Set(currentNode.nextIds);
  }, [actNodes, currentNode]);

  const enterNode = useCallback((node: SpireNode) => {
    const moved: SpireSaveState = { ...save, nodeId: node.id, visitedNodeIds: [...save.visitedNodeIds, node.id] };
    persist(moved);
    sound.click();

    if (node.kind === 'enemy' || node.kind === 'elite' || node.kind === 'boss') {
      const def = pickSpireEnemy(node.act, node.kind === 'enemy' ? 'normal' : node.kind);
      setBattle(startBattle(moved, def)); setView('battle'); return;
    }
    if (node.kind === 'campfire') { setView('campfire'); return; }
    if (node.kind === 'shop') {
      setShopCards(pickRewards(3));
      const unowned = RELICS.filter((r) => !moved.relics.includes(r.id));
      setShopRelicId(unowned[Math.floor(Math.random() * unowned.length)]?.id ?? null);
      setView('shop');
      return;
    }
    // Event node
    const gainGold = 35;
    const heal = 8;
    persist({ ...moved, gold: moved.gold + gainGold, hp: Math.min(moved.maxHp, moved.hp + heal) });
    setMsg(`Event: Kuil Kuno memberi +${gainGold} Emas & +${heal} HP.`);
    setView('map');
    sound.success();
  }, [persist, save, sound]);

  const finishBattleWin = useCallback((afterSave: SpireSaveState, wasBoss: boolean) => {
    let healWin = 0;
    let goldWin = wasBoss ? 90 : 32;
    for (const rid of afterSave.relics) {
      const r = getRelicDef(rid);
      if (r) { healWin += r.healOnWin ?? 0; goldWin += r.goldBonus ?? 0; }
    }
    const nextHp = Math.min(afterSave.maxHp, afterSave.hp + healWin);
    if (wasBoss && afterSave.act === 3) {
      const bestAsc = Math.max(afterSave.bestAscension, afterSave.ascension);
      persist({ ...afterSave, hp: nextHp, gold: afterSave.gold + goldWin, bestAscension: bestAsc });
      updateBestScore(meta.slug, bestAsc, { mode: 'higher', label: `Asc ${bestAsc}` });
      sound.milestone();
      setBattle(null);
      setView('victory');
      return;
    }
    if (wasBoss) {
      const nextAct: 2 | 3 = afterSave.act === 1 ? 2 : 3;
      const unowned = RELICS.filter((r) => !afterSave.relics.includes(r.id));
      const giftRelic = unowned[0]?.id;
      const relics = giftRelic ? [...afterSave.relics, giftRelic] : afterSave.relics;
      persist({ ...afterSave, act: nextAct, nodeId: null, hp: afterSave.maxHp, gold: afterSave.gold + goldWin, relics });
      setMsg(`Act ${afterSave.act} selesai! Memasuki Act ${nextAct}${giftRelic ? ` (+Relik ${getRelicDef(giftRelic)?.name ?? ''})` : ''}.`);
    } else {
      persist({ ...afterSave, hp: nextHp, gold: afterSave.gold + goldWin });
    }
    setRewards(pickRewards(3));
    setBattle(null);
    setView('reward');
    sound.milestone();
  }, [persist, sound]);

  const handlePlayCard = useCallback((uid: number) => {
    if (!battle) return;
    const res = playCombatCard(save, battle, uid);
    if (!res.ok) return;
    sound.click();
    setSave(res.nextSave);
    if (res.won) { finishBattleWin(res.nextSave, battle.enemyDef.tier === 'boss'); return; }
    setBattle(res.nextBattle);
  }, [battle, finishBattleWin, save, sound]);

  const handleEndTurn = useCallback(() => {
    if (!battle) return;
    const res = endPlayerTurn(save, battle);
    if (res.tookDmg > 0) sound.error();
    setSave(res.nextSave);
    if (res.won) { finishBattleWin(res.nextSave, battle.enemyDef.tier === 'boss'); return; }
    if (res.lost) { setBattle(null); setView('defeat'); sound.error(); return; }
    setBattle(res.nextBattle);
  }, [battle, finishBattleWin, save, sound]);

  const pickRewardCard = useCallback((card: CardDef | null) => {
    if (card) {
      const next: SpireSaveState = {
        ...save,
        deck: [...save.deck, { id: card.id, upgraded: false }],
        discoveredCards: Array.from(new Set([...save.discoveredCards, card.id])),
      };
      persist(next);
      setMsg(`${card.name} ditambahkan ke dek.`);
      sound.success();
    }
    setView('map');
  }, [persist, save, sound]);

  const handleReset = useCallback((asc = 1) => {
    const fresh = { ...createInitialSpireSave(asc), bestAscension: save.bestAscension, discoveredCards: save.discoveredCards };
    removeStorageKey(SAVE_KEY);
    persist(fresh);
    setBattle(null);
    setView('map');
    setMsg(`Pendakian baru Ascension ${asc} dimulai!`);
    sound.click();
  }, [persist, save.bestAscension, save.discoveredCards, sound]);

  const saveBridge = useMemo<SaveSlotBridge>(() => ({
    schemaVersion: SAVE_SCHEMA_VERSION,
    lastSavedAt,
    byteSize: estimateSaveBytes(meta.slug, SAVE_SCHEMA_VERSION, save),
    exportCode: () => exportSaveCode(meta.slug, SAVE_SCHEMA_VERSION, save),
    importCode: (code: string) => {
      const res = importSaveCode(code, meta.slug, SAVE_SCHEMA_VERSION, validateSpireSave);
      if (!res.ok) return { ok: false, error: res.reason };
      persist(res.data); setBattle(null); setView('map');
      return { ok: true };
    },
    resetSave: () => handleReset(save.ascension),
  }), [handleReset, lastSavedAt, persist, save]);

  const hud = (
    <>
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] font-bold">Act {save.act}/3</span>
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#FEE2E2] text-[#7F1D1D] font-bold">HP {save.hp}/{save.maxHp}</span>
      <span className="hidden sm:inline px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#FEF3C7] text-[#92400E] font-bold">{save.gold}g</span>
    </>
  );

  return (
    <GameShell meta={meta} hud={hud} saveBridge={saveBridge} onReset={() => handleReset(save.ascension)}>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono font-bold px-2.5 py-1 rounded bg-[var(--bg-subtle)] border border-[var(--border-strong)]">Asc {save.ascension} | Dek {save.deck.length} | Relik {save.relics.length}</span>
            <button type="button" onClick={() => setView(view === 'compendium' ? (battle ? 'battle' : 'map') : 'compendium')} className="tactile-btn-flat min-h-[44px] touch-manipulation px-3 bg-[var(--bg-subtle)] font-bold">
              {view === 'compendium' ? 'Tutup Compendium' : `Compendium (${save.discoveredCards.length}/${CARDS.length})`}
            </button>
          </div>
          <span role="status" aria-live="polite" className="font-semibold text-[var(--text-secondary)]">{msg}</span>
        </div>

        {view === 'compendium' && (
          <div className="tactile-card p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[540px] overflow-y-auto">
            {CARDS.map((c) => {
              const seen = save.discoveredCards.includes(c.id);
              return (
                <div key={c.id} className={`rounded-[8px] border border-[var(--border-strong)] p-2 text-xs ${seen ? 'bg-[var(--bg-surface)]' : 'bg-[var(--bg-subtle)] opacity-55'}`}>
                  <div className="font-bold flex justify-between"><span>{seen ? c.name : '???'}</span><span className="font-mono">{c.cost}</span></div>
                  <div className="text-[10px] font-mono uppercase text-[var(--text-secondary)]">{c.kind} - {c.rarity}</div>
                </div>
              );
            })}
          </div>
        )}

        {view === 'map' && (
          <div className="tactile-card p-4 flex flex-col gap-3">
            <h2 className="text-base font-bold">Peta Act {save.act}: Pilih Node Berikutnya</h2>
            {[0, 1, 2, 3, 4, 5, 6].map((row) => {
              const nodes = actNodes.filter((n) => n.row === row);
              return (
                <div key={row} className="flex items-center justify-center gap-2.5">
                  {nodes.map((node) => {
                    const active = selectableIds.has(node.id);
                    const visited = save.visitedNodeIds.includes(node.id);
                    const info = NODE_LABELS[node.kind];
                    return (
                      <button key={node.id} type="button" disabled={!active} onClick={() => enterNode(node)} style={active ? { borderColor: info.color } : undefined} className={`tactile-btn-flat min-h-[44px] min-w-[96px] touch-manipulation px-3 text-xs font-bold ${active ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] border' : visited ? 'bg-[#DCFCE7] text-[#14532D] opacity-70' : 'bg-[var(--bg-subtle)] opacity-45'}`}>
                        {info.label}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}

        {view === 'battle' && battle && (
          <SpireBattleView battle={battle} playerHp={save.hp} playerMaxHp={save.maxHp} onPlayCard={handlePlayCard} onEndTurn={handleEndTurn} />
        )}

        {view === 'reward' && (
          <div className="tactile-card p-5 flex flex-col gap-3 items-center">
            <h2 className="text-lg font-bold">Pilih 1 Kartu Hadiah</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
              {rewards.map((c) => (
                <button key={c.id} type="button" onClick={() => pickRewardCard(c)} className="tactile-btn-flat min-h-[44px] touch-manipulation p-3 bg-[var(--bg-subtle)] text-left text-xs">
                  <div className="font-bold flex justify-between"><span>{c.name}</span><span className="font-mono">{c.cost} En</span></div>
                  <div className="text-[11px] font-mono text-[var(--text-secondary)] mt-1">{c.dmg ? `${c.dmg} DMG ` : ''}{c.block ? `+${c.block} Blk ` : ''}{c.poison ? `${c.poison} Psn ` : ''}{c.draw ? `Draw ${c.draw}` : ''}</div>
                </button>
              ))}
            </div>
            <button type="button" onClick={() => pickRewardCard(null)} className="tactile-btn-flat min-h-[44px] touch-manipulation px-4 bg-[var(--bg-surface)] text-xs font-bold">Lewati</button>
          </div>
        )}

        {view === 'campfire' && (
          <div className="tactile-card p-5 flex flex-col gap-3 items-center text-center">
            <h2 className="text-lg font-bold">Api Unggun</h2>
            <div className="flex flex-wrap gap-2 justify-center">
              <button type="button" onClick={() => { persist({ ...save, hp: Math.min(save.maxHp, save.hp + Math.round(save.maxHp * 0.35)) }); setMsg('Istirahat memulihkan 35% HP.'); setView('map'); sound.success(); }} className="tactile-btn min-h-[44px] touch-manipulation px-5 bg-[#16A34A] text-white text-xs font-bold">Istirahat (+35% HP)</button>
              <button type="button" onClick={() => {
                const idx = save.deck.findIndex((c) => !c.upgraded);
                if (idx >= 0) {
                  const deck = save.deck.map((c, i) => (i === idx ? { ...c, upgraded: true } : c));
                  persist({ ...save, deck });
                  setMsg(`Upgrade: ${resolveCardStats(getCardDef(deck[idx]?.id ?? 'c01'), true).name}!`);
                }
                setView('map'); sound.milestone();
              }} className="tactile-btn min-h-[44px] touch-manipulation px-5 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold">Upgrade 1 Kartu</button>
            </div>
          </div>
        )}

        {view === 'shop' && (
          <div className="tactile-card p-5 flex flex-col gap-3">
            <div className="flex justify-between items-center"><h2 className="text-lg font-bold">Toko Menara</h2><button type="button" onClick={() => setView('map')} className="tactile-btn-flat min-h-[44px] touch-manipulation px-3 text-xs font-bold bg-[var(--bg-subtle)]">Keluar</button></div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {shopCards.map((c) => (
                <button key={c.id} type="button" disabled={save.gold < 45} onClick={() => { persist({ ...save, gold: save.gold - 45, deck: [...save.deck, { id: c.id, upgraded: false }], discoveredCards: Array.from(new Set([...save.discoveredCards, c.id])) }); setShopCards((p) => p.filter((x) => x.id !== c.id)); sound.success(); }} className="tactile-btn-flat min-h-[44px] touch-manipulation p-3 bg-[var(--bg-subtle)] text-left text-xs disabled:opacity-40">
                  <div className="font-bold">{c.name} - 45g</div><div className="font-mono text-[10px]">{c.kind} - {c.cost} En</div>
                </button>
              ))}
            </div>
            {shopRelicId && (
              <button type="button" disabled={save.gold < 95} onClick={() => { persist({ ...save, gold: save.gold - 95, relics: [...save.relics, shopRelicId] }); setShopRelicId(null); sound.milestone(); }} className="tactile-btn-flat min-h-[44px] touch-manipulation p-3 bg-[#FEF3C7] text-[#92400E] text-xs font-bold disabled:opacity-40">
                Beli Relik: {getRelicDef(shopRelicId)?.name} ({getRelicDef(shopRelicId)?.desc}) - 95g
              </button>
            )}
          </div>
        )}

        {(view === 'victory' || view === 'defeat') && (
          <div className="tactile-card p-6 text-center flex flex-col items-center gap-3">
            <h2 className="text-2xl font-bold">{view === 'victory' ? `VICTORY! Ascension ${save.ascension} Selesai` : 'Pendakian Gugur'}</h2>
            <p className="text-sm text-[var(--text-secondary)]">Best Ascension: <strong className="font-mono">{save.bestAscension}</strong></p>
            <button type="button" onClick={() => handleReset(view === 'victory' ? Math.min(10, save.ascension + 1) : save.ascension)} className="tactile-btn min-h-[44px] touch-manipulation px-5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-bold">
              {view === 'victory' ? `Lanjut Ascension ${Math.min(10, save.ascension + 1)}` : 'Coba Lagi'}
            </button>
          </div>
        )}
      </div>
    </GameShell>
  );
}
