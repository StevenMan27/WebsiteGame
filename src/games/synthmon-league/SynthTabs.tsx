import { MAX_TEAM_SIZE, type SynthSaveState } from './battleEngine';
import { ELEMENT_META, getSpecies, SPECIES_LIST } from './monsters';
import { MonsterSvg } from './MonsterSvg';
import { CHAMPION_LEAGUE, CORE_TIERS, GYM_LEADERS, type GymLeaderDef } from './worldData';

interface SynthTabsProps {
  tab: 'team' | 'gym' | 'dex';
  save: SynthSaveState;
  onHealAll: () => void;
  onBuyCore: (tier: 1 | 2 | 3) => void;
  onSendToBox: (uid: string) => void;
  onSendToTeam: (uid: string) => void;
  onChallengeGym: (leader: GymLeaderDef) => void;
}

const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:hover:';
const BTN =
  'min-h-[44px] touch-manipulation cursor-pointer transition-transform duration-150 ease-[var(--ease-out-expo)] active:scale-[0.97] disabled:cursor-not-allowed';
const CARD = 'rounded-[12px] border border-[var(--border-strong)]';

export function SynthTabs({
  tab,
  save,
  onHealAll,
  onBuyCore,
  onSendToBox,
  onSendToTeam,
  onChallengeGym,
}: SynthTabsProps) {
  if (tab === 'team') {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-extrabold">Tim Aktif ({save.team.length}/{MAX_TEAM_SIZE})</span>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={onHealAll}
              className={`${BTN} ${HOVER}brightness-110 rounded-[8px] border border-[var(--border-strong)] bg-[#16A34A] px-3 py-1.5 text-xs font-extrabold text-white`}>
              Pusat Medis (Gratis)
            </button>
            {CORE_TIERS.map((c) => (
              <button key={c.tier} type="button" disabled={save.credits < c.cost} onClick={() => onBuyCore(c.tier)}
                className={`${BTN} ${HOVER}brightness-110 rounded-[8px] border border-[var(--border-strong)] bg-[#0EA5E9] disabled:opacity-45 px-2.5 py-1.5 text-xs font-extrabold text-white`}>
                +{c.name} ({c.cost}cr)
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {save.team.map((u) => {
            const sp = getSpecies(u.dexId);
            const el = ELEMENT_META[sp.element];
            const ratio = Math.max(0, Math.min(1, u.hp / Math.max(1, u.maxHp)));
            return (
              <div key={u.uid} className={`${CARD} bg-[var(--surface-card)] p-3 flex flex-col items-center gap-1.5`}>
                <MonsterSvg dexId={u.dexId} size={76} />
                <div className="text-xs font-extrabold">{sp.name} · Lv.{u.level}</div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold" style={{ backgroundColor: el.bg, color: el.color }}>{el.label}</span>
                <div
                  className="w-full h-2 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] overflow-hidden"
                  role="progressbar"
                  aria-label={`HP ${sp.name}`}
                  aria-valuemin={0}
                  aria-valuemax={u.maxHp}
                  aria-valuenow={u.hp}
                >
                  <div
                    className="h-full w-full origin-left bg-[#22C55E] transition-transform duration-300 ease-[var(--ease-out-expo)]"
                    style={{ transform: `scaleX(${ratio})` }}
                  />
                </div>
                <div className="text-[11px] font-bold text-[var(--text-muted)]">HP {u.hp}/{u.maxHp} · XP {u.xp}/{u.level * 32}</div>
                <button type="button" disabled={save.team.length <= 1} onClick={() => onSendToBox(u.uid)}
                  className={`${BTN} ${HOVER}bg-[var(--bg-subtle)] rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] disabled:opacity-40 px-2.5 py-1 text-[11px] font-bold`}>
                  Simpan ke PC
                </button>
              </div>
            );
          })}
        </div>

        <div className={`${CARD} bg-[var(--surface-card)] p-3`}>
          <div className="text-xs font-extrabold mb-2">Kotak PC Cadangan ({save.box.length})</div>
          {save.box.length === 0 ? (
            <div className="text-xs text-[var(--text-muted)]">Belum ada SynthMon di kotak PC.</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {save.box.map((u) => {
                const sp = getSpecies(u.dexId);
                return (
                  <button key={u.uid} type="button" disabled={save.team.length >= MAX_TEAM_SIZE} onClick={() => onSendToTeam(u.uid)}
                    className={`${BTN} ${HOVER}bg-[var(--bg-subtle)] rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] disabled:opacity-50 p-1.5 flex flex-col items-center justify-center`}>
                    <MonsterSvg dexId={u.dexId} size={44} />
                    <span className="text-[10px] font-extrabold truncate w-full text-center">{sp.name}</span>
                    <span className="text-[10px] text-[var(--text-muted)]">Lv.{u.level}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (tab === 'gym') {
    const list = [...GYM_LEADERS, CHAMPION_LEAGUE];
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {list.map((leader) => {
          const isChamp = leader.id === 9;
          const beaten = isChamp ? save.championDefeated : save.badges.includes(leader.id);
          const locked = isChamp && save.badges.length < 8;
          const el = ELEMENT_META[leader.element];
          return (
            <div key={leader.id} className={`${CARD} p-3 flex flex-col gap-2 ${isChamp ? 'bg-[#FEF3C7] text-[#78350F]' : 'bg-[var(--surface-card)]'}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-extrabold">{leader.name}</div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold" style={{ backgroundColor: el.bg, color: el.color }}>{el.label}</span>
              </div>
              <div className="text-xs font-semibold opacity-80">{leader.title} · Lv.{leader.level} · {leader.badge}</div>
              <div className="text-[11px] font-bold">Tim: {leader.teamDexIds.length} SynthMon · +{leader.reward} cr</div>
              <button type="button" disabled={locked} onClick={() => onChallengeGym(leader)}
                className={`${BTN} ${HOVER}brightness-110 rounded-[8px] border border-[var(--border-strong)] bg-[#0F172A] disabled:opacity-45 py-1.5 px-3 text-xs font-extrabold text-white`}>
                {locked ? 'Butuh 8 Lencana' : beaten ? 'Tantang Ulang' : 'Tantang!'}
              </button>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`${CARD} bg-[var(--surface-card)] p-3`}>
      <div className="text-sm font-extrabold mb-2">SynthDex ({save.dexCaught.length}/{SPECIES_LIST.length})</div>
      <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-1.5">
        {SPECIES_LIST.map((sp) => {
          const caught = save.dexCaught.includes(sp.dexId);
          return (
            <div key={sp.dexId} className={`rounded-[8px] border p-1 flex flex-col items-center ${caught ? 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D]' : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]'}`}>
              <MonsterSvg dexId={sp.dexId} size={40} silhouette={!caught} />
              <span className="text-[10px] font-extrabold truncate w-full text-center">#{String(sp.dexId).padStart(2, '0')} {caught ? sp.name : '???'}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
