import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUp, CircleHelp, Maximize2, Minimize2, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { formatDecimal } from '../../engine/format';
import { useScaleCanvas } from './Canvas';
import { useScaleGame } from './engine';
import { CATEGORIES, LAST, MILESTONES, SCALE } from './scaleData';
import './styles.css';

const SUPERSCRIPT: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};

// Renders the order of magnitude as 10 raised to a true superscript, e.g. 10⁷.
function formatPower(exponent: number): string {
  const digits = formatDecimal(exponent, 0);
  const sup = Array.from(digits, (ch) => SUPERSCRIPT[ch] ?? ch).join('');
  return `10${sup} m`;
}

// Skala: satu penggaris raksasa dari sebutir debu sampai alam semesta teramati.
export default function SizeOfSpace() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const game = useScaleGame(rootRef);
  useScaleCanvas(canvasRef, game.index, game.reduced);
  const { index, visited, atEnd, guideOpen, closeGuide, jump, step, reset } = game;
  const object = SCALE[index];

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.dataset.cat = 'ruang';
    return () => {
      delete root.dataset.cat;
    };
  }, []);

  if (!object) return null;
  const category = CATEGORIES.find((item) => item.id === object.category);
  const power = Math.log10(object.sizeM);
  const fill = `${((index / LAST) * 100).toFixed(1)}%`;

  return (
    <div
      ref={rootRef}
      className="scale-root"
      role="region"
      data-reduced={game.reduced ? 'true' : 'false'}
      aria-label="Penggaris skala alam semesta"
      {...game.pointerHandlers}
    >
      <canvas
        ref={canvasRef}
        className="scale-canvas"
        role="img"
        aria-label={`${object.name} pada skala ${object.sizeLabel}`}
      />

      <div className="scale-readout-block">
        <p className="scale-kicker">{category ? category.label : object.category}</p>
        <h2 className="scale-name">{object.name}</h2>
        <p className="scale-size num">{object.sizeLabel}</p>
      </div>

      {atEnd ? (
        <div className="scale-end" role="status">
          <p className="scale-end-title">Kamu sudah sampai di tepi cahaya.</p>
          <button type="button" className="scale-btn scale-btn-wide" onClick={reset}>
            <RotateCcw size={18} aria-hidden="true" />
            Kembali ke debu
          </button>
        </div>
      ) : (
        <div className="scale-fact" aria-hidden="true">
          <span className="scale-chip">{category ? category.label : object.category}</span>
          <p className="scale-fact-text">{object.fact}</p>
          <p className="scale-fact-size num">
            {object.sizeLabel} <span className="scale-fact-power">{formatPower(power)}</span>
          </p>
        </div>
      )}

      <aside className="scale-panel" aria-label="Penggaris skala">
        <div className="scale-panel-inner">
          <ol className="scale-track" aria-label="Lompat ke landmark">
            {MILESTONES.map((mark, order) => (
              <li key={mark.index}>
                <button
                  type="button"
                  className="scale-mark"
                  aria-current={mark.index === index ? 'step' : undefined}
                  onClick={() => jump(mark.index)}
                >
                  <span className="scale-mark-key num" aria-hidden="true">
                    {order + 1}
                  </span>
                  <span className="scale-mark-name">{mark.label}</span>
                  <span className="scale-mark-dot" data-seen={visited.has(mark.index) || undefined} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
          <div className="scale-progress" aria-hidden="true">
            <span className="scale-progress-fill" style={{ width: fill }} />
          </div>
          <p className="scale-readout num">
            {formatDecimal(power, 1)} <span className="scale-readout-unit">skala log</span>
          </p>
          <div className="scale-buttons">
            <button type="button" className="scale-btn" onClick={() => step(1)} disabled={index === LAST} aria-label="Zoom ke objek yang lebih besar">
              <ArrowUp size={18} aria-hidden="true" />
            </button>
            <button type="button" className="scale-btn" onClick={() => step(-1)} disabled={index === 0} aria-label="Zoom ke objek yang lebih kecil">
              <ArrowDown size={18} aria-hidden="true" />
            </button>
          </div>
          <p className="scale-hint" aria-hidden="true">
            Gulir, geser, atau panah untuk bergerak. Tekan 1 sampai 9 untuk lompat.
          </p>
        </div>
      </aside>

      <div className="scale-controls" role="toolbar" aria-label="Kontrol tampilan" aria-orientation="vertical">
        <button
          type="button"
          className="scale-btn"
          onClick={game.toggleMute}
          aria-pressed={game.muted}
          aria-label={game.muted ? 'Nyalakan suara' : 'Matikan suara'}
        >
          {game.muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
        </button>
        <button
          type="button"
          className="scale-btn"
          onClick={game.toggleFullscreen}
          aria-pressed={game.fullscreen}
          aria-label={game.fullscreen ? 'Keluar dari layar penuh' : 'Layar penuh'}
        >
          {game.fullscreen ? <Minimize2 size={18} aria-hidden="true" /> : <Maximize2 size={18} aria-hidden="true" />}
        </button>
        <button type="button" className="scale-btn" onClick={reset} aria-label="Mulai dari awal">
          <RotateCcw size={18} aria-hidden="true" />
        </button>
        <button type="button" className="scale-btn" onClick={game.openGuide} aria-label="Buka panduan" aria-keyshortcuts="?">
          <CircleHelp size={18} aria-hidden="true" />
        </button>
      </div>

      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {`Skala ${index + 1} dari ${SCALE.length}: ${object.name}, ${object.sizeLabel}. ${object.fact}`}
      </span>

      <Modal open={guideOpen} title="Cara membaca penggaris" onClose={closeGuide}>
        <ul className="scale-guide-list">
          <li>Gulir ke bawah atau tekan panah bawah untuk masuk ke objek yang lebih besar.</li>
          <li>Gulir ke atas atau tekan panah atas untuk kembali ke objek yang lebih kecil.</li>
          <li>Seret layar ke atas atau ke bawah, atau ketuk landmark di panel kanan.</li>
          <li>Tekan 1 sampai 9 untuk melompat ke landmark, F untuk layar penuh, dan ? untuk membuka panduan ini.</li>
        </ul>
      </Modal>
    </div>
  );
}
