import { clampFinite, isRecord } from '../../engine/security';
import { CARDS, createStarterDeck, getCardDef, resolveCardStats } from './cards';
import { RELICS, getRelicDef } from './relics';
import type { SpireEnemyDef } from './enemies';

export const SAVE_SCHEMA_VERSION = 1;

export interface DeckCard {
  id: string;
  upgraded: boolean;
}

export interface CombatCard extends DeckCard {
  uid: number;
}

export interface SpireSaveState {
  seed: number;
  ascension: number; // 1..10
  bestAscension: number;
  act: 1 | 2 | 3;
  nodeId: string | null;
  visitedNodeIds: string[];
  hp: number;
  maxHp: number;
  gold: number;
  deck: DeckCard[];
  relics: string[];
  discoveredCards: string[];
}

export interface BattleState {
  enemyDef: SpireEnemyDef;
  enemyHp: number;
  enemyMaxHp: number;
  enemyBlock: number;
  enemyStrength: number;
  enemyVuln: number;
  enemyWeak: number;
  enemyPoison: number;
  intentIdx: number;
  playerBlock: number;
  playerStrength: number;
  playerVuln: number;
  playerWeak: number;
  energy: number;
  maxEnergy: number;
  drawPile: CombatCard[];
  hand: CombatCard[];
  discardPile: CombatCard[];
  exhaustPile: CombatCard[];
  nextUid: number;
  turn: number;
  lastMsg: string;
}

export function shuffleCards<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j] as T;
    arr[j] = tmp as T;
  }
  return arr;
}

export function createInitialSpireSave(ascension = 1, seed: number = Date.now() & 0x7fffffff): SpireSaveState {
  const safeAsc = Math.max(1, Math.min(10, Math.round(ascension)));
  const maxHp = Math.max(52, 82 - (safeAsc - 1) * 2);
  const deck = createStarterDeck();
  return {
    seed,
    ascension: safeAsc,
    bestAscension: 0,
    act: 1,
    nodeId: null,
    visitedNodeIds: [],
    hp: maxHp,
    maxHp,
    gold: 95,
    deck,
    relics: ['r01'],
    discoveredCards: Array.from(new Set(deck.map((c) => c.id))),
  };
}

function drawFromPiles(state: BattleState, count: number): void {
  for (let i = 0; i < count; i += 1) {
    if (state.hand.length >= 9) break;
    if (state.drawPile.length === 0) {
      if (state.discardPile.length === 0) break;
      state.drawPile = shuffleCards(state.discardPile);
      state.discardPile = [];
    }
    const card = state.drawPile.pop();
    if (card) state.hand.push(card);
  }
}

export function startBattle(save: SpireSaveState, enemyDef: SpireEnemyDef): BattleState {
  const ascHpScale = 1 + (save.ascension - 1) * 0.08;
  const maxHp = Math.round(enemyDef.hp * ascHpScale);
  let startBlock = 0;
  let startStrength = 0;
  let startEnergy = 0;
  let drawTurn1 = 0;
  let poisonTurn1 = 0;
  for (const rid of save.relics) {
    const r = getRelicDef(rid);
    if (!r) continue;
    startBlock += r.startBlock ?? 0;
    startStrength += r.startStrength ?? 0;
    startEnergy += r.startEnergy ?? 0;
    drawTurn1 += r.drawTurn1 ?? 0;
    poisonTurn1 += r.poisonTurn1 ?? 0;
  }

  let uid = 1;
  const drawPile = shuffleCards(save.deck.map((c) => ({ ...c, uid: uid++ })));
  const battle: BattleState = {
    enemyDef,
    enemyHp: maxHp,
    enemyMaxHp: maxHp,
    enemyBlock: 0,
    enemyStrength: save.ascension >= 6 ? 1 : 0,
    enemyVuln: 0,
    enemyWeak: 0,
    enemyPoison: poisonTurn1,
    intentIdx: 0,
    playerBlock: startBlock,
    playerStrength: startStrength,
    playerVuln: 0,
    playerWeak: 0,
    energy: 3 + startEnergy,
    maxEnergy: 3,
    drawPile,
    hand: [],
    discardPile: [],
    exhaustPile: [],
    nextUid: uid,
    turn: 1,
    lastMsg: `${enemyDef.name} menghalangi jalan!`,
  };
  drawFromPiles(battle, 5 + drawTurn1);
  return battle;
}

