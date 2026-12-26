import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { useApp } from '../../app/providers/AppProvider';
import { useSound } from '../../engine/sound';
import { elementByKey, loadSand, persistSand } from './elements';
import { Palette, ReactionGuide } from './Palette';
import { SandCanvas } from './SandCanvas';
import { clearGrid } from './sim';
import { MAX_BRUSH, MIN_BRUSH } from './types';
import type { ElementId, SandStats } from './types';
import './sand.css';

const EMPTY_STATS: SandStats = { particles: 0, fire: 0, lava: 0, frame: 0 };
const KEY_ELEMENTS: Readonly<Record<string, ElementId>> = {
  '1': 'sand',
  '2': 'water',
  '3': 'fire',
  '4': 'wood',
  '5': 'stone',
  '6': 'oil',
  '7': 'acid',
  '8': 'plant',
  '9': 'ice',
  '0': 'lava',
};

function downloadCanvas(canvas: HTMLCanvasElement): void {
  try {
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = 'pasir-fragmen.png';
    link.click();
  } catch {
    // A tainted canvas cannot be exported; drawing keeps working.
  }
}

export default function KineticSandSandbox() {
  const { reducedMotion } = useApp();
  const { tone, noise, muted, toggleMute } = useSound();
  const initial = useMemo(loadSand, []);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<Uint8Array>(initial.grid);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [element, setElement] = useState<ElementId>(initial.save.element);
  const [brush, setBrush] = useState(initial.save.brush);
  const [paused, setPaused] = useState(false);
  const [erase, setErase] = useState(false);
  const [guideOpen, setGuideOpen] = useState(!initial.save.guideSeen);
  const [stats, setStats] = useState<SandStats>(EMPTY_STATS);
  const [fps, setFps] = useState(60);
  const [cursor, setCursor] = useState({ x: 80, y: 60, visible: false });
  const [saved, setSaved] = useState(false);
  const [announce, setAnnounce] = useState('');

  const selected = elementByKey(element);
  const stateRef = useRef({ element, brush, guideSeen: initial.save.guideSeen });
  stateRef.current.element = element;
  stateRef.current.brush = brush;
  useEffect(() => {
    stateRef.current.guideSeen = !guideOpen;
  }, [guideOpen]);

  const onStats = useCallback((next: SandStats) => {
    setStats((prev) =>
      prev.particles === next.particles && prev.fire === next.fire && prev.lava === next.lava ? prev : next,
    );
  }, []);

  const onCursor = useCallback((x: number, y: number, visible: boolean) => {
    setCursor((prev) => (prev.x === x && prev.y === y && prev.visible === visible ? prev : { x, y, visible }));
  }, []);

  const onFps = useCallback((value: number) => {
    setFps((prev) => (prev === value ? prev : value));
  }, []);

  const persist = useCallback((seen: boolean) => {
    const now = stateRef.current;
    persistSand(gridRef.current, now.element, now.brush, seen);
  }, []);

  const selectElement = useCallback((id: ElementId) => {
    const def = elementByKey(id);
    setElement(id);
    setErase(false);
    setAnnounce(`Elemen dipilih: ${def.name}. ${def.hint}`);
    tone({ freq: 520 + def.code * 24, duration: 0.08, gain: 0.06, type: 'sine' });
  }, [tone]);

  const setBrushSize = useCallback((size: number) => {
    setBrush(Math.min(MAX_BRUSH, Math.max(MIN_BRUSH, size)));
  }, []);

  const clearAll = useCallback(() => {
    clearGrid(gridRef.current);
    setAnnounce('Kanvas dibersihkan.');
    noise({ duration: 0.18, gain: 0.08, filterFreq: 700 });
    persist(stateRef.current.guideSeen);
  }, [noise, persist]);

  const saveImage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    downloadCanvas(canvas);
    setSaved(true);
    setAnnounce('Gambar kanvas disimpan.');
    tone({ freq: 880, duration: 0.12, gain: 0.08, type: 'triangle' });
    window.setTimeout(() => setSaved(false), 1600);
  }, [tone]);

  const toggleErase = useCallback(() => {
    setErase((value) => {
      setAnnounce(value ? `Penghapus nonaktif. Elemen ${elementByKey(stateRef.current.element).name}.` : 'Penghapus aktif. Seret untuk menghapus.');
      return !value;
    });
  }, []);

  const togglePause = useCallback(() => {
    setPaused((value) => {
      setAnnounce(value ? 'Simulasi berjalan.' : 'Simulasi dijeda.');
      return !value;
    });
  }, []);

  const openGuide = useCallback(() => setGuideOpen(true), []);
  const closeGuide = useCallback(() => {
    setGuideOpen(false);
    persist(true);
  }, [persist]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.closest('input') || target.closest('dialog'))) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const elementKey = KEY_ELEMENTS[event.key];
      if (elementKey) {
        event.preventDefault();
        selectElement(elementKey);
      } else if (event.key === 'p' || event.key === 'P') {
        event.preventDefault();
        togglePause();
      } else if (event.key === 'c' || event.key === 'C') {
        event.preventDefault();
        clearAll();
      } else if (event.key === 's' || event.key === 'S') {
        event.preventDefault();
        saveImage();
      } else if (event.key === 'e' || event.key === 'E') {
        event.preventDefault();
        toggleErase();
      } else if (event.code === 'BracketLeft') {
        event.preventDefault();
        setBrushSize(stateRef.current.brush - 1);
      } else if (event.code === 'BracketRight') {
        event.preventDefault();
        setBrushSize(stateRef.current.brush + 1);
      } else if (event.key === '?') {
        event.preventDefault();
        setGuideOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [clearAll, saveImage, selectElement, setBrushSize, toggleErase, togglePause]);

  useEffect(() => {
    const onHidden = () => {
      if (document.hidden) persist(stateRef.current.guideSeen);
    };
    document.addEventListener('visibilitychange', onHidden);
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      persist(stateRef.current.guideSeen);
    };
  }, [persist]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.dataset.cat = 'alam';
    return () => {
      delete root.dataset.cat;
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="sand-root"
      data-paused={paused ? 'true' : 'false'}
      role="application"
      aria-label="Kotak pasir partikel"
    >
      <div className="sand-stage">
        <SandCanvas
          gridRef={gridRef}
          canvasRef={canvasRef}
          selected={selected}
          erase={erase}
          brush={brush}
          paused={paused}
          calm={reducedMotion}
          onStats={onStats}
          onCursor={onCursor}
          onFps={onFps}
        />
        <div className="sand-stage-top" aria-hidden="true">
          <span className="sand-kicker">Kotak pasir</span>
          <span className="sand-stage-line" />
          <span className="sand-stage-size num">160 x 120</span>
        </div>
        {paused ? <p className="sand-badge" role="status">Dijeda</p> : null}
        {erase ? <p className="sand-badge sand-badge-erase" role="status">Mode hapus</p> : null}
      </div>

      <Palette
        selected={selected}
        brush={brush}
        erase={erase}
        onSelect={selectElement}
        onBrush={setBrushSize}
        onErase={toggleErase}
        onClear={clearAll}
        onSave={saveImage}
        onGuide={openGuide}
        paused={paused}
        muted={muted}
        onPause={togglePause}
        onMute={toggleMute}
        stats={stats}
        fps={fps}
        cursor={cursor}
        saved={saved}
      />

      <p className="sand-reaction">
        <span className="sand-reaction-name">{selected.name}:</span> {selected.hint}
      </p>

      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announce}
      </span>

      <Modal open={guideOpen} title="Cara bermain Pasir" onClose={closeGuide}>
        <ReactionGuide />
      </Modal>
    </div>
  );
}
