import { calcCaptureChance, type SynthSaveState, type SynthUnit } from './battleEngine';
import { getSpecies, type MoveDef } from './monsters';
import { MonsterSvg } from './MonsterSvg';
import { CORE_TIERS, type GymLeaderDef } from './worldData';

export interface ActiveBattle {
  kind: 'wild' | 'gym';
  leader?: GymLeaderDef;
  enemies: SynthUnit[];
  activeEnemyIdx: number;
  activePlayerIdx: number;
  bgColor: string;
}

interface SynthBattleViewProps {
  battle: ActiveBattle;
  save: SynthSaveState;
  onMove: (move: MoveDef) => void;
  onThrowCore: (tier: 1 | 2 | 3) => void;
  onFlee: () => void;
}

export function SynthBattleView({ battle, save, onMove, onThrowCore, onFlee }: SynthBattleViewProps) {
  const pUnit = save.team[battle.activePlayerIdx];
  const eUnit = battle.enemies[battle.activeEnemyIdx];
  if (!pUnit || !eUnit) return null;
  const pSp = getSpecies(pUnit.dexId);
  const eSp = getSpecies(eUnit.dexId);

  return (
    <div
      className="rounded-[14px] border-2 border-[var(--border-strong)] p-4 flex flex-col gap-3 text-[#0F172A]"
      style={{ backgroundColor: battle.bgColor }}
    >
      <div className="grid grid-cols-2 gap-3 items-center text-center">
        <div className="rounded-[10px] border-2 border-[#0F172A] bg-white/85 p-3 flex flex-col items-center gap-1">
          <MonsterSvg dexId={pUnit.dexId} size={92} />
          <div className="text-xs font-extrabold">{pSp.name} Lv.{pUnit.level}</div>
          <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
            <div className="h-full bg-[#22C55E]" style={{ width: `${Math.round((pUnit.hp / pUnit.maxHp) * 100)}%` }} />
          </div>
          <div className="text-[11px] font-bold">HP {pUnit.hp}/{pUnit.maxHp}</div>
        </div>
        <div className="rounded-[10px] border-2 border-[#0F172A] bg-white/85 p-3 flex flex-col items-center gap-1">
          <MonsterSvg dexId={eUnit.dexId} size={92} />
          <div className="text-xs font-extrabold">{eSp.name} Lv.{eUnit.level}</div>
          <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
            <div className="h-full bg-[#EF4444]" style={{ width: `${Math.round((eUnit.hp / eUnit.maxHp) * 100)}%` }} />
          </div>
          <div className="text-[11px] font-bold">HP {eUnit.hp}/{eUnit.maxHp}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {pSp.moves.map((m) => (
          <button
            key={m.name}
            type="button"
            onClick={() => onMove(m)}
            className="rounded-[8px] border-2 border-[#0F172A] bg-[#0F172A] py-2 px-2 text-xs font-extrabold text-white cursor-pointer"
          >
            {m.name} ({m.power})
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        {battle.kind === 'wild' && CORE_TIERS.map((c) => (
          <button
            key={c.tier}
            type="button"
            disabled={save.cores[c.tier] <= 0}
            onClick={() => onThrowCore(c.tier)}
            className="rounded-[8px] border-2 border-[#0F172A] bg-[#0284C7] disabled:opacity-45 px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
          >
            {c.name} x{save.cores[c.tier]} ({Math.round(calcCaptureChance(eUnit, c.tier) * 100)}%)
          </button>
        ))}
        <button
          type="button"
          onClick={onFlee}
          className="ml-auto rounded-[8px] border-2 border-[#0F172A] bg-white px-3 py-1.5 text-xs font-extrabold cursor-pointer"
        >
          Kabur
        </button>
      </div>
    </div>
  );
}
