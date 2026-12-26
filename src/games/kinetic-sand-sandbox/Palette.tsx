import {
  Blocks,
  Camera,
  CircleHelp,
  Droplets,
  Eraser,
  Flame,
  FlaskConical,
  Mountain,
  Pause,
  Play,
  Snowflake,
  Sprout,
  Trash2,
  TreePine,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { formatNumber } from '../../engine/format';
import { ELEMENTS, REACTIONS } from './elements';
import type { ElementDef, ElementId, SandStats } from './types';

type IconType = ComponentType<{ size?: number | string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

const ICONS: Record<ElementId, IconType> = {
  sand: Wind,
  water: Droplets,
  fire: Flame,
  wood: TreePine,
  stone: Mountain,
  oil: FlaskConical,
  acid: Blocks,
  plant: Sprout,
  ice: Snowflake,
  lava: Flame,
};

export interface PaletteProps {
  selected: ElementDef;
  brush: number;
  erase: boolean;
  onSelect: (id: ElementId) => void;
  onBrush: (size: number) => void;
  onErase: () => void;
  onClear: () => void;
  onSave: () => void;
  onGuide: () => void;
  paused: boolean;
  muted: boolean;
  onPause: () => void;
  onMute: () => void;
  stats: SandStats;
  fps: number;
  cursor: { x: number; y: number; visible: boolean };
  saved: boolean;
}

function PaletteButton({ element, active, onSelect }: { element: ElementDef; active: boolean; onSelect: (id: ElementId) => void }) {
  const Icon = ICONS[element.key];
  return (
    <button
      type="button"
      className="sand-element"
      role="radio"
      aria-checked={active}
      aria-label={`${element.name}, ${element.phase}, tombol ${element.keycap}`}
      tabIndex={active ? 0 : -1}
      onClick={() => onSelect(element.key)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault();
          const index = ELEMENTS.findIndex((item) => item.key === element.key);
          const next = ELEMENTS[(index + 1) % ELEMENTS.length];
          if (next) onSelect(next.key);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          event.preventDefault();
          const index = ELEMENTS.findIndex((item) => item.key === element.key);
          const prev = ELEMENTS[(index - 1 + ELEMENTS.length) % ELEMENTS.length];
          if (prev) onSelect(prev.key);
        }
      }}
    >
      <span className="sand-element-icon" aria-hidden="true">
        <Icon size={18} aria-hidden="true" />
      </span>
      <span className="sand-element-body">
        <span className="sand-element-name">{element.name}</span>
        <span className="sand-element-phase">{element.phase}</span>
      </span>
      <span className="sand-element-key num" aria-hidden="true">
        {element.keycap}
      </span>
    </button>
  );
}

export function Palette(props: PaletteProps) {
  const { selected, brush, erase, onSelect, onBrush, onErase, onClear, onSave, onGuide, paused, muted, onPause, onMute, stats, fps, cursor, saved } = props;
  return (
    <div className="sand-palette" aria-label="Papan alat">
      <div className="sand-elements" role="radiogroup" aria-label="Elemen">
        {ELEMENTS.map((element) => (
          <PaletteButton key={element.key} element={element} active={element.key === selected.key} onSelect={onSelect} />
        ))}
      </div>

      <div className="sand-tools">
        <div className="sand-brush">
          <span className="sand-tool-label">Kuas</span>
          <div className="sand-brush-row" role="group" aria-label="Ukuran kuas">
            {[1, 2, 4, 6, 8].map((size) => (
              <button
                key={size}
                type="button"
                className="sand-chip num"
                aria-pressed={brush === size}
                aria-label={`Kuas ${size}`}
                onClick={() => onBrush(size)}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
        <div className="sand-actions" role="group" aria-label="Aksi">
          <button type="button" className="sand-btn" aria-pressed={paused} aria-label={paused ? 'Lanjutkan simulasi' : 'Jeda simulasi'} onClick={onPause}>
            {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
            <span>{paused ? 'Lanjut' : 'Jeda'}</span>
          </button>
          <button type="button" className="sand-btn" aria-pressed={erase} aria-label={erase ? 'Matikan penghapus' : 'Aktifkan penghapus'} aria-keyshortcuts="E" onClick={onErase}>
            <Eraser size={18} aria-hidden="true" />
            <span>Hapus</span>
          </button>
          <button type="button" className="sand-btn" aria-pressed={muted} aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'} onClick={onMute}>
            {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
          </button>
          <button type="button" className="sand-btn" aria-label="Bersihkan kanvas" onClick={onClear}>
            <Trash2 size={18} aria-hidden="true" />
          </button>
          <button type="button" className="sand-btn" aria-label="Simpan gambar kanvas" onClick={onSave}>
            <Camera size={18} aria-hidden="true" />
          </button>
          <button type="button" className="sand-btn" aria-label="Buka panduan" aria-keyshortcuts="?" onClick={onGuide}>
            <CircleHelp size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="sand-hud" aria-label="Status kotak pasir">
        <span className="sand-hud-item">
          <span className="sand-hud-label">Partikel</span>
          <span className="sand-hud-value num">{formatNumber(stats.particles)}</span>
        </span>
        <span className="sand-hud-item">
          <span className="sand-hud-label">Api</span>
          <span className="sand-hud-value num">{formatNumber(stats.fire)}</span>
        </span>
        <span className="sand-hud-item">
          <span className="sand-hud-label">Lava</span>
          <span className="sand-hud-value num">{formatNumber(stats.lava)}</span>
        </span>
        <span className="sand-hud-item">
          <span className="sand-hud-label">Kursor</span>
          <span className="sand-hud-value num">{cursor.visible ? `${cursor.x}, ${cursor.y}` : 'tersembunyi'}</span>
        </span>
        <span className="sand-hud-item">
          <span className="sand-hud-label">FPS</span>
          <span className="sand-hud-value num">{formatNumber(fps)}</span>
        </span>
        {saved ? <span className="sand-hud-saved" role="status">Tersimpan</span> : null}
      </div>
    </div>
  );
}

export function ReactionGuide() {
  return (
    <div className="sand-guide">
      <p className="sand-guide-intro">Sepuluh elemen, delapan reaksi. Coba satu per satu, lalu campur sesukamu.</p>
      <ul className="sand-guide-list">
        {REACTIONS.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p className="sand-guide-keys">
        Gambar dengan seret. Tombol 1 sampai 0 memilih elemen, P menjeda, C membersihkan, S menyimpan gambar, E kuas penghapus,
        panah menggerakkan kursor, spasi menebar partikel, dan ? membuka panduan ini.
      </p>
    </div>
  );
}