export function playCombatCard(
  save: SpireSaveState,
  battle: BattleState,
  cardUid: number,
): { nextSave: SpireSaveState; nextBattle: BattleState; ok: boolean; won: boolean } {
  const idx = battle.hand.findIndex((c) => c.uid === cardUid);
  const card = battle.hand[idx];
  if (!card) return { nextSave: save, nextBattle: battle, ok: false, won: false };

  const def = resolveCardStats(getCardDef(card.id), card.upgraded);
  if (battle.energy < def.cost) return { nextSave: save, nextBattle: battle, ok: false, won: false };

  const next: BattleState = {
    ...battle,
    hand: battle.hand.filter((c) => c.uid !== cardUid),
    drawPile: [...battle.drawPile],
    discardPile: [...battle.discardPile],
    exhaustPile: [...battle.exhaustPile],
    energy: battle.energy - def.cost,
  };
  let nextHp = save.hp;

  if (def.dmg) {
    const hits = def.hits ?? 1;
    let total = 0;
    for (let h = 0; h < hits; h += 1) {
      let val = def.dmg + next.playerStrength;
      if (next.playerWeak > 0) val *= 0.75;
      if (next.enemyVuln > 0) val *= 1.5;
      const dmg = Math.max(1, Math.round(val));
      const blocked = Math.min(next.enemyBlock, dmg);
      next.enemyBlock -= blocked;
      const hpDmg = dmg - blocked;
      next.enemyHp = Math.max(0, next.enemyHp - hpDmg);
      total += dmg;
    }
    next.lastMsg = `${def.name} memberi ${total} damage!`;
  }
  if (def.block) { next.playerBlock += def.block; next.lastMsg = `${def.name}: +${def.block} Block.`; }
  if (def.energy) next.energy += def.energy;
  if (def.strength) next.playerStrength += def.strength;
  if (def.vuln) next.enemyVuln += def.vuln;
  if (def.weak) next.enemyWeak += def.weak;
  if (def.poison) next.enemyPoison += def.poison;
  if (def.heal) nextHp = Math.min(save.maxHp, nextHp + def.heal);
  if (def.draw) drawFromPiles(next, def.draw);

  if (def.exhaust || def.kind === 'power') next.exhaustPile.push(card);
  else next.discardPile.push(card);

  return { nextSave: { ...save, hp: nextHp }, nextBattle: next, ok: true, won: next.enemyHp <= 0 };
}

