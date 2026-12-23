import { getCardDef, resolveCardStats } from './cards';
import type { BattleState } from './battleEngine';

interface SpireBattleViewProps {
  battle: BattleState;
  playerHp: number;
  playerMaxHp: number;
  onPlayCard: (uid: number) => void;
  onEndTurn: () => void;
}

export function SpireBattleView({
  battle,
  playerHp,
  playerMaxHp,
  onPlayCard,
  onEndTurn,
}: SpireBattleViewProps) {
  const intents = battle.enemyDef.intents;
  const intent = intents[battle.intentIdx % intents.length];
  const ePct = Math.max(0, Math.min(100, (battle.enemyHp / Math.max(1, battle.enemyMaxHp)) * 100));
  const pPct = Math.max(0, Math.min(100, (playerHp / Math.max(1, playerMaxHp)) * 100));

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="tactile-card p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between text-sm font-bold">
            <span>Pemain</span>
            <span className="font-mono text-xs tabular-nums">HP {playerHp}/{playerMaxHp}</span>
          </div>
          <div
            role="progressbar"
            aria-label="HP Pemain"
            aria-valuemin={0}
            aria-valuemax={playerMaxHp}
            aria-valuenow={playerHp}
            aria-valuetext={`HP ${playerHp} dari ${playerMaxHp}`}
            className="h-3 rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] overflow-hidden"
          >
            <div className="h-full bg-[#16A34A] origin-left transition-transform duration-200 ease-[var(--ease-out-expo)] motion-reduce:transition-none" style={{ transform: `scaleX(${pPct / 100})` }} />
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
            <span className="px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] font-bold">Block {battle.playerBlock}</span>
            {battle.playerStrength > 0 && <span className="px-2 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] font-bold">Str +{battle.playerStrength}</span>}
            {battle.playerVuln > 0 && <span className="px-2 py-0.5 rounded bg-[#FEE2E2] text-[#7F1D1D] font-bold">Vuln {battle.playerVuln}</span>}
            {battle.playerWeak > 0 && <span className="px-2 py-0.5 rounded bg-[#E2E8F0] text-[#334155] font-bold">Weak {battle.playerWeak}</span>}
          </div>
        </div>

        <div className="tactile-card p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between text-sm font-bold gap-2">
            <span className="flex items-center gap-2 truncate">
              <span className="w-3.5 h-3.5 rounded-full border border-[var(--border-strong)] shrink-0" style={{ backgroundColor: battle.enemyDef.color }} />
              <span className="truncate">{battle.enemyDef.name}</span>
            </span>
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#FEE2E2] text-[#7F1D1D] shrink-0">
              {intent?.label ?? 'Siap'}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label={`HP ${battle.enemyDef.name}`}
            aria-valuemin={0}
            aria-valuemax={battle.enemyMaxHp}
            aria-valuenow={battle.enemyHp}
            aria-valuetext={`HP ${battle.enemyHp} dari ${battle.enemyMaxHp}`}
            className="h-3 rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] overflow-hidden"
          >
            <div className="h-full bg-[#DC2626] origin-left transition-transform duration-200 ease-[var(--ease-out-expo)] motion-reduce:transition-none" style={{ transform: `scaleX(${ePct / 100})` }} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-1.5 font-mono text-[11px]">
            <span className="tabular-nums font-bold">HP {battle.enemyHp}/{battle.enemyMaxHp}</span>
            <div className="flex flex-wrap gap-1">
              {battle.enemyBlock > 0 && <span className="px-1.5 py-0.5 rounded bg-[#DBEAFE] text-[#1D4ED8] font-bold">Blk {battle.enemyBlock}</span>}
              {battle.enemyStrength > 0 && <span className="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] font-bold">Str +{battle.enemyStrength}</span>}
              {battle.enemyPoison > 0 && <span className="px-1.5 py-0.5 rounded bg-[#DCFCE7] text-[#14532D] font-bold">Psn {battle.enemyPoison}</span>}
              {battle.enemyVuln > 0 && <span className="px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[#7F1D1D] font-bold">Vln {battle.enemyVuln}</span>}
              {battle.enemyWeak > 0 && <span className="px-1.5 py-0.5 rounded bg-[#E2E8F0] text-[#334155] font-bold">Wk {battle.enemyWeak}</span>}
            </div>
          </div>
        </div>
      </div>

      <p role="status" aria-live="polite" className="text-xs font-semibold text-center text-[var(--text-secondary)]">{battle.lastMsg}</p>

      <div className="tactile-card p-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs font-bold tabular-nums">
            <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#FEF08A] text-[#713F12]">
              Energi {battle.energy}/{battle.maxEnergy}
            </span>
            <span className="text-[var(--text-secondary)]">Draw {battle.drawPile.length} | Discard {battle.discardPile.length} | Exhaust {battle.exhaustPile.length}</span>
          </div>
          <button
            type="button"
            onClick={onEndTurn}
            className="tactile-btn min-h-[44px] touch-manipulation px-4 bg-[#EA580C] text-white text-xs font-bold"
          >
            Akhiri Giliran
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {battle.hand.map((c) => {
            const def = resolveCardStats(getCardDef(c.id), c.upgraded);
            const playable = battle.energy >= def.cost;
            const bg = def.kind === 'attack' ? '#FEE2E2' : def.kind === 'skill' ? '#DBEAFE' : '#F3E8FF';
            const ink = def.kind === 'attack' ? '#7F1D1D' : def.kind === 'skill' ? '#1E3A8A' : '#581C87';
            const lines: string[] = [];
            if (def.dmg) lines.push(`${def.dmg}${def.hits ? `x${def.hits}` : ''} DMG`);
            if (def.block) lines.push(`+${def.block} Blk`);
            if (def.poison) lines.push(`${def.poison} Psn`);
            if (def.vuln) lines.push(`${def.vuln} Vln`);
            if (def.weak) lines.push(`${def.weak} Wk`);
            if (def.strength) lines.push(`+${def.strength} Str`);
            if (def.energy) lines.push(`+${def.energy} En`);
            if (def.draw) lines.push(`+${def.draw} Draw`);
            if (def.heal) lines.push(`+${def.heal} HP`);
            if (def.exhaust) lines.push('Exhaust');
            if (def.ethereal) lines.push('Ethereal');

            return (
              <button
                key={c.uid}
                type="button"
                disabled={!playable}
                onClick={() => onPlayCard(c.uid)}
                style={{ backgroundColor: bg, color: ink }}
                className="tactile-btn-flat min-h-[112px] touch-manipulation p-2.5 text-left flex flex-col justify-between disabled:opacity-45 transition-transform duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1"
              >
                <div className="flex items-start justify-between gap-1">
                  <span className="text-xs font-bold leading-tight">{def.name}</span>
                  <span className="w-5 h-5 rounded-full bg-white text-[#0F172A] border border-[#0F172A] font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                    {def.cost}
                  </span>
                </div>
                <div className="text-[11px] font-mono font-semibold leading-snug">
                  {lines.join(' | ')}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
