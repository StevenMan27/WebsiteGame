import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { formatUsd } from '../../engine/mathUtils';
import { useSound } from '../../engine/useSound';
import { updateBestScore } from '../../engine/useStorage';
import { ARTWORKS } from './artworks';
import type { Artwork } from './artworks';
import { BOT_PROFILES, collectorTitle, computeBotBids } from './botAi';
import type { BotBidResult, BotId } from './botAi';

const SLUG = 'auction-bluff-duel';
const START_CASH = 100_000;
const TOTAL_ROUNDS = 10;
type GameMode = 'duel' | 'classic';
type Stage = 'menu' | 'bid' | 'gavel' | 'reveal' | 'summary';

function ArtworkFrame({ art }: { art: Artwork }) {
  const [bg, c1, c2] = art.palette;
  const gId = `art-${art.id}`;
  return (
    <div className="mx-auto w-full max-w-[244px] rounded-2xl border border-[#D4A373]/60 bg-gradient-to-br from-[#FEF3C7] via-[#FDE68A] to-[#D97706]/35 p-3 shadow-[0_14px_28px_rgba(15,23,42,0.18)]">
      <div className="overflow-hidden rounded-lg bg-white p-1.5 shadow-inner">
        <svg viewBox="0 0 180 180" className="block w-full rounded-sm" role="img" aria-label={art.title}>
          <defs>
            <linearGradient id={`${gId}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={bg} />
              <stop offset="100%" stopColor={c1} stopOpacity="0.22" />
            </linearGradient>
            <radialGradient id={`${gId}-spot`} cx="0.35" cy="0.25" r="0.85">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.16" />
            </radialGradient>
            <linearGradient id={`${gId}-c1`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={c1} />
              <stop offset="100%" stopColor={c2} />
            </linearGradient>
          </defs>
          <rect width="180" height="180" fill={`url(#${gId}-bg)`} />
          {art.motif === 'grid' && (
            <>
              <rect x="18" y="18" width="68" height="88" rx="4" fill={c1} />
              <rect x="96" y="18" width="66" height="52" rx="4" fill={c2} />
              <rect x="96" y="80" width="66" height="82" rx="4" fill="#F8FAFC" opacity="0.92" />
              <rect x="18" y="116" width="68" height="46" rx="4" fill="#1E293B" />
              <path d="M18 111 H162 M91 18 V162" stroke="#0F172A" strokeOpacity="0.55" strokeWidth="4" />
            </>
          )}
          {art.motif === 'sun' && (
            <>
              <circle cx="90" cy="78" r="56" fill={c2} opacity="0.26" />
              <circle cx="90" cy="78" r="36" fill={c2} />
              <rect x="0" y="116" width="180" height="64" fill={c1} />
              <ellipse cx="90" cy="126" rx="42" ry="4" fill={c2} opacity="0.5" />
              <ellipse cx="90" cy="138" rx="28" ry="2.5" fill={c2} opacity="0.34" />
            </>
          )}
          {art.motif === 'waves' && (
            <>
              {[56, 86, 118, 150].map((y, i) => (
                <path key={y} d={`M0 ${y} C45 ${y - 26} 135 ${y + 22} 180 ${y - 6} V180 H0 Z`} fill={i % 2 === 0 ? c1 : c2} opacity={0.72 + i * 0.08} />
              ))}
            </>
          )}
          {art.motif === 'prism' && (
            <>
              <polygon points="90,20 158,148 22,148" fill={c1} />
              <polygon points="90,20 158,148 90,120" fill={c2} opacity="0.88" />
              <polygon points="90,20 22,148 90,120" fill="#FFFFFF" opacity="0.16" />
              <ellipse cx="90" cy="154" rx="58" ry="5" fill="#0F172A" opacity="0.2" />
            </>
          )}
          {art.motif === 'peak' && (
            <>
              <path d="M-4 156 Q48 86 72 52 Q98 92 142 156 Z" fill={c1} />
              <path d="M46 156 Q102 68 122 36 Q148 82 186 156 Z" fill={c2} />
              <path d="M122 36 L106 66 L124 62 L134 72 Z" fill="#FFFFFF" opacity="0.72" />
              <rect x="0" y="150" width="180" height="30" fill="#0F172A" opacity="0.22" />
            </>
          )}
          {art.motif === 'spiral' && (
            <>
              {[68, 52, 36, 20].map((r, i) => (
                <circle key={r} cx="90" cy="90" r={r} fill="none" stroke={i % 2 === 0 ? c1 : c2} strokeWidth="7.5" strokeOpacity={0.62 + i * 0.1} strokeDasharray={i === 1 ? '44 12' : undefined} />
              ))}
              <circle cx="90" cy="90" r="8" fill={`url(#${gId}-c1)`} />
            </>
          )}
          <rect width="180" height="180" fill={`url(#${gId}-spot)`} />
        </svg>
      </div>
    </div>
  );
}

function pickDeck(): Artwork[] {
  const copy = [...ARTWORKS];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy.slice(0, TOTAL_ROUNDS);
}

export default function AuctionBluffDuel() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [mode, setMode] = useState<GameMode>('duel');
  const [stage, setStage] = useState<Stage>('menu');
  const [deck, setDeck] = useState<Artwork[]>(() => pickDeck());
  const [roundIdx, setRoundIdx] = useState<number>(0);
  const [playerCash, setPlayerCash] = useState<number>(START_CASH);
  const [assetValue, setAssetValue] = useState<number>(0);
  const [botCash, setBotCash] = useState<Record<BotId, number>>({ agresif: START_CASH, konservatif: START_CASH, penggertak: START_CASH });
  const [botAssets, setBotAssets] = useState<Record<BotId, number>>({ agresif: 0, konservatif: 0, penggertak: 0 });
  const [bid, setBid] = useState<number>(15_000);
  const [gavelStep, setGavelStep] = useState<number>(0);
  const [botBids, setBotBids] = useState<BotBidResult[]>([]);
  const [roundMsg, setRoundMsg] = useState<string>('');
  const [classicScore, setClassicScore] = useState<number>(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const art = deck[roundIdx] ?? ARTWORKS[0]!;
  const maxPlayerBid = mode === 'duel' ? playerCash : 80_000;

  const startGame = (nextMode: GameMode): void => {
    setMode(nextMode);
    setDeck(pickDeck());
    setRoundIdx(0);
    setPlayerCash(START_CASH);
    setAssetValue(0);
    setBotCash({ agresif: START_CASH, konservatif: START_CASH, penggertak: START_CASH });
    setBotAssets({ agresif: 0, konservatif: 0, penggertak: 0 });
    setBid(20_000);
    setBotBids([]);
    setClassicScore(0);
    setRoundMsg('');
    setStage('bid');
    sound.click();
  };

  const resolveRound = useCallback((playerBid: number) => {
    if (mode === 'classic') {
      const diff = Math.abs(playerBid - art.trueValue);
      const pts = Math.max(0, Math.round(10_000 - diff * 0.4));
      setClassicScore((s) => s + pts);
      setRoundMsg(`Selisih ${formatUsd(diff)} — Anda meraih +${pts.toLocaleString('id-ID')} poin.`);
      setStage('reveal');
      sound.success();
      return;
    }

    const bids = computeBotBids(art.trueValue, botCash);
    setBotBids(bids);
    let winnerName = 'Anda';
    let winnerId: 'player' | BotId = 'player';
    let topBid = playerBid;
    for (const b of bids) {
      if (b.bid > topBid) {
        topBid = b.bid;
        winnerName = b.name;
        winnerId = b.botId;
      }
    }
    if (topBid <= 0) {
      setRoundMsg('Tidak ada penawar. Artefak kembali ke gudang.');
    } else if (winnerId === 'player') {
      const profit = art.trueValue - topBid;
      setPlayerCash((c) => c - topBid);
      setAssetValue((v) => v + art.trueValue);
      setRoundMsg(`Terjual kepada Anda seharga ${formatUsd(topBid)}! Untung/Rugi: ${profit >= 0 ? '+' : ''}${formatUsd(profit)}`);
      sound.milestone();
    } else {
      setBotCash((prev) => ({ ...prev, [winnerId]: prev[winnerId] - topBid }));
      setBotAssets((prev) => ({ ...prev, [winnerId]: prev[winnerId] + art.trueValue }));
      setRoundMsg(`Dimenangkan ${winnerName} seharga ${formatUsd(topBid)}.`);
      sound.tone({ frequency: 310, durationSec: 0.14, volume: 0.04, type: 'triangle' });
    }
    setStage('reveal');
  }, [art.trueValue, botCash, mode, sound]);

  const submitBid = (): void => {
    const safeBid = mode === 'duel' ? Math.max(0, Math.min(playerCash, bid)) : Math.max(1000, Math.min(80_000, bid));
    if (mode === 'duel' && safeBid > playerCash) return;
    setStage('gavel');
    setGavelStep(1);
    const stepMs = reducedMotion ? 60 : 320;
    sound.tone({ frequency: 240, durationSec: 0.06, volume: 0.05, type: 'square' });
    timerRef.current = window.setTimeout(() => {
      setGavelStep(2);
      sound.tone({ frequency: 270, durationSec: 0.06, volume: 0.05, type: 'square' });
      timerRef.current = window.setTimeout(() => {
        setGavelStep(3);
        sound.tone({ frequency: 320, durationSec: 0.1, volume: 0.06, type: 'square' });
        timerRef.current = window.setTimeout(() => resolveRound(safeBid), stepMs);
      }, stepMs);
    }, stepMs);
  };

  const nextRound = (): void => {
    if (roundIdx + 1 >= TOTAL_ROUNDS) {
      const totalWealth = mode === 'duel' ? playerCash + assetValue : classicScore;
      updateBestScore(SLUG, totalWealth);
      setStage('summary');
      sound.milestone();
      return;
    }
    setRoundIdx((i) => i + 1);
    setBid((b) => Math.min(mode === 'duel' ? Math.max(1000, playerCash) : 80_000, Math.max(1000, b)));
    setBotBids([]);
    setStage('bid');
    sound.click();
  };

  const totalPlayerWealth = playerCash + assetValue;

  if (stage === 'menu') {
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-4">
        <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)]">
          <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Pilih Mode Lelang</h2>
          <p className="text-sm text-[var(--muted)]">
            10 ronde dari 20 artefak terkurasi. Tebak nilai aslinya atau kalahkan 3 AI bot (Vito Agresif, Nadia Konservatif, Raka Penggertak).
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => startGame('duel')} className="cursor-pointer rounded-xl bg-[var(--accent)] p-4 text-left font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:bg-[var(--accent-hover)] hover:shadow-[var(--shadow-md)]">
              <div className="text-lg">Duel vs 3 AI Bot</div>
              <div className="text-xs opacity-90">Modal $100K, adu strategi & gertakan</div>
            </button>
            <button type="button" onClick={() => startGame('classic')} className="cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-left font-bold text-[var(--ink)] shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:bg-[var(--surface)] hover:shadow-[var(--shadow-md)]">
              <div className="text-lg">Tebak Harga Klasik</div>
              <div className="text-xs text-[var(--muted)]">Uji insting kurator tanpa lawan</div>
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (stage === 'summary') {
    const standings = [
      { name: 'Anda', wealth: totalPlayerWealth },
      ...BOT_PROFILES.map((b) => ({ name: `${b.name} (${b.tag})`, wealth: botCash[b.id] + botAssets[b.id] })),
    ].sort((a, b) => b.wealth - a.wealth);
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-4">
        <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)]">
          <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold text-[var(--ink)]">
            <TrophyIcon className="h-7 w-7 text-[#EAB308]" />
            {mode === 'duel' ? collectorTitle(totalPlayerWealth, START_CASH) : 'Penilaian Selesai'}
          </h2>
          {mode === 'classic' ? (
            <p className="font-mono text-2xl font-bold tabular-nums text-[var(--accent)]">
              Skor Akhir: {classicScore.toLocaleString('id-ID')} poin
            </p>
          ) : (
            <div className="space-y-2 font-mono text-sm tabular-nums">
              {standings.map((row, idx) => (
                <div key={row.name} className={`flex justify-between rounded-xl border p-3 ${idx === 0 ? 'border-[#FDE047] bg-[#FEF9C3] text-[#0F172A] font-extrabold' : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]'}`}>
                  <span>#{idx + 1} {row.name}</span>
                  <span>{formatUsd(row.wealth)}</span>
                </div>
              ))}
            </div>
          )}
          <button type="button" onClick={() => setStage('menu')} className="flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:bg-[var(--accent-hover)]">
            <ResetIcon className="h-4 w-4" /> Main Lagi
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-sm font-bold tabular-nums text-[var(--ink)]">
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">Ronde {roundIdx + 1} / {TOTAL_ROUNDS}</span>
        {mode === 'duel' ? (
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">Kas: {formatUsd(playerCash)} | Aset: {formatUsd(assetValue)}</span>
        ) : (
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">Skor: {classicScore.toLocaleString('id-ID')}</span>
        )}
      </div>

      <section className="grid grid-cols-1 gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-md)] md:grid-cols-[244px_1fr]">
        <ArtworkFrame art={art} />
        <div className="flex flex-col justify-between space-y-3">
          <div>
            <p className="font-mono text-xs font-bold uppercase text-[var(--accent)]">{art.origin}, {art.year}</p>
            <h2 className="font-display text-2xl font-extrabold text-[var(--ink)]">{art.title}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{art.hint}</p>
          </div>

          {stage === 'bid' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono font-bold tabular-nums text-[var(--ink)]">
                <span>Tawaran Anda</span>
                <span className="text-2xl text-[var(--accent)]">{formatUsd(bid)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, maxPlayerBid)}
                step={1000}
                value={Math.min(bid, Math.max(0, maxPlayerBid))}
                onChange={(e) => setBid(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
              <div className="flex flex-wrap gap-2">
                {[10_000, 25_000, 40_000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={mode === 'duel' && preset > playerCash}
                    onClick={() => setBid(preset)}
                    className="cursor-pointer rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-xs font-bold text-[var(--ink)] hover:bg-[var(--surface)] disabled:opacity-40"
                  >
                    {formatUsd(preset, true)}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={mode === 'duel' && bid > playerCash}
                onClick={submitBid}
                className="w-full cursor-pointer rounded-xl bg-[var(--accent)] py-2.5 font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:bg-[var(--accent-hover)] hover:shadow-[var(--shadow-md)] disabled:opacity-40"
              >
                {mode === 'duel' ? 'Ajukan Tawaran!' : 'Tebak Nilai!'}
              </button>
            </div>
          )}

          {stage === 'gavel' && (
            <div className="rounded-xl border border-[#FCD34D] bg-[#FEF3C7] p-5 text-center font-display text-3xl font-extrabold text-[#0F172A] shadow-[var(--shadow-sm)]">
              {gavelStep === 1 ? 'Satu...' : gavelStep === 2 ? 'Dua...' : 'Terjual!'}
            </div>
          )}

          {stage === 'reveal' && (
            <motion.div
              initial={reducedMotion ? false : { scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
            >
              <div className="font-mono text-xs uppercase text-[var(--muted)]">Nilai Asli Terverifikasi</div>
              <div className="font-mono text-3xl font-extrabold tabular-nums text-[#16A34A]">{formatUsd(art.trueValue)}</div>
              <p className="text-sm font-bold text-[var(--ink)]">{roundMsg}</p>
              {mode === 'duel' && (
                <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-[11px]">
                  {botBids.map((b) => (
                    <div key={b.botId} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--ink)]">
                      <div className="font-bold">{b.name}</div>
                      <div className="text-[var(--accent)]">{formatUsd(b.bid, true)}</div>
                      <div className="truncate text-[9px] text-[var(--muted)]">{b.line}</div>
                    </div>
                  ))}
                </div>
              )}
              <button type="button" onClick={nextRound} className="w-full cursor-pointer rounded-xl bg-[var(--accent)] py-2.5 font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)]">
                {roundIdx + 1 >= TOTAL_ROUNDS ? 'Lihat Klasemen Akhir' : 'Artefak Berikutnya'}
              </button>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
