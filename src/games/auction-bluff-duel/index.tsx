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
  return (
    <div className="mx-auto w-full max-w-[240px] border-4 border-[#B45309] bg-[#FDE68A] p-2.5 shadow-[5px_5px_0px_var(--shadow)]">
      <svg viewBox="0 0 180 180" className="block w-full border-2 border-[#0F172A]" role="img" aria-label={art.title}>
        <rect width="180" height="180" fill={bg} />
        {art.motif === 'grid' && (
          <>
            <rect x="20" y="20" width="66" height="86" fill={c1} stroke="#0F172A" strokeWidth="3" />
            <rect x="96" y="20" width="64" height="50" fill={c2} stroke="#0F172A" strokeWidth="3" />
            <rect x="96" y="80" width="64" height="80" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
            <rect x="20" y="116" width="66" height="44" fill="#0F172A" />
          </>
        )}
        {art.motif === 'sun' && (
          <>
            <circle cx="90" cy="76" r="38" fill={c2} stroke="#0F172A" strokeWidth="3" />
            <rect x="0" y="116" width="180" height="64" fill={c1} />
            <line x1="0" y1="116" x2="180" y2="116" stroke="#0F172A" strokeWidth="3" />
          </>
        )}
        {art.motif === 'waves' && (
          <>
            {[60, 92, 124, 156].map((y, i) => (
              <path key={y} d={`M0 ${y}Q45 ${y - 24} 90 ${y}T180 ${y}V180H0Z`} fill={i % 2 === 0 ? c1 : c2} stroke="#0F172A" strokeWidth="2.5" />
            ))}
          </>
        )}
        {art.motif === 'prism' && (
          <>
            <polygon points="90,22 156,144 24,144" fill={c1} stroke="#0F172A" strokeWidth="3" />
            <polygon points="90,22 156,144 90,118" fill={c2} stroke="#0F172A" strokeWidth="3" />
          </>
        )}
        {art.motif === 'peak' && (
          <>
            <polygon points="10,150 68,54 128,150" fill={c1} stroke="#0F172A" strokeWidth="3" />
            <polygon points="62,150 122,38 174,150" fill={c2} stroke="#0F172A" strokeWidth="3" />
          </>
        )}
        {art.motif === 'spiral' && (
          <>
            {[62, 46, 30, 14].map((r, i) => (
              <circle key={r} cx="90" cy="90" r={r} fill="none" stroke={i % 2 === 0 ? c1 : c2} strokeWidth="7" />
            ))}
          </>
        )}
      </svg>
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
        <section className="space-y-4 border-2 border-[var(--border)] bg-[var(--surface)] p-6 shadow-[4px_4px_0px_var(--shadow)]">
          <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Pilih Mode Lelang</h2>
          <p className="text-sm text-[var(--muted)]">
            10 ronde dari 20 artefak terkurasi. Tebak nilai aslinya atau kalahkan 3 AI bot (Vito Agresif, Nadia Konservatif, Raka Penggertak).
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => startGame('duel')} className="border-2 border-[var(--border)] bg-[var(--accent)] p-4 text-left font-bold text-[var(--accent-ink)] shadow-[4px_4px_0px_var(--shadow)]">
              <div className="text-lg">Duel vs 3 AI Bot</div>
              <div className="text-xs opacity-90">Modal $100K, adu strategi & gertakan</div>
            </button>
            <button type="button" onClick={() => startGame('classic')} className="border-2 border-[var(--border)] bg-[var(--surface)] p-4 text-left font-bold text-[var(--ink)] shadow-[4px_4px_0px_var(--shadow)]">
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
        <section className="space-y-4 border-2 border-[var(--border)] bg-[var(--surface)] p-6 shadow-[4px_4px_0px_var(--shadow)]">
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
                <div key={row.name} className={`flex justify-between border-2 border-[var(--border)] p-3 ${idx === 0 ? 'bg-[#FEF9C3] text-[#0F172A] font-extrabold' : 'bg-[var(--bg)] text-[var(--ink)]'}`}>
                  <span>#{idx + 1} {row.name}</span>
                  <span>{formatUsd(row.wealth)}</span>
                </div>
              ))}
            </div>
          )}
          <button type="button" onClick={() => setStage('menu')} className="flex items-center gap-2 border-2 border-[var(--border)] bg-[var(--accent)] px-5 py-2 font-bold text-[var(--accent-ink)] shadow-[3px_3px_0px_var(--shadow)]">
            <ResetIcon className="h-4 w-4" /> Main Lagi
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-sm font-bold tabular-nums text-[var(--ink)]">
        <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">Ronde {roundIdx + 1} / {TOTAL_ROUNDS}</span>
        {mode === 'duel' ? (
          <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">Kas: {formatUsd(playerCash)} | Aset: {formatUsd(assetValue)}</span>
        ) : (
          <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">Skor: {classicScore.toLocaleString('id-ID')}</span>
        )}
      </div>

      <section className="grid grid-cols-1 gap-5 border-2 border-[var(--border)] bg-[var(--surface)] p-5 shadow-[4px_4px_0px_var(--shadow)] md:grid-cols-[240px_1fr]">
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
                    className="border-2 border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--ink)] disabled:opacity-40"
                  >
                    {formatUsd(preset, true)}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={mode === 'duel' && bid > playerCash}
                onClick={submitBid}
                className="w-full border-2 border-[var(--border)] bg-[var(--accent)] py-2.5 font-bold text-[var(--accent-ink)] shadow-[4px_4px_0px_var(--shadow)] disabled:opacity-40"
              >
                {mode === 'duel' ? 'Ajukan Tawaran!' : 'Tebak Nilai!'}
              </button>
            </div>
          )}

          {stage === 'gavel' && (
            <div className="border-2 border-[var(--border)] bg-[#FEF3C7] p-5 text-center font-display text-3xl font-extrabold text-[#0F172A]">
              {gavelStep === 1 ? 'Satu...' : gavelStep === 2 ? 'Dua...' : 'Terjual!'}
            </div>
          )}

          {stage === 'reveal' && (
            <motion.div
              initial={reducedMotion ? false : { scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-3 border-2 border-[var(--border)] bg-[var(--bg)] p-4"
            >
              <div className="font-mono text-xs uppercase text-[var(--muted)]">Nilai Asli Terverifikasi</div>
              <div className="font-mono text-3xl font-extrabold tabular-nums text-[#16A34A]">{formatUsd(art.trueValue)}</div>
              <p className="text-sm font-bold text-[var(--ink)]">{roundMsg}</p>
              {mode === 'duel' && (
                <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-[11px]">
                  {botBids.map((b) => (
                    <div key={b.botId} className="border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--ink)]">
                      <div className="font-bold">{b.name}</div>
                      <div className="text-[var(--accent)]">{formatUsd(b.bid, true)}</div>
                      <div className="truncate text-[9px] text-[var(--muted)]">{b.line}</div>
                    </div>
                  ))}
                </div>
              )}
              <button type="button" onClick={nextRound} className="w-full border-2 border-[var(--border)] bg-[var(--accent)] py-2 font-bold text-[var(--accent-ink)]">
                {roundIdx + 1 >= TOTAL_ROUNDS ? 'Lihat Klasemen Akhir' : 'Artefak Berikutnya'}
              </button>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
