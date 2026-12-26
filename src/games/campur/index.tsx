import { useCallback, useEffect, useRef, useState } from 'react';
import type { DragEvent, RefObject } from 'react';
import { Lightbulb, RotateCcw, Search, X } from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { useApp } from '../../app/providers/AppProvider';
import { formatNumber } from '../../engine/format';
import { GAMES } from '../../registry/gamesRegistry';
import type { GameMeta } from '../../registry/types';
import { TOTAL_ITEMS } from './catalog';
import { Bench, DRAG_MIME, HelpPanel, ResetPanel, ResultStrip, Slots } from './Panel';
import { Starfield } from './Starfield';
import { useCampur, useKeyboardShortcuts } from './useCampur';
import './campur.css';

const FALLBACK_META: GameMeta = {
  slug: 'campur',
  name: 'Campur',
  tagline: 'Dua masuk, satu keluar. Selamanya.',
  description: '',
  category: 'kreasi',
  shell: 'immersive',
  priority: 'A',
  batch: 7,
  cover: 'images/covers/campur.webp',
  hero: 'images/heroes/campur.webp',
  controls: [{ action: 'Pilih benda', keys: ['Klik', 'Ketuk'] }, { action: 'Campur', keys: ['Seret', 'Tombol'] }],
  duration: 'long',
  hasAudio: true,
  supportsKeyboard: true,
  supportsTouch: true,
  addedAt: '2026-12-26',
  version: '2.0.0',
};

const META: GameMeta = GAMES.find((game) => game.meta.slug === 'campur')?.meta ?? FALLBACK_META;

interface TopBarProps {
  found: number;
  total: number;
  query: string;
  onQuery: (value: string) => void;
  searchRef: RefObject<HTMLInputElement | null>;
  onHint: () => void;
  onReset: () => void;
}

