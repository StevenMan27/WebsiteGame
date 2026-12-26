import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useCanvas } from '../../engine/canvas';
import { useGameLoop } from '../../engine/loop';
import { useSound } from '../../engine/sound';
import { useApp } from '../../app/providers/AppProvider';
import { clamp } from '../../engine/math';
import { GAMES } from '../../registry/gamesRegistry';
import type { GameMeta } from '../../registry/types';
import { CreatureCard } from './CreatureCard';
import { createScene, creatureSpot, renderScene, smoothDepth, updateParticles, LOW_POWER_WIDTH } from './SeaCanvas';
import type { Scene } from './SeaCanvas';
import { BottomNotice, DepthHud, Hotspots, SeaControls, ZoneMarkers, useSeaInput } from './SeaChrome';
import type { Spot } from './SeaChrome';
import { CONTENT_PX, CREATURES, MAX_DEPTH, colorAt, creatureIndex, depthToPx, loadProgress, pxToDepth, saveProgress, zoneAt } from './seaData';
import './deepsea.css';

const FALLBACK_META: GameMeta = {
  slug: 'the-deep-sea',
  name: 'Kedalaman',
  tagline: 'Turun 11 km, temui yang tanpa cahaya.',
  description: '',
  category: 'ruang',
  shell: 'immersive',
  priority: 'A',
  batch: 1,
  cover: 'images/covers/the-deep-sea.webp',
  hero: 'images/heroes/the-deep-sea.webp',
  controls: [{ action: 'Turun', keys: ['Gulir', 'Seret'] }],
  duration: 'medium',
  hasAudio: true,
  supportsKeyboard: true,
  supportsTouch: true,
  addedAt: '2026-12-26',
  version: '2.0.0',
};

const META: GameMeta = GAMES.find((game) => game.meta.slug === 'the-deep-sea')?.meta ?? FALLBACK_META;

