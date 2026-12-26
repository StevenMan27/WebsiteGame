// Toolbar, HUD, shop, barn, neighbour board and dialogs for Lembah.
import { Coins, HandCoins, Shovel, Sprout, Droplets, Wheat, Store, BookOpen, Egg, Milk, Carrot, Salad, Sun, Flower2, Scroll, Archive } from 'lucide-react';
import type { ComponentType } from 'react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { formatNumber } from '../../engine/format';
import { CROPS, HARVEST_GOAL, PRICES, PRODUCT_NAME, PRODUCT_ORDER, PRODUCT_PRICE, QUESTS, cropDef, seasonOf } from './crops';
import type { Crop, Season, Tool, ValleyState } from './crops';
import { currentQuest } from './economy';

export type Panel = 'shop' | 'barn' | 'quests' | 'collection' | null;
type IconType = ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>;

const TOOLS: readonly { id: Tool; name: string; hint: string; key: string }[] = [
  { id: 'hoe', name: 'Cangkul', hint: 'Bersihkan tanaman yang layu', key: '1' },
  { id: 'seed', name: 'Benih', hint: 'Tanam benih terpilih di petak kosong', key: '2' },
  { id: 'water', name: 'Siram', hint: 'Siram tanaman agar tumbuh malam ini', key: '3' },
  { id: 'harvest', name: 'Panen', hint: 'Ambil hasil tanaman yang matang', key: '4' },
  { id: 'sell', name: 'Jual', hint: 'Jual semua hasil di gudang', key: '5' },
];

const TOOL_ICONS: Record<Tool, IconType> = { seed: Sprout, water: Droplets, harvest: Wheat, hoe: Shovel, sell: Coins };
const CROP_ICONS: Record<Crop, IconType> = { carrot: Carrot, potato: Flower2, tomato: Salad, corn: Wheat, pumpkin: Sun };

export interface ToolbarProps {
  tool: Tool;
  seed: Crop;
  state: ValleyState;
  panel: Panel;
  onTool: (tool: Tool) => void;
  onSeed: (crop: Crop) => void;
  onPanel: (panel: Panel) => void;
}