// Counter, search field, and the two tool buttons across the top of the lab.
function TopBar({ found, total, query, onQuery, searchRef, onHint, onReset }: TopBarProps) {
  return (
    <div className="campur-top">
      <div className="campur-count" aria-label={`${formatNumber(found)} dari ${formatNumber(total)} benda ditemukan`}>
        <span className="campur-count-value num">
          {formatNumber(found)} / {formatNumber(total)}
        </span>
        <span className="campur-count-label">Ditemukan</span>
      </div>
      <div className="campur-search" role="search">
        <Search size={16} aria-hidden="true" />
        <input
          ref={searchRef}
          type="search"
          className="campur-search-input"
          placeholder="Cari benda"
          aria-label="Cari benda di koleksi"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          autoComplete="off"
        />
        {query ? (
          <button type="button" className="campur-search-clear" aria-label="Hapus pencarian" onClick={() => onQuery('')}>
            <X size={16} aria-hidden="true" />
          </button>
        ) : (
          <span className="campur-search-key" aria-hidden="true">
            /
          </span>
        )}
      </div>
      <div className="campur-tools" role="group" aria-label="Alat">
        <button type="button" className="campur-tool" aria-label="Petunjuk dan cara bermain" title="Petunjuk" onClick={onHint}>
          <Lightbulb size={18} aria-hidden="true" />
        </button>
        <button type="button" className="campur-tool" aria-label="Mulai dari awal" title="Mulai dari awal" onClick={onReset}>
          <RotateCcw size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default function Campur() {
  const { reducedMotion } = useApp();
  const game = useCampur();
  const [query, setQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [boardIn, setBoardIn] = useState<Record<string, true>>({});
  const [fresh, setFresh] = useState(false);
  const [pin, setPin] = useState<readonly string[]>([]);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const starRef = useRef<HTMLCanvasElement | null>(null);

  const focusSearch = useCallback(() => {
    const el = searchRef.current;
    if (!el) return;
    el.focus();
    el.select();
  }, []);

  const doReset = useCallback(() => {
    game.reset();
    setConfirmReset(false);
  }, [game]);

  useKeyboardShortcuts({
    onSearch: focusSearch,
    onHint: () => setHelpOpen(true),
    onCombine: game.combineSlots,
    onReset: () => setConfirmReset(true),
  });

  // A fresh result pulses once: flag the board entry and the result strip so CSS
  // can run the drop / pop, then settle back to static markup.
  useEffect(() => {
    const last = game.lastResult;
    if (!last) return;
    setBoardIn((prev) => ({ ...prev, [last.id]: true }));
    setFresh(true);
    const clearBoard = window.setTimeout(() => {
      setBoardIn((prev) => {
        const next = { ...prev };
        delete next[last.id];
        return next;
      });
    }, 320);
    const clearFresh = window.setTimeout(() => setFresh(false), 340);
    return () => {
      window.clearTimeout(clearBoard);
      window.clearTimeout(clearFresh);
    };
  }, [game.lastResult]);

  // Keep the newest discovery near the top of the collection for a short while.
  useEffect(() => {
    const last = game.lastResult;
    if (!last || !last.isNew) return;
    setPin((prev) => {
      if (prev[0] === last.id) return prev;
      return [last.id, ...prev.filter((id) => id !== last.id)].slice(0, 8);
    });
  }, [game.lastResult]);

  const onBoardDragOver = useCallback(
    (event: DragEvent<HTMLElement>) => {
      if (!dragId) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      setOver(true);
    },
    [dragId],
  );

  const onBoardDragLeave = useCallback(() => setOver(false), []);

  const onBoardDrop = useCallback(
    (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      setOver(false);
      const id = event.dataTransfer.getData(DRAG_MIME) || dragId;
      setDragId(null);
      if (id) game.addBoard(id);
    },
    [dragId, game],
  );

  const onDropItem = useCallback(
    (index: 0 | 1, id: string) => {
      const [a, b] = game.slots;
      if (index === 0 ? b === id : a === id) return;
      game.setSlot(index, id);
    },
    [game],
  );

  // Dropping one pill onto another cooks the pair right away; the board stays
  // as-is (it is the working set) and the result may be appended by the hook.
  const onDropMix = useCallback(
    (targetId: string) => {
      const source = dragId;
      setDragId(null);
      if (source && source !== targetId) game.mixItems(source, targetId);
    },
    [dragId, game],
  );

  const pct = Math.min(100, (game.discovered.size / TOTAL_ITEMS) * 100);
  const bannerKind = game.banner?.kind ?? 'info';

  return (
    <div className="campur-root" data-cat={META.category} role="application" aria-label="Meja campur">
      <Starfield reduced={reducedMotion} paused={false} canvasRef={starRef} />

      <div className="campur-content">
        <TopBar
          found={game.discovered.size}
          total={TOTAL_ITEMS}
          query={query}
          onQuery={setQuery}
          searchRef={searchRef}
          onHint={() => setHelpOpen(true)}
          onReset={() => setConfirmReset(true)}
        />

        <div className="campur-side">
          <Slots
            slots={game.slots}
            onClear={game.clearSlot}
            onMix={game.combineSlots}
            mixable={Boolean(game.slots[0] && game.slots[1] && game.slots[0] !== game.slots[1])}
            onDropItem={onDropItem}
          />
          <Bench
            board={game.board}
            discovered={game.discovered}
            inSlot={game.inSlot}
            onToggle={game.toggleItem}
            onAdd={game.addBoard}
            onRemove={game.removeBoard}
            onDragStart={setDragId}
            onDragEnd={() => setDragId(null)}
            onDropMix={onDropMix}
            dragId={dragId}
            boardIn={boardIn}
            over={over}
            onBoardDragOver={onBoardDragOver}
            onBoardDragLeave={onBoardDragLeave}
            onBoardDrop={onBoardDrop}
            query={query}
            onShuffle={game.shuffleBoard}
            pins={pin}
          />
          <ResultStrip last={game.lastResult} fresh={fresh} />
          {game.banner ? (
            <p className="campur-banner" data-kind={bannerKind} key={game.banner.nonce} role="status">
              {game.banner.text}
            </p>
          ) : null}
          {game.hint ? (
            <p className="campur-hint" role="note">
              <Lightbulb size={16} className="campur-hint-icon" aria-hidden="true" />
              <span>{game.hint}</span>
            </p>
          ) : null}
        </div>
      </div>

      <div className="campur-status" aria-hidden="true">
        <span className="campur-status-line">
          <span className="campur-status-bar" style={{ width: `${pct}%` }} />
        </span>
        <span className="campur-status-meta">
          <span className="num">{formatNumber(game.attempts)} percobaan</span>
          <span className="num">
            {formatNumber(game.discovered.size)} / {formatNumber(TOTAL_ITEMS)} ditemukan
          </span>
        </span>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {game.banner?.text ?? ''}
      </p>

      <Modal open={helpOpen} title="Cara bermain Campur" onClose={() => setHelpOpen(false)}>
        <HelpPanel hint={game.hint} fails={game.fails} />
      </Modal>

      <Modal open={confirmReset} title="Mulai dari awal" onClose={() => setConfirmReset(false)}>
        <ResetPanel onCancel={() => setConfirmReset(false)} onConfirm={doReset} />
      </Modal>
    </div>
  );
}