export default function TheDeepSea() {
  const { reducedMotion } = useApp();
  const sound = useSound();
  const saved = useMemo(loadProgress, []);
  // Keep audio calls stable so pointer listeners do not rebind on every render.
  const toneRef = useRef(sound.tone);
  useEffect(() => {
    toneRef.current = sound.tone;
  }, [sound.tone]);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene>(createScene());
  const targetRef = useRef(depthToPx(saved.depth));
  if (sceneRef.current.depthPx === 0 && saved.depth > 0) {
    sceneRef.current.depthPx = depthToPx(saved.depth);
    sceneRef.current.color = colorAt(saved.depth);
  }
  const spotTimer = useRef(0);
  const foundRef = useRef<Set<string>>(new Set(saved.found));
  const zoneRef = useRef(zoneAt(saved.depth).id);
  const announceRef = useRef(Math.floor(saved.depth / 500));
  const depthNow = useRef(saved.depth);
  const selectedNow = useRef<string | null>(null);

  const [depth, setDepth] = useState(saved.depth);
  const [selected, setSelected] = useState<string | null>(null);
  const [foundCount, setFoundCount] = useState(saved.found.length);
  const [spots, setSpots] = useState<Spot[]>([]);
  const [surfaceHint, setSurfaceHint] = useState(saved.depth < 20);
  const [paused, setPaused] = useState(false);

  useCanvas(canvasRef, ({ width, height, dpr }) => {
    const scene = sceneRef.current;
    scene.width = width;
    scene.height = height;
    scene.dpr = dpr;
  });

  const syncDisplay = useCallback((next: number) => {
    depthNow.current = next;
    const zone = zoneAt(next);
    if (zone.id !== zoneRef.current) {
      zoneRef.current = zone.id;
      toneRef.current({ freq: 60, duration: 2, type: 'sine', gain: 0.16, slideTo: 44, attack: 0.25 });
    }
    const bucket = Math.floor(next / 500);
    if (bucket !== announceRef.current) {
      announceRef.current = bucket;
      setDepth(Math.round(next));
    }
    if (next >= 6) setSurfaceHint(false);
  }, []);

  const setDepthTarget = useCallback((px: number) => {
    targetRef.current = clamp(px, 0, CONTENT_PX);
    syncDisplay(pxToDepth(targetRef.current));
  }, [syncDisplay]);

  const jumpTo = useCallback((meters: number) => {
    setDepthTarget(depthToPx(clamp(meters, 0, MAX_DEPTH)));
  }, [setDepthTarget]);

  const openCreature = useCallback((id: string) => {
    setSelected(id);
    selectedNow.current = id;
    toneRef.current({ freq: 520, duration: 0.12, type: 'sine', gain: 0.14 });
    if (!foundRef.current.has(id)) {
      foundRef.current.add(id);
      setFoundCount(foundRef.current.size);
    }
  }, []);

  const closeCard = useCallback(() => {
    setSelected(null);
    selectedNow.current = null;
  }, []);

  const step = useCallback((dir: 1 | -1) => {
    const current = selectedNow.current;
    const index = current ? creatureIndex(current) : -1;
    const next = CREATURES[(index + dir + CREATURES.length) % CREATURES.length];
    if (next) openCreature(next.id);
  }, [openCreature]);

  const reset = useCallback(() => {
    foundRef.current.clear();
    setFoundCount(0);
    closeCard();
    announceRef.current = 0;
    zoneRef.current = zoneAt(0).id;
    setDepthTarget(0);
    setDepth(0);
    setSurfaceHint(true);
    saveProgress({ depth: 0, found: [] });
  }, [closeCard, setDepthTarget]);

  useSeaInput({
    wrapRef,
    targetRef,
    selectedNow,
    setDepthTarget,
    jumpTo,
    closeCard,
  });

  useGameLoop(
    (dt, elapsed) => {
      const scene = sceneRef.current;
      if (scene.width <= 1) return;
      smoothDepth(scene, targetRef.current, dt, reducedMotion);
      updateParticles(scene, dt, scene.width < LOW_POWER_WIDTH);
      renderScene(
        canvasRef.current?.getContext('2d') ?? null,
        scene,
        reducedMotion ? 0 : elapsed,
        foundRef.current,
        selectedNow.current,
        reducedMotion,
      );
      syncDisplay(pxToDepth(scene.depthPx));

      spotTimer.current += dt;
      if (spotTimer.current >= 0.1) {
        spotTimer.current = 0;
        const list: Spot[] = [];
        for (const c of CREATURES) {
          const spot = creatureSpot(c, scene.depthPx, scene.width, scene.height, reducedMotion ? 0 : elapsed);
          if (spot && spot.alpha > 0.15) list.push({ id: c.id, x: spot.x, y: spot.y, alpha: spot.alpha });
        }
        setSpots(list);
      }
    },
    { paused },
  );

  // Persist quietly when the tab is hidden or on unmount.
  useEffect(() => {
    const write = () => saveProgress({ depth: Math.round(depthNow.current), found: Array.from(foundRef.current) });
    const onHidden = () => {
      if (document.hidden) write();
    };
    document.addEventListener('visibilitychange', onHidden);
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      write();
    };
  }, []);

  const zone = zoneAt(depth);
  const selectedCreature = selected ? CREATURES[creatureIndex(selected)] : undefined;
  const atBottom = depth >= MAX_DEPTH - 4;

  return (
    <div
      ref={wrapRef}
      className="sea-root"
      data-paused={paused}
      aria-label="Turun ke palung laut"
      role="application"
    >
      <canvas ref={canvasRef} className="sea-canvas" aria-hidden="true" />
      <div className="sea-water-glow" aria-hidden="true" />

      <DepthHud depth={depth} zone={zone} />
      {surfaceHint ? <p className="sea-scroll-hint">Gulir atau seret untuk turun</p> : null}
      <Hotspots spots={spots} onPick={openCreature} />
      <ZoneMarkers currentId={zone.id} onJump={jumpTo} />

      {selectedCreature ? (
        <CreatureCard
          creature={selectedCreature}
          meta={META}
          index={creatureIndex(selectedCreature.id)}
          total={CREATURES.length}
          onClose={closeCard}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      ) : null}

      {atBottom && !selectedCreature ? <BottomNotice foundCount={foundCount} /> : null}

      <SeaControls
        muted={sound.muted}
        paused={paused}
        onMute={sound.toggleMute}
        onPause={() => setPaused((value) => !value)}
        onReset={reset}
      />
    </div>
  );
}