export function Toolbar(props: ToolbarProps) {
  const { tool, seed, state, panel, onTool, onSeed, onPanel } = props;
  const season: Season = seasonOf(state.day).id;
  return (
    <div className="pv-tools">
      <div className="pv-tool-row" role="radiogroup" aria-label="Alat">
        {TOOLS.map((item) => {
          const Icon = TOOL_ICONS[item.id];
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              className="pv-tool"
              aria-checked={tool === item.id}
              aria-label={`${item.name}. ${item.hint}. Tombol ${item.key}`}
              tabIndex={tool === item.id ? 0 : -1}
              onClick={() => onTool(item.id)}
            >
              <Icon size={18} aria-hidden="true" />
              <span className="pv-tool-name">{item.name}</span>
              <span className="pv-tool-key num" aria-hidden="true">{item.key}</span>
            </button>
          );
        })}
      </div>

      <div className="pv-seed-row" role="radiogroup" aria-label="Benih">
        <span className="pv-seed-label">Benih</span>
        {CROPS.map((crop) => {
          const Icon = CROP_ICONS[crop.id];
          const count = state.seeds[crop.id];
          const out = !crop.seasons.includes(season);
          return (
            <button
              key={crop.id}
              type="button"
              role="radio"
              className="pv-seed"
              aria-checked={seed === crop.id}
              aria-label={`${crop.name}, stok ${count} benih, tumbuh di musim ${crop.seasons.join(' dan ')}${out ? ', tidak cocok sekarang' : ''}`}
              tabIndex={seed === crop.id ? 0 : -1}
              data-out={out ? 'true' : 'false'}
              data-empty={count <= 0 ? 'true' : 'false'}
              onClick={() => onSeed(crop.id)}
            >
              <Icon size={16} aria-hidden="true" />
              <span className="pv-seed-name">{crop.name}</span>
              <span className="pv-seed-count num">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="pv-panel-row">
        <button type="button" className="pv-panel-btn" aria-pressed={panel === 'shop'} onClick={() => onPanel(panel === 'shop' ? null : 'shop')}>
          <Store size={18} aria-hidden="true" /> Toko
        </button>
        <button type="button" className="pv-panel-btn" aria-pressed={panel === 'barn'} onClick={() => onPanel(panel === 'barn' ? null : 'barn')}>
          <BookOpen size={18} aria-hidden="true" /> Gudang
        </button>
        <button type="button" className="pv-panel-btn" aria-pressed={panel === 'quests'} onClick={() => onPanel(panel === 'quests' ? null : 'quests')}>
          <HandCoins size={18} aria-hidden="true" /> Tetangga
        </button>
        <button type="button" className="pv-panel-btn" aria-pressed={panel === 'collection'} onClick={() => onPanel(panel === 'collection' ? null : 'collection')}>
          <Archive size={18} aria-hidden="true" /> Koleksi
        </button>
      </div>
    </div>
  );
}

export function HudBar({ state }: { state: ValleyState }) {
  const progress = Math.min(1, state.totalHarvest / HARVEST_GOAL);
  return (
    <dl className="pv-hud" aria-label="Status lembah">
      <div className="pv-hud-item">
        <dt className="pv-hud-label">Hari</dt>
        <dd className="pv-hud-value num">{formatNumber(state.day)}</dd>
      </div>
      <div className="pv-hud-item">
        <dt className="pv-hud-label">Koin</dt>
        <dd className="pv-hud-value num" data-negative={state.money < 0 ? 'true' : 'false'}>{formatNumber(state.money)}</dd>
      </div>
      <div className="pv-hud-item pv-hud-progress">
        <dt className="pv-hud-label">Panen</dt>
        <dd className="pv-hud-value num">{formatNumber(state.totalHarvest)} / {formatNumber(HARVEST_GOAL)}</dd>
        <span className="pv-meter" aria-hidden="true"><span style={{ width: `${Math.round(progress * 100)}%` }} /></span>
      </div>
    </dl>
  );
}

export interface PanelProps {
  panel: Exclude<Panel, null>;
  state: ValleyState;
  onBuySeed: (crop: Crop, qty: number) => void;
  onBuyAnimal: (kind: 'chicken' | 'cow') => void;
  onComplete: () => void;
}

export function PanelBody({ panel, state, onBuySeed, onBuyAnimal, onComplete }: PanelProps) {
  if (panel === 'shop') {
    return (
      <div className="pv-shop" role="region" aria-label="Toko desa">
        <h3 className="pv-shop-title">Benih</h3>
        <ul className="pv-shop-list">
          {CROPS.map((crop) => (
            <li key={crop.id} className="pv-shop-item">
              <span className="pv-shop-name">{crop.name}</span>
              <span className="pv-shop-meta num">{crop.days} hari, jual {crop.value}</span>
              <button type="button" className="pv-buy" aria-label={`Beli 1 benih ${crop.name}, ${crop.seed} koin`} onClick={() => onBuySeed(crop.id, 1)} disabled={state.money < crop.seed}>
                1x <span className="num">{crop.seed}</span>
              </button>
              <button type="button" className="pv-buy" aria-label={`Beli 5 benih ${crop.name}, ${crop.seed * 5} koin`} onClick={() => onBuySeed(crop.id, 5)} disabled={state.money < crop.seed * 5}>
                5x <span className="num">{crop.seed * 5}</span>
              </button>
            </li>
          ))}
        </ul>
        <h3 className="pv-shop-title">Ternak</h3>
        <ul className="pv-shop-list">
          <li className="pv-shop-item">
            <span className="pv-shop-name">Ayam</span>
            <span className="pv-shop-meta num">{state.animals.chicken} / 6, telur {PRODUCT_PRICE.egg}</span>
            <button type="button" className="pv-buy" aria-label={`Beli ayam, ${PRICES.chicken} koin`} onClick={() => onBuyAnimal('chicken')} disabled={state.money < PRICES.chicken || state.animals.chicken >= 6}>
              <span className="num">{PRICES.chicken}</span>
            </button>
          </li>
          <li className="pv-shop-item">
            <span className="pv-shop-name">Sapi</span>
            <span className="pv-shop-meta num">{state.animals.cow} / 3, susu {PRODUCT_PRICE.milk}</span>
            <button type="button" className="pv-buy" aria-label={`Beli sapi, ${PRICES.cow} koin`} onClick={() => onBuyAnimal('cow')} disabled={state.money < PRICES.cow || state.animals.cow >= 3}>
              <span className="num">{PRICES.cow}</span>
            </button>
          </li>
        </ul>
      </div>
    );
  }
  if (panel === 'barn') {
    return (
      <div className="pv-barn" role="region" aria-label="Gudang hasil">
        <h3 className="pv-shop-title">Hasil kebun</h3>
        <ul className="pv-shop-list">
          {CROPS.map((crop) => (
            <li key={crop.id} className="pv-shop-item">
              <span className="pv-shop-name">{crop.name}</span>
              <span className="pv-shop-meta num">jual {crop.value}</span>
              <span className="pv-shop-value num" aria-label={`${state.inventory[crop.id]} ${crop.name}`}>{formatNumber(state.inventory[crop.id])}</span>
            </li>
          ))}
          {PRODUCT_ORDER.map((product) => (
            <li key={product} className="pv-shop-item">
              <span className="pv-shop-name pv-barn-name">
                {product === 'egg' ? <Egg size={16} aria-hidden="true" /> : <Milk size={16} aria-hidden="true" />}
                {PRODUCT_NAME[product]}
              </span>
              <span className="pv-shop-meta num">jual {PRODUCT_PRICE[product]}</span>
              <span className="pv-shop-value num">{formatNumber(state.products[product])}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (panel === 'collection') {
    const unlocked = CROPS.filter((crop) => state.harvested[crop.id] > 0).length;
    return (
      <div className="pv-barn pv-collection" role="region" aria-label="Koleksi museum lembah">
        <h3 className="pv-shop-title">Koleksi hasil</h3>
        <p className="pv-quest-count num">{unlocked} dari {CROPS.length} jenis tercatat</p>
        <ul className="pv-shop-list">
          {CROPS.map((crop) => {
            const count = state.harvested[crop.id];
            const found = count > 0;
            return (
              <li key={crop.id} className="pv-shop-item" data-found={found ? 'true' : 'false'}>
                <span className="pv-shop-name">{found ? crop.name : 'Belum dikenal'}</span>
                <span className="pv-shop-meta">{found ? `total panen ${formatNumber(count)}` : `tanam ${crop.days} hari, tumbuh di ${crop.seasons.join(' dan ')}`}</span>
                <span className="pv-shop-value num" aria-label={found ? `${crop.name}, ${count} panen` : `${crop.name}, belum tercatat`}>{found ? 'Tercatat' : 'Kosong'}</span>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }
  const quest = currentQuest(state);
  const index = state.questIndex;
  if (!quest) {
    return (
      <div className="pv-quests" role="region" aria-label="Papan tetangga">
        <p className="pv-quest-done"><Scroll size={16} aria-hidden="true" /> Semua permintaan tetangga sudah dipenuhi. Lembah bangga padamu.</p>
      </div>
    );
  }
  const have = state.inventory[quest.crop];
  const enough = have >= quest.need;
  return (
    <div className="pv-quests" role="region" aria-label="Papan tetangga">
      <p className="pv-quest-count num">Permintaan {index + 1} dari {QUESTS.length}</p>
      <p className="pv-quest-npc">{quest.npc}</p>
      <p className="pv-quest-line">{quest.line}</p>
      <p className="pv-quest-need">
        Butuh <span className="num">{quest.need}</span> {cropDef(quest.crop).name.toLowerCase()}. Kamu punya <span className="num">{have}</span>. Upah <span className="num">{quest.reward}</span> koin.
      </p>
      <button
        type="button"
        className="pv-quest-btn"
        onClick={onComplete}
        disabled={!enough}
        aria-label={enough ? `Selesaikan permintaan ${quest.npc}` : `Belum cukup ${cropDef(quest.crop).name.toLowerCase()}`}
      >
        {enough ? 'Serahkan hasil' : 'Belum cukup'}
      </button>
    </div>
  );
}

export function HelpDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} title="Cara bermain Lembah" onClose={onClose}>
      <div className="pv-help">
        <p>Tanam benih, siram, lalu lanjut ke hari berikutnya. Tanaman hanya tumbuh bila disiram. Panen, jual, dan penuhi permintaan tetangga.</p>
        <ul className="pv-help-list">
          {CROPS.map((crop) => (
            <li key={crop.id}>
              <strong>{crop.name}</strong>: {crop.days} hari, benih {crop.seed}, jual {crop.value}. Tumbuh di musim {crop.seasons.join(' dan ')}.
            </li>
          ))}
        </ul>
        <p>Musim berganti tiap 10 hari. Tanaman yang tidak tahan cuaca baru akan layu. Sebelum musim dingin, sisa panen di gudang terjual otomatis. Ternak memberi telur dan susu setiap pagi.</p>
        <p className="pv-help-keys">Panah atau WASD memindah petak. Spasi memakai alat. Tombol 1 sampai 5 memilih alat, termasuk jual. N hari berikutnya, J juga menjual semua hasil, Esc menutup panel atau membuka bantuan.</p>
      </div>
    </Modal>
  );
}

export function ResetDialog({ open, onClose, onReset }: { open: boolean; onClose: () => void; onReset: () => void }) {
  return (
    <Modal open={open} title="Mulai desa baru?" onClose={onClose}>
      <div className="pv-reset">
        <p>Semua kebun, ternak, dan koin akan dihapus dan diganti desa baru hari pertama. Tindakan ini tidak bisa dibatalkan.</p>
        <div className="pv-reset-actions">
          <Button variant="secondary" onClick={onClose}>Batal</Button>
          <Button variant="primary" onClick={onReset}>Mulai desa baru</Button>
        </div>
      </div>
    </Modal>
  );
}
