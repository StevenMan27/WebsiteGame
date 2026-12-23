import { motion } from 'framer-motion';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { formatUsd } from '../../engine/mathUtils';
import { TRANSITION_PANEL, resolveTransition } from '../../engine/motionPresets';
import { BOT_PROFILES, collectorTitle } from './botAi';
import type { BotBidResult, BotId } from './botAi';
import type { Artwork } from './artworks';

export type GameMode = 'duel' | 'classic';

const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:hover:';
const EASE = 'duration-200 ease-[var(--ease-out-expo)]';

interface MenuPanelProps {
  onStart: (mode: GameMode) => void;
}

export function MenuPanel({ onStart }: MenuPanelProps) {
  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4">
      <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)]">
        <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Pilih Mode Lelang</h2>
        <p className="text-sm text-[var(--muted)]">
          10 ronde dari 20 artefak terkurasi. Tebak nilai aslinya atau kalahkan 3 AI bot (Vito Agresif, Nadia Konservatif, Raka Penggertak).
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onStart('duel')}
            className={`min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation rounded-xl bg-[var(--accent)] p-4 text-left font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] ${EASE} ${HOVER}-translate-y-0.5 ${HOVER}bg-[var(--accent-hover)] ${HOVER}shadow-[var(--shadow-md)]`}
          >
            <div className="text-lg">Duel vs 3 AI Bot</div>
            <div className="text-xs opacity-90">Modal $100K, adu strategi &amp; gertakan</div>
          </button>
          <button
            type="button"
            onClick={() => onStart('classic')}
            className={`min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-left font-bold text-[var(--ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] ${EASE} ${HOVER}-translate-y-0.5 ${HOVER}bg-[var(--surface)] ${HOVER}shadow-[var(--shadow-md)]`}
          >
            <div className="text-lg">Tebak Harga Klasik</div>
            <div className="text-xs text-[var(--muted)]">Uji insting kurator tanpa lawan</div>
          </button>
        </div>
      </section>
    </div>
  );
}

interface SummaryPanelProps {
  mode: GameMode;
  totalPlayerWealth: number;
  classicScore: number;
  botCash: Record<BotId, number>;
  botAssets: Record<BotId, number>;
  onMenu: () => void;
}

