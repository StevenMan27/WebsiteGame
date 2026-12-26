import { useEffect } from 'react';
import type { MutableRefObject, RefObject } from 'react';
import { Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { formatNumber } from '../../engine/format';
import { CONTENT_PX, CREATURES, MAX_DEPTH, ZONES, creatureIndex } from './seaData';
import type { SeaZone } from './seaData';

/* ---------- Input: keyboard, wheel and pointer drag move the descent target ---------- */

const PX_PER_TICK = 90;

function clampPx(px: number): number {
  return Math.min(CONTENT_PX, Math.max(0, px));
}

export interface SeaInputOptions {
  wrapRef: RefObject<HTMLDivElement | null>;
  targetRef: MutableRefObject<number>;
  selectedNow: MutableRefObject<string | null>;
  setDepthTarget: (px: number) => void;
  jumpTo: (meters: number) => void;
  closeCard: () => void;
}

export function useSeaInput({ wrapRef, targetRef, selectedNow, setDepthTarget, jumpTo, closeCard }: SeaInputOptions): void {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = event.key;
      if (key === 'Escape' && selectedNow.current) {
        event.preventDefault();
        closeCard();
        return;
      }
      if (event.target instanceof HTMLElement && event.target.closest('.sea-card')) return;
      if (key === 'ArrowDown' || key === 'PageDown') {
        event.preventDefault();
        setDepthTarget(targetRef.current + PX_PER_TICK);
      } else if (key === 'ArrowUp' || key === 'PageUp') {
        event.preventDefault();
        setDepthTarget(targetRef.current - PX_PER_TICK);
      } else if (key === 'Home') {
        event.preventDefault();
        setDepthTarget(0);
      } else if (key === 'End') {
        event.preventDefault();
        setDepthTarget(CONTENT_PX);
      } else if (/^[1-6]$/.test(key)) {
        const zone = ZONES[Number(key) - 1];
        if (zone) {
          event.preventDefault();
          jumpTo(zone.start + 1);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeCard, jumpTo, selectedNow, setDepthTarget, targetRef]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let drag: { id: number; y: number } | null = null;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setDepthTarget(targetRef.current + event.deltaY * 0.8);
    };
    const onDown = (event: PointerEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest('button')) return;
      drag = { id: event.pointerId, y: event.clientY };
      try {
        el.setPointerCapture(event.pointerId);
      } catch {
        drag = null;
      }
    };
    const onMove = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      const dy = drag.y - event.clientY;
      drag.y = event.clientY;
      setDepthTarget(clampPx(targetRef.current + dy * 1.6));
    };
    const onUp = () => {
      drag = null;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    };
  }, [setDepthTarget, targetRef, wrapRef]);
}

/* ---------- Overlay pieces: HUD, zone markers, hotspots, notice, controls ---------- */

export interface Spot {
  id: string;
  x: number;
  y: number;
  alpha: number;
}

export function DepthHud({ depth, zone }: { depth: number; zone: SeaZone }) {
  return (
    <div className="sea-hud" role="group" aria-label="Status kedalaman">
      <p className="sea-depth num" aria-live="polite" aria-atomic="true">
        {formatNumber(depth)}
        <span className="sea-depth-unit">m</span>
      </p>
      <p className="sea-zone">{zone.name}</p>
      <p className="sea-zone-note">{zone.note}</p>
    </div>
  );
}

export function ZoneMarkers({ currentId, onJump }: { currentId: string; onJump: (meters: number) => void }) {
  return (
    <div className="sea-markers" role="group" aria-label="Lompat ke zona">
      {ZONES.map((zone, index) => (
        <button
          key={zone.id}
          type="button"
          className="sea-marker"
          aria-current={zone.id === currentId ? 'true' : 'false'}
          aria-label={`Zona ${index + 1}: ${zone.name}, ${formatNumber(zone.start)} sampai ${formatNumber(zone.end)} meter`}
          onClick={() => onJump(zone.start + 1)}
        >
          <span className="sea-marker-index num" aria-hidden="true">{index + 1}</span>
          {zone.short}
        </button>
      ))}
    </div>
  );
}

export function Hotspots({ spots, onPick }: { spots: Spot[]; onPick: (id: string) => void }) {
  return (
    <div className="sea-hotspots" aria-label="Makhluk yang terlihat">
      {spots.map((spot) => {
        const creature = CREATURES[creatureIndex(spot.id)];
        if (!creature) return null;
        return (
          <button
            key={spot.id}
            type="button"
            className="sea-hotspot"
            style={{ left: `${spot.x}px`, top: `${spot.y}px`, opacity: spot.alpha }}
            aria-label={`Lihat fakta ${creature.name}, ${formatNumber(creature.depthM)} meter`}
            onClick={() => onPick(creature.id)}
          />
        );
      })}
    </div>
  );
}

export function BottomNotice({ foundCount }: { foundCount: number }) {
  return (
    <div className="sea-done" role="status">
      <p className="sea-done-title">Dasar Palung Mariana, {formatNumber(MAX_DEPTH)} meter.</p>
      <p className="sea-done-note">
        {formatNumber(foundCount)} dari {formatNumber(CREATURES.length)} makhluk ditemukan.
      </p>
    </div>
  );
}

export interface SeaControlsProps {
  muted: boolean;
  paused: boolean;
  onMute: () => void;
  onPause: () => void;
  onReset: () => void;
}

export function SeaControls({ muted, paused, onMute, onPause, onReset }: SeaControlsProps) {
  return (
    <div className="sea-controls">
      <button
        type="button"
        className="sea-btn"
        aria-pressed={muted}
        aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
        onClick={onMute}
      >
        {muted ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
      </button>
      <button
        type="button"
        className="sea-btn"
        aria-pressed={paused}
        aria-label={paused ? 'Lanjutkan partikel' : 'Jeda partikel'}
        onClick={onPause}
      >
        <span className="sea-btn-word">{paused ? 'Jalan' : 'Jeda'}</span>
      </button>
      <button type="button" className="sea-btn" aria-label="Kembali ke permukaan" onClick={onReset}>
        <RotateCcw size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
