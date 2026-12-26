import { useMemo } from 'react';
import type { CSSProperties, DragEvent } from 'react';
import { Plus, Sparkles, Shuffle, X } from 'lucide-react';
import { formatNumber } from '../../engine/format';
import { BASE_IDS, CATALOG, FAILS_BEFORE_HINT, MAX_BOARD_ITEMS, itemName, itemTone, tierLabel } from './catalog';
import type { Item, ItemTone } from './catalog';
import type { LastResult } from './useCampur';

export const DRAG_MIME = 'text/plain';

// Tone tokens per item so the chip keeps its own colour wherever it appears.
export function styleFor(id: string): CSSProperties {
  const tone: ItemTone = itemTone(id);
  return { '--tone-bg': tone.bg, '--tone-ink': tone.ink, '--tone-line': tone.line } as CSSProperties;
}

interface ChipProps {
  id: string;
  picked: 0 | 1 | -1;
  onToggle: (id: string) => void;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  onDropOn: (targetId: string) => void;
  dragging: boolean;
}

// One item pill. Click fills a slot, drag drops it on the board or on another pill.
function ItemChip({ id, picked, onToggle, onDragStart, onDragEnd, onDropOn, dragging }: ChipProps) {
  const name = itemName(id);
  const tier = tierLabel(CATALOG.byId.get(id)?.tier ?? 0);
  const hint = picked >= 0 ? `Ada di wadah ${picked === 0 ? 'pertama' : 'kedua'}. Ketuk untuk lepas.` : 'Ketuk untuk masuk wadah.';
  return (
    <button
      type="button"
      className="campur-item"
      style={styleFor(id)}
      data-picked={picked >= 0 ? 'true' : 'false'}
      data-drag={dragging ? 'true' : 'false'}
      aria-pressed={picked >= 0}
      aria-label={`${name}, ${tier}. ${hint}`}
      title={`${name} (${tier})`}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData(DRAG_MIME, id);
        event.dataTransfer.effectAllowed = 'copyMove';
        onDragStart(id);
      }}
      onDragEnd={onDragEnd}
      onDragOver={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      onDrop={(event) => {
        event.preventDefault();
        event.stopPropagation();
        const source = event.dataTransfer.getData(DRAG_MIME);
        if (source && source !== id) onDropOn(source);
      }}
      onClick={() => onToggle(id)}
    >
      <span className="campur-item-name">{name}</span>
    </button>
  );
}

// The two cauldrons plus the mix button. Slots also accept a dragged item.
export function Slots({
  slots,
  onClear,
  onMix,
  mixable,
  onDropItem,
}: {
  slots: readonly [string | null, string | null];
  onClear: (index: 0 | 1) => void;
  onMix: () => void;
  mixable: boolean;
  onDropItem: (index: 0 | 1, id: string) => void;
}) {
  const [a, b] = slots;
  const drop = (index: 0 | 1) => ({
    onDragOver: (event: DragEvent<HTMLElement>) => event.preventDefault(),
    onDrop: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      const id = event.dataTransfer.getData(DRAG_MIME);
      if (id) onDropItem(index, id);
    },
  });
  const slot = (id: string | null, index: 0 | 1) => {
    const label = index === 0 ? 'Benda pertama' : 'Benda kedua';
    if (!id) {
      return (
        <div className="campur-slot" data-filled="false" {...drop(index)}>
          <span className="campur-slot-label">{label}</span>
          <span>Kosong</span>
        </div>
      );
    }
    return (
      <button
        type="button"
        className="campur-slot"
        data-filled="true"
        style={styleFor(id)}
        aria-label={`${label}: ${itemName(id)}. Ketuk untuk mengosongkan.`}
        onClick={() => onClear(index)}
        {...drop(index)}
      >
        <span className="campur-slot-label">{label}</span>
        <span className="campur-item-name">{itemName(id)}</span>
      </button>
    );
  };
  return (
    <div className="campur-slots" role="group" aria-label="Dua wadah">
      {slot(a, 0)}
      <span className="campur-plus" aria-hidden="true">
        +
      </span>
      {slot(b, 1)}
      <button
        type="button"
        className="campur-mix"
        data-ready={mixable ? 'true' : 'false'}
        aria-disabled={!mixable}
        title={mixable ? 'Campur kedua benda' : 'Isi dua wadah berbeda dulu'}
        onClick={onMix}
      >
        <Sparkles size={16} aria-hidden="true" />
        Campur
      </button>
    </div>
  );
}

interface BenchProps {
  board: readonly string[];
  discovered: ReadonlySet<string>;
  inSlot: (id: string) => 0 | 1 | -1;
  onToggle: (id: string) => void;
  onAdd: (id: string) => void;
  onRemove: (index: number) => void;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  onDropMix: (targetId: string) => void;
  dragId: string | null;
  boardIn: Record<string, true>;
  over: boolean;
  onBoardDragOver: (event: DragEvent<HTMLElement>) => void;
  onBoardDragLeave: () => void;
  onBoardDrop: (event: DragEvent<HTMLElement>) => void;
  query: string;
  onShuffle: () => void;
  pins: readonly string[];
}