export function SummaryPanel({ mode, totalPlayerWealth, classicScore, botCash, botAssets, onMenu }: SummaryPanelProps) {
  const standings = [
    { name: 'Anda', wealth: totalPlayerWealth },
    ...BOT_PROFILES.map((b) => ({ name: `${b.name} (${b.tag})`, wealth: botCash[b.id] + botAssets[b.id] })),
  ].sort((a, b) => b.wealth - a.wealth);

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4">
      <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)]">
        <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold text-[var(--ink)]">
          <TrophyIcon className="h-7 w-7 text-[#A16207]" aria-hidden="true" />
          {mode === 'duel' ? collectorTitle(totalPlayerWealth, 100_000) : 'Penilaian Selesai'}
        </h2>
        {mode === 'classic' ? (
          <p className="font-mono text-2xl font-bold tabular-nums text-[var(--accent)]">
            Skor Akhir: {classicScore.toLocaleString('id-ID')} poin
          </p>
        ) : (
          <div className="space-y-2 font-mono text-sm tabular-nums" role="status" aria-live="polite">
            {standings.map((row, idx) => (
              <div
                key={row.name}
                className={`flex justify-between rounded-xl border p-3 ${idx === 0 ? 'border-[#A16207] bg-[#FEF9C3] font-extrabold text-[#0F172A]' : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]'}`}
              >
                <span>#{idx + 1} {row.name}</span>
                <span>{formatUsd(row.wealth)}</span>
              </div>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={onMenu}
          className={`flex min-h-[44px] cursor-pointer touch-manipulation items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color] ${EASE} ${HOVER}-translate-y-0.5 ${HOVER}bg-[var(--accent-hover)]`}
        >
          <ResetIcon className="h-4 w-4" aria-hidden="true" /> Main Lagi
        </button>
      </section>
    </div>
  );
}

interface BidPanelProps {
  bid: number;
  maxPlayerBid: number;
  playerCash: number;
  mode: GameMode;
  onBidChange: (value: number) => void;
  onSubmit: () => void;
}

const PRESETS = [10_000, 25_000, 40_000];

export function BidPanel({ bid, maxPlayerBid, playerCash, mode, onBidChange, onSubmit }: BidPanelProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between font-mono font-bold tabular-nums text-[var(--ink)]">
        <span>Tawaran Anda</span>
        <span className="text-2xl text-[var(--accent)]" aria-live="polite">{formatUsd(bid)}</span>
      </div>
      <input
        type="range"
        min={0}
        max={Math.max(0, maxPlayerBid)}
        step={1000}
        value={Math.min(bid, Math.max(0, maxPlayerBid))}
        onChange={(e) => onBidChange(Number(e.target.value))}
        aria-label="Atur nominal tawaran"
        aria-valuetext={formatUsd(bid)}
        className="min-h-[44px] w-full touch-manipulation accent-[#2563EB]"
      />
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            disabled={mode === 'duel' && preset > playerCash}
            aria-pressed={bid === preset}
            onClick={() => onBidChange(preset)}
            className={`min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-xs font-bold text-[var(--ink)] transition-colors ${EASE} ${HOVER}bg-[var(--surface)] disabled:opacity-40`}
          >
            {formatUsd(preset, true)}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={mode === 'duel' && bid > playerCash}
        onClick={onSubmit}
        className={`min-h-[44px] w-full cursor-pointer touch-manipulation rounded-xl bg-[var(--accent)] py-2.5 font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] ${EASE} ${HOVER}-translate-y-0.5 ${HOVER}bg-[var(--accent-hover)] ${HOVER}shadow-[var(--shadow-md)] disabled:opacity-40`}
      >
        {mode === 'duel' ? 'Ajukan Tawaran!' : 'Tebak Nilai!'}
      </button>
    </div>
  );
}

interface GavelPanelProps {
  step: number;
}

export function GavelPanel({ step }: GavelPanelProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border border-[#A16207] bg-[#FEF3C7] p-5 text-center font-display text-3xl font-extrabold text-[#0F172A] shadow-[var(--shadow-sm)]"
    >
      {step === 1 ? 'Satu...' : step === 2 ? 'Dua...' : 'Terjual!'}
    </div>
  );
}

interface RevealPanelProps {
  art: Artwork;
  roundMsg: string;
  mode: GameMode;
  botBids: BotBidResult[];
  isLast: boolean;
  reducedMotion: boolean;
  onNext: () => void;
}

export function RevealPanel({ art, roundMsg, mode, botBids, isLast, reducedMotion, onNext }: RevealPanelProps) {
  return (
    <motion.div
      initial={reducedMotion ? false : { scale: 0.92, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={resolveTransition(TRANSITION_PANEL, reducedMotion)}
      className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
    >
      <div className="font-mono text-xs uppercase text-[var(--muted)]">Nilai Asli Terverifikasi</div>
      <div className="font-mono text-3xl font-extrabold tabular-nums text-[#15803D]">{formatUsd(art.trueValue)}</div>
      <p role="status" aria-live="polite" className="text-sm font-bold text-[var(--ink)]">{roundMsg}</p>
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
      <button
        type="button"
        onClick={onNext}
        className={`min-h-[44px] w-full cursor-pointer touch-manipulation rounded-xl bg-[var(--accent)] py-2.5 font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-colors ${EASE} ${HOVER}bg-[var(--accent-hover)]`}
      >
        {isLast ? 'Lihat Klasemen Akhir' : 'Artefak Berikutnya'}
      </button>
    </motion.div>
  );
}
