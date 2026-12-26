// Lembah: a cozy pixel valley sim. Plant, water, harvest, sell and keep the
// neighbours fed through four seasons. This file owns state and orchestration.
import { useCallback, useEffect, useRef, useState } from 'react';
import { CircleQuestionMark, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../../app/providers/AppProvider';
import { useSound } from '../../engine/sound';
import { formatNumber } from '../../engine/format';
import { advanceDay, buyAnimal, buySeed, completeQuest, currentQuest, freshValley, loadValley, saveValley, sellProduce, useTool } from './economy';
import { FarmGrid, SeasonStrip, playCue } from './FarmGrid';
import { HudBar, HelpDialog, PanelBody, ResetDialog, Toolbar } from './Toolbar';
import type { Panel } from './Toolbar';
import { cropDef, seasonOf } from './crops';
import type { Crop, GameEvent, Season, SoundEvent, Tone, Tool, ValleyState } from './crops';
import './valley.css';

const TOOL_KEYS: Readonly<Record<string, Tool>> = { '1': 'hoe', '2': 'seed', '3': 'water', '4': 'harvest', '5': 'sell' };
const FADE_MS = 600;
const GRID_COLS = 4;
const GRID_ROWS = 3;

function toolLabel(tool: Tool): string {
  return { hoe: 'cangkul', seed: 'benih', water: 'siram', harvest: 'panen', sell: 'jual' }[tool];
}
interface Notice { text: string; tone: Tone; nonce: number }

export default function PixelValleySim() {
  const { reducedMotion } = useApp();
  const sound = useSound();
  const toneRef = useRef(sound.tone);
  const seqRef = useRef(sound.sequence);
  const noiseRef = useRef(sound.noise);
  useEffect(() => {
    toneRef.current = sound.tone;
    seqRef.current = sound.sequence;
    noiseRef.current = sound.noise;
  }, [sound.tone, sound.sequence, sound.noise]);

  const [state, setState] = useState<ValleyState>(loadValley);
  const stateRef = useRef(state);
  stateRef.current = state;
  const [selected, setSelected] = useState(0);
  const [tool, setTool] = useState<Tool>('seed');
  const [seed, setSeed] = useState<Crop>('carrot');
  const [panel, setPanel] = useState<Panel>(null);
  const [announce, setAnnounce] = useState('Selamat datang di Lembah. Tanam benih di petak.');
  const [notice, setNotice] = useState<Notice | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [fade, setFade] = useState<Season | null>(null);
  const [burst, setBurst] = useState(0);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const nonceRef = useRef(0);
  const fadeTimer = useRef(0);
  const burstTimer = useRef(0);

  useEffect(() => {
    saveValley(state);
  }, [state]);

  const flash = useCallback((text: string, tone: Tone) => {
    nonceRef.current += 1;
    setNotice({ text, tone, nonce: nonceRef.current });
    setAnnounce(text);
  }, []);

  const applyEvents = useCallback((events: GameEvent[]) => {
    let text: string | null = null;
    let tone: Tone = 'ok';
    let soundEvent: SoundEvent | null = null;
    for (const event of events) {
      if (event.kind === 'message') { text = event.text; tone = event.tone; }
      else if (event.kind === 'sound') soundEvent = event.event;
    }
    playCue(soundEvent, { tone: toneRef.current, sequence: seqRef.current, noise: noiseRef.current });
    if (text) flash(text, tone);
    const seasonEvent = events.find((event) => event.kind === 'season');
    if (seasonEvent && seasonEvent.kind === 'season' && !reducedMotion) {
      setFade(seasonEvent.next);
      window.clearTimeout(fadeTimer.current);
      fadeTimer.current = window.setTimeout(() => setFade(null), FADE_MS);
    }
  }, [flash, reducedMotion]);

  const commit = useCallback((next: ValleyState, events: GameEvent[]) => {
    setState(next);
    applyEvents(events);
  }, [applyEvents]);

  const useAt = useCallback((index: number, activeTool: Tool) => {
    if (activeTool === 'sell') {
      const sold = sellProduce(stateRef.current);
      commit(sold.state, sold.events);
      return;
    }
    setSelected(index);
    const result = useTool(stateRef.current, index, activeTool, seed);
    if (result.events.length === 0) return;
    const harvested = result.events.some((event) => event.kind === 'sound' && event.event === 'harvest');
    commit(result.state, result.events);
    if (harvested && !reducedMotion) {
      setBurst(1);
      window.clearTimeout(burstTimer.current);
      burstTimer.current = window.setTimeout(() => setBurst(0), 460);
    }
  }, [commit, reducedMotion, seed]);

  const usePicked = useCallback((index: number) => {
    if (tool === 'sell') {
      setSelected(index);
      return;
    }
    useAt(index, tool);
  }, [tool, useAt]);

  const nextDay = useCallback(() => {
    const result = advanceDay(stateRef.current);
    commit(result.state, result.events);
  }, [commit]);

  const pickTool = useCallback((next: Tool) => {
    setTool(next);
    if (next === 'sell') setAnnounce('Alat: jual. Tekan spasi atau J untuk menjual semua hasil gudang.');
    else setAnnounce(`Alat: ${toolLabel(next)}.`);
  }, []);

  const pickSeed = useCallback((crop: Crop) => {
    setSeed(crop);
    setAnnounce(`Benih ${cropDef(crop).name.toLowerCase()} dipilih. Stok ${stateRef.current.seeds[crop]}.`);
  }, []);

  const buySeedAt = useCallback((crop: Crop, quantity: number) => {
    const result = buySeed(stateRef.current, crop, quantity);
    commit(result.state, result.events);
  }, [commit]);

  const buyAnimalAt = useCallback((kind: 'chicken' | 'cow') => {
    const result = buyAnimal(stateRef.current, kind);
    commit(result.state, result.events);
  }, [commit]);

  const deliver = useCallback(() => {
    const result = completeQuest(stateRef.current);
    commit(result.state, result.events);
  }, [commit]);

  const reset = useCallback(() => {
    setResetOpen(false);
    const fresh = freshValley();
    setState(fresh);
    setSelected(0);
    setTool('seed');
    setSeed('carrot');
    setPanel(null);
    flash('Desa baru dimulai. Hari 1, musim semi.', 'ok');
    seqRef.current([392, 523.25, 659.25], { duration: 0.3, gain: 0.07, gap: 0.12, type: 'triangle' });
  }, [flash]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.closest('input') || target.closest('textarea') || target.closest('dialog'))) return;
      if (event.key === ' ') {
        const onTile = target instanceof Element && target.closest('.pv-cell') !== null;
        if (!onTile) event.preventDefault();
      }
      const move = (dx: number, dy: number) => {
        setSelected((prev) => {
          const col = Math.max(0, Math.min(GRID_COLS - 1, (prev % GRID_COLS) + dx));
          const row = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(prev / GRID_COLS) + dy));
          const next = row * GRID_COLS + col;
          setAnnounce(`Petak ${next + 1} terpilih.`);
          requestAnimationFrame(() => gridRef.current?.querySelector<HTMLElement>(`[data-index="${next}"]`)?.focus({ preventScroll: true }));
          return next;
        });
      };
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') { event.preventDefault(); move(-1, 0); }
      else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') { event.preventDefault(); move(1, 0); }
      else if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') { event.preventDefault(); move(0, -1); }
      else if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') { event.preventDefault(); move(0, 1); }
      else if (event.key === ' ') { useAt(selected, tool); }
      else if (TOOL_KEYS[event.key]) { event.preventDefault(); pickTool(TOOL_KEYS[event.key] ?? 'seed'); }
      else if (event.key === 'n' || event.key === 'N') { event.preventDefault(); nextDay(); }
      else if (event.key === 'j' || event.key === 'J') { event.preventDefault(); useAt(selected, 'sell'); }
      else if (event.key === 'Escape') {
        event.preventDefault();
        if (resetOpen) setResetOpen(false);
        else if (panel) setPanel(null);
        else setHelpOpen(true);
      } else if (event.key === '?') { event.preventDefault(); setHelpOpen(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nextDay, panel, pickTool, resetOpen, selected, tool, useAt]);

  useEffect(() => {
    return () => { window.clearTimeout(fadeTimer.current); window.clearTimeout(burstTimer.current); };
  }, []);

  const quest = currentQuest(state);
  const season = seasonOf(state.day);
  const nextLabel = `Lanjut ke hari ${formatNumber(state.day + 1)}`;

  return (
    <div className="pv-root" data-cat="cerita" data-season={season.id} role="application" aria-label="Lembah, simulasi kebun empat musim">
      <div className="pv-head">
        <div className="pv-head-copy">
          <p className="pv-kicker">Lembah</p>
          <p className="pv-sub">Hari {formatNumber(state.day)}. Musim {season.name.toLowerCase()}. {season.note}</p>
        </div>
        <div className="pv-head-actions">
          <button type="button" className="pv-icon-btn" aria-pressed={sound.muted} aria-label={sound.muted ? 'Nyalakan suara' : 'Matikan suara'} onClick={sound.toggleMute}>
            {sound.muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
          </button>
          <button type="button" className="pv-icon-btn" aria-label="Cara bermain" aria-keyshortcuts="?" onClick={() => setHelpOpen(true)}>
            <CircleQuestionMark size={18} aria-hidden="true" />
          </button>
          <button type="button" className="pv-icon-btn" aria-label="Mulai desa baru" onClick={() => setResetOpen(true)}>
            <RotateCcw size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <HudBar state={state} />

      <FarmGrid gridRef={gridRef} state={state} selected={selected} tool={tool} calm={reducedMotion} burst={burst} announce={announce} onSelect={setSelected} onUse={usePicked} />

      <SeasonStrip state={state} nextLabel={nextLabel} onNextDay={nextDay} />

      {quest ? (
        <p className="pv-quest-peek"><span className="pv-quest-peek-npc">{quest.npc}:</span> butuh {formatNumber(quest.need)} {cropDef(quest.crop).name.toLowerCase()}, upah {formatNumber(quest.reward)} koin.</p>
      ) : (
        <p className="pv-quest-peek">Semua permintaan tetangga selesai. Lembah tenang.</p>
      )}

      <Toolbar tool={tool} seed={seed} state={state} panel={panel} onTool={pickTool} onSeed={pickSeed} onPanel={setPanel} />

      {panel ? <PanelBody panel={panel} state={state} onBuySeed={buySeedAt} onBuyAnimal={buyAnimalAt} onComplete={deliver} /> : null}

      <p className="pv-note" role="status" data-tone={notice?.tone ?? 'ok'}>
        {notice ? notice.text : 'Pilih petak, pilih alat, lalu tekan spasi atau ketuk petak.'}
      </p>

      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
      <ResetDialog open={resetOpen} onClose={() => setResetOpen(false)} onReset={reset} />

      {fade ? <div className="pv-fade" data-season={fade} aria-hidden="true" /> : null}
    </div>
  );
}