// Board (working set, drop target) plus the discovered collection below it.
export function Bench(p: BenchProps) {
  const full = p.board.length >= MAX_BOARD_ITEMS;
  const found = useMemo(() => {
    const pinned = p.pins.map((id) => CATALOG.byId.get(id)).filter((item): item is Item => item !== undefined && p.discovered.has(item.id));
    const rest = CATALOG.items.filter((item) => p.discovered.has(item.id) && !p.pins.includes(item.id));
    return [...pinned, ...rest];
  }, [p.discovered, p.pins]);
  const term = p.query.trim().toLowerCase();
  const list = term ? found.filter((item) => item.name.toLowerCase().includes(term)) : found;
  const chip = (id: string) => (
    <ItemChip
      id={id}
      picked={p.inSlot(id)}
      onToggle={p.onToggle}
      onDragStart={p.onDragStart}
      onDragEnd={p.onDragEnd}
      onDropOn={p.onDropMix}
      dragging={p.dragId === id}
    />
  );
  return (
    <section className="campur-bench" aria-label="Papan dan koleksi">
      <div className="campur-bench-head">
        <h2 className="campur-bench-title">Papan</h2>
        <span className="campur-bench-note" data-full={full ? 'true' : 'false'}>
          <span className="num">
            {formatNumber(p.board.length)} / {formatNumber(MAX_BOARD_ITEMS)}
          </span>
          {full ? ' penuh' : ''}
        </span>
        <button type="button" className="campur-tool" aria-label="Acak urutan papan" title="Acak" onClick={p.onShuffle}>
          <Shuffle size={18} aria-hidden="true" />
        </button>
      </div>
      <div
        className="campur-board"
        data-over={p.over ? 'true' : 'false'}
        aria-label="Papan campur. Seret benda ke sini untuk menambah."
        onDragOver={p.onBoardDragOver}
        onDragLeave={p.onBoardDragLeave}
        onDrop={p.onBoardDrop}
      >
        {p.board.map((id, index) => (
          <span className="campur-board-item" key={id} data-in={p.boardIn[id] ? 'true' : 'false'}>
            {chip(id)}
            <button type="button" className="campur-pip" aria-label={`Hapus ${itemName(id)} dari papan`} onClick={() => p.onRemove(index)}>
              <X size={14} aria-hidden="true" />
            </button>
          </span>
        ))}
      </div>
      <div className="campur-panel">
        <div className="campur-panel-head">
          <h2 className="campur-panel-title">Koleksi</h2>
          <span className="campur-panel-note num">{formatNumber(p.discovered.size)} ditemukan</span>
        </div>
        <div className="campur-list">
          {list.length === 0 ? (
            <p className="campur-empty">{term ? 'Tidak ada benda dengan nama itu.' : 'Belum ada penemuan. Campur dua benda dasar.'}</p>
          ) : (
            list.map((item) => (
              <span className="campur-board-item" key={item.id}>
                {chip(item.id)}
                <button
                  type="button"
                  className="campur-pip campur-add"
                  aria-label={`Tambah ${item.name} ke papan`}
                  disabled={p.board.includes(item.id) || full}
                  onClick={() => p.onAdd(item.id)}
                >
                  <Plus size={14} aria-hidden="true" />
                </button>
              </span>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

// Latest result, announced politely; pops only for a freshly landed item.
export function ResultStrip({ last, fresh }: { last: LastResult | null; fresh: boolean }) {
  if (!last) {
    return (
      <div className="campur-result" data-kind="info">
        <span className="campur-result-label">Hasil</span>
        <span className="campur-result-note">Pilih dua benda lalu campur.</span>
      </div>
    );
  }
  return (
    <div className="campur-result" data-kind={last.isNew ? 'new' : 'known'} role="status">
      <span className="campur-result-label">Hasil</span>
      <span className="campur-result-item" data-pop={fresh ? 'true' : 'false'} style={styleFor(last.id)}>
        <Sparkles size={16} aria-hidden="true" />
        {itemName(last.id)}
      </span>
      <span className="campur-result-note">{last.isNew ? 'Baru. Masuk koleksi.' : 'Sudah pernah ditemukan.'}</span>
    </div>
  );
}

// Guide shown inside the "how to play" modal, with a live hint when one is due.
export function HelpPanel({ hint, fails }: { hint: string | null; fails: number }) {
  const remaining = Math.max(0, FAILS_BEFORE_HINT - fails);
  return (
    <div className="campur-help">
      <p className="campur-help-intro">Dua benda masuk, satu keluar. Selamanya.</p>
      <ul className="campur-help-list">
        <li>Ketuk benda di koleksi untuk mengisi dua wadah, lalu tekan Campur.</li>
        <li>Bisa juga seret benda langsung ke papan atau ke benda lain untuk mengisi wadah.</li>
        <li>Papan menampung {formatNumber(MAX_BOARD_ITEMS)} benda. Hapus yang tak perlu.</li>
      </ul>
      <p className="campur-help-keys">Ketik / untuk mencari, ? untuk panduan ini, Enter untuk campur, Delete untuk mulai ulang.</p>
      {hint ? (
        <p className="campur-help-hint">Petunjuk: {hint}</p>
      ) : fails > 0 ? (
        <p className="campur-help-hint">Petunjuk muncul setelah {formatNumber(remaining)} percobaan gagal lagi.</p>
      ) : null}
      <p className="campur-help-base">Benda dasar: {BASE_IDS.map(itemName).join(', ')}.</p>
    </div>
  );
}

// Reset confirmation body; the destructive action is the primary button.
export function ResetPanel({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return (
    <div className="campur-confirm">
      <p>Semua penemuan dan hitungan percobaan akan hilang. Empat benda dasar kembali ke papan.</p>
      <div className="campur-confirm-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Batal
        </button>
        <button type="button" className="btn btn-primary" onClick={onConfirm}>
          Hapus dan mulai
        </button>
      </div>
    </div>
  );
}