export function endPlayerTurn(
  save: SpireSaveState,
  battle: BattleState,
): { nextSave: SpireSaveState; nextBattle: BattleState; won: boolean; lost: boolean; tookDmg: number } {
  const next: BattleState = {
    ...battle,
    hand: [],
    drawPile: [...battle.drawPile],
    discardPile: [...battle.discardPile],
    exhaustPile: [...battle.exhaustPile],
  };

  // Exhaust ethereal cards remaining in hand; discard others.
  for (const c of battle.hand) {
    const def = getCardDef(c.id);
    if (def.ethereal) next.exhaustPile.push(c);
    else next.discardPile.push(c);
  }

  // Poison tick on enemy
  if (next.enemyPoison > 0) {
    next.enemyHp = Math.max(0, next.enemyHp - next.enemyPoison);
    next.enemyPoison = Math.max(0, next.enemyPoison - 1);
  }
  if (next.enemyHp <= 0) {
    return { nextSave: save, nextBattle: next, won: true, lost: false, tookDmg: 0 };
  }

  // Enemy acts according to visible intent
  const intents = next.enemyDef.intents;
  const intent = intents[next.intentIdx % intents.length];
  let tookDmg = 0;
  let nextHp = save.hp;
  next.enemyBlock = 0;
  if (intent) {
    if (intent.type === 'attack') {
      let val = intent.value + next.enemyStrength + Math.floor((save.ascension - 1) * 0.6);
      if (next.enemyWeak > 0) val *= 0.75;
      if (next.playerVuln > 0) val *= 1.5;
      const raw = Math.max(1, Math.round(val));
      const blocked = Math.min(next.playerBlock, raw);
      tookDmg = raw - blocked;
      nextHp = Math.max(0, nextHp - tookDmg);
      next.lastMsg = `${next.enemyDef.name}: ${intent.label} (${tookDmg > 0 ? `-${tookDmg} HP` : 'Tertangkis!'})`;
    } else if (intent.type === 'defend') {
      next.enemyBlock += intent.value;
      next.lastMsg = `${next.enemyDef.name} menambah ${intent.value} Block.`;
    } else if (intent.type === 'buff') {
      next.enemyStrength += intent.value;
      next.lastMsg = `${next.enemyDef.name} memperoleh +${intent.value} Strength.`;
    } else if (intent.type === 'debuff') {
      if (intent.label.startsWith('Vuln')) next.playerVuln += intent.value;
      else next.playerWeak += intent.value;
      next.lastMsg = `${next.enemyDef.name} memberi ${intent.label}!`;
    }
  }

  if (nextHp <= 0) {
    return { nextSave: { ...save, hp: 0 }, nextBattle: next, won: false, lost: true, tookDmg };
  }

  next.intentIdx = (next.intentIdx + 1) % Math.max(1, intents.length);
  next.playerBlock = 0;
  next.playerVuln = Math.max(0, next.playerVuln - 1);
  next.playerWeak = Math.max(0, next.playerWeak - 1);
  next.enemyVuln = Math.max(0, next.enemyVuln - 1);
  next.enemyWeak = Math.max(0, next.enemyWeak - 1);
  next.energy = next.maxEnergy;
  next.turn += 1;
  drawFromPiles(next, 5);
  return { nextSave: { ...save, hp: nextHp }, nextBattle: next, won: false, lost: false, tookDmg };
}

export function validateSpireSave(raw: unknown): SpireSaveState | null {
  if (!isRecord(raw)) return null;
  const validCards = new Set(CARDS.map((c) => c.id));
  const validRelics = new Set(RELICS.map((r) => r.id));
  const rawDeck = Array.isArray(raw['deck'])
    ? raw['deck'].filter((item): item is DeckCard => isRecord(item) && typeof item['id'] === 'string' && validCards.has(item['id'])).map((c) => ({ id: c.id, upgraded: Boolean(c.upgraded) }))
    : createStarterDeck();
  const actRaw = Math.floor(clampFinite(raw['act'], 1, 3, 1));
  const maxHp = Math.floor(clampFinite(raw['maxHp'], 30, 300, 82));
  return {
    seed: Math.floor(clampFinite(raw['seed'], 0, 0x7fffffff, 65_2026)),
    ascension: Math.floor(clampFinite(raw['ascension'], 1, 10, 1)),
    bestAscension: Math.floor(clampFinite(raw['bestAscension'], 0, 10, 0)),
    act: actRaw === 3 ? 3 : actRaw === 2 ? 2 : 1,
    nodeId: typeof raw['nodeId'] === 'string' ? raw['nodeId'].slice(0, 24) : null,
    visitedNodeIds: Array.isArray(raw['visitedNodeIds']) ? raw['visitedNodeIds'].filter((id): id is string => typeof id === 'string' && id.length <= 24).slice(0, 60) : [],
    hp: Math.floor(clampFinite(raw['hp'], 1, maxHp, maxHp)),
    maxHp,
    gold: Math.floor(clampFinite(raw['gold'], 0, 99_999, 95)),
    deck: rawDeck.length > 0 ? rawDeck.slice(0, 80) : createStarterDeck(),
    relics: Array.isArray(raw['relics']) ? Array.from(new Set(raw['relics'].filter((id): id is string => typeof id === 'string' && validRelics.has(id)))) : ['r01'],
    discoveredCards: Array.isArray(raw['discoveredCards']) ? Array.from(new Set(raw['discoveredCards'].filter((id): id is string => typeof id === 'string' && validCards.has(id)))) : [],
  };
}
