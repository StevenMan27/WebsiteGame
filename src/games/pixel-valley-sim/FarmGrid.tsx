// Farm stage: a pixel canvas for the scene and an accessible DOM grid laid on
// top of the painted plots. The canvas renders each frame; React only sees the
// selected tile and a short harvest burst nonce.
import { useCallback, useRef } from 'react';
import type { RefObject } from 'react';
import { useCanvas } from '../../engine/canvas';
import { useGameLoop } from '../../engine/loop';
import type { SoundApi } from '../../engine/sound';
import { CANVAS_H, CANVAS_W, COLS, PLOT_CELLS, ROWS, SEASON_DAYS, atRisk, cropDef, seasonDay, seasonOf } from './crops';
import type { Plot, SoundEvent, Tool, ValleyState } from './crops';
import { drawValley } from './render';

const BURST_MS = 460;

export interface CuePlayer {
  tone: SoundApi['tone'];
  sequence: SoundApi['sequence'];
  noise: SoundApi['noise'];
}

// One place for every cue in the valley, so rules stay free of audio calls.
export function playCue(event: SoundEvent | null, fx: CuePlayer): void {
  if (event === 'plant') fx.tone({ freq: 330, duration: 0.08, gain: 0.08, type: 'triangle', slideTo: 440 });
  else if (event === 'water') fx.noise({ duration: 0.3, gain: 0.06, filterFreq: 1500 });
  else if (event === 'harvest') fx.tone({ freq: 600, duration: 0.12, gain: 0.1, type: 'sine', slideTo: 900 });
  else if (event === 'hoe') fx.tone({ freq: 120, duration: 0.12, gain: 0.14, type: 'sine', slideTo: 80 });
  else if (event === 'sell' || event === 'buy') {
    fx.tone({ freq: 1200, duration: 0.07, gain: 0.08, type: 'sine' });
    fx.tone({ freq: 1200, duration: 0.09, gain: 0.08, type: 'sine', delay: 0.09 });
  } else if (event === 'day') fx.sequence([392, 523.25], { duration: 0.22, gain: 0.06, gap: 0.14, type: 'sine' });
  else if (event === 'season') fx.sequence([523.25, 659.25, 783.99], { duration: 0.32, gain: 0.07, gap: 0.12, type: 'triangle' });
  else if (event === 'blocked') fx.tone({ freq: 160, duration: 0.12, gain: 0.08, type: 'square' });
}

function plotLabel(plot: Plot, index: number): string {
  const name = `Petak ${index + 1}`;
  if (plot.dead) return `${name}: tanaman layu, bersihkan dengan cangkul`;
  if (!plot.crop) return plot.watered ? `${name}: tanah kosong, sudah disiram` : `${name}: tanah kosong`;
  const water = plot.watered ? 'sudah disiram' : 'belum disiram';
  return `${name}: ${cropDef(plot.crop).name.toLowerCase()}, tahap ${plot.stage}, ${water}`;
}

export interface FarmGridProps {
  gridRef: RefObject<HTMLDivElement | null>;
  state: ValleyState;
  selected: number;
  tool: Tool;
  calm: boolean;
  burst: number;
  announce: string;
  onSelect: (index: number) => void;
  onUse: (index: number) => void;
}

export function FarmGrid(props: FarmGridProps) {
  const { gridRef, state, selected, tool, calm, burst, announce, onSelect, onUse } = props;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const live = useRef({ state, selected, tool, calm, burst, at: 0 });
  live.current.state = state;
  live.current.selected = selected;
  live.current.tool = tool;
  live.current.calm = calm;
  if (live.current.burst !== burst) {
    live.current.burst = burst;
    live.current.at = performance.now();
  }

  useCanvas(canvasRef, () => undefined, { maxDpr: 2 });

  const pick = useCallback((event: React.MouseEvent<HTMLButtonElement>, index: number) => {
    event.preventDefault();
    onSelect(index);
    onUse(index);
  }, [onSelect, onUse]);

  useGameLoop((_dt, elapsed) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const now = live.current;
    const left = now.calm || now.at === 0 ? 0 : Math.max(0, 1 - (performance.now() - now.at) / BURST_MS);
    // Integer upscale keeps every painted pixel square; the stage shares the aspect.
    const scale = Math.max(1, Math.floor(Math.min(canvas.width / CANVAS_W, canvas.height / CANVAS_H)));
    const ox = Math.floor((canvas.width - CANVAS_W * scale) / 2);
    const oy = Math.floor((canvas.height - CANVAS_H * scale) / 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    ctx.imageSmoothingEnabled = false;
    drawValley(ctx, now.state, now.selected, now.tool, now.calm ? 0 : elapsed, left);
  });

  const season = seasonOf(state.day);

  return (
    <div className="pv-stage" data-cat="cerita" data-season={season.id}>
      <div className="pv-scene">
        <canvas ref={canvasRef} className="pv-canvas" width={CANVAS_W} height={CANVAS_H} aria-hidden="true" />
        <div
          ref={gridRef}
          className="pv-grid"
          role="grid"
          aria-label={`Petak kebun, ${state.plots.length} petak`}
          aria-rowcount={ROWS}
          aria-colcount={COLS}
        >
          {Array.from({ length: ROWS }, (_, row) => (
            <div key={row} role="row" className="pv-row">
              {state.plots.slice(row * COLS, row * COLS + COLS).map((plot, col) => {
                const index = row * COLS + col;
                return (
                  <button
                    key={index}
                    type="button"
                    role="gridcell"
                    className="pv-cell"
                    style={PLOT_CELLS[index]}
                    data-index={index}
                    data-selected={index === selected ? 'true' : 'false'}
                    data-empty={!plot.crop && !plot.dead ? 'true' : 'false'}
                    data-dead={plot.dead ? 'true' : 'false'}
                    data-wet={plot.watered ? 'true' : 'false'}
                    data-stage={plot.stage}
                    aria-rowindex={row + 1}
                    aria-colindex={col + 1}
                    aria-label={plotLabel(plot, index)}
                    aria-selected={index === selected}
                    tabIndex={index === selected ? 0 : -1}
                    onClick={(event) => pick(event, index)}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only" aria-live="polite" aria-atomic="true">{announce}</span>
    </div>
  );
}

export interface SeasonStripProps {
  state: ValleyState;
  nextLabel: string;
  onNextDay: () => void;
}

export function SeasonStrip({ state, nextLabel, onNextDay }: SeasonStripProps) {
  const season = seasonOf(state.day);
  const day = seasonDay(state.day);
  const next = seasonOf(state.day + 1);
  const changing = next.id !== season.id;
  const risky = changing ? state.plots.filter((plot) => atRisk(plot, next.id)).length : 0;
  const dry = state.plots.filter((plot) => plot.crop && !plot.dead && plot.stage < 3 && !plot.watered).length;
  let hint = '';
  if (risky > 0) hint = `${next.name} ${SEASON_DAYS - day + 1} hari lagi. ${risky} tanaman tidak tahan dan akan layu.`;
  else if (dry > 0) hint = `${dry} tanaman belum disiram. Siram agar tumbuh malam ini.`;
  else if (changing) hint = `${next.name} ${SEASON_DAYS - day + 1} hari lagi. Semua tanamanmu aman.`;
  return (
    <div className="pv-strip" data-season={season.id}>
      <div className="pv-strip-info">
        <span className="pv-strip-season">{season.name}</span>
        <span className="pv-strip-note">{season.note}</span>
        {hint ? <span className="pv-strip-warn" data-risky={risky > 0 ? 'true' : 'false'}>{hint}</span> : null}
      </div>
      <div className="pv-strip-days" role="group" aria-label={`Hari ${day} dari ${SEASON_DAYS}, musim ${season.name}`}>
        {Array.from({ length: SEASON_DAYS }, (_, index) => (
          <span
            key={index}
            className="pv-day"
            data-past={index < day - 1 ? 'true' : 'false'}
            data-now={index === day - 1 ? 'true' : 'false'}
            aria-hidden="true"
          />
        ))}
      </div>
      <button type="button" className="pv-next" onClick={onNextDay} aria-label={nextLabel} aria-keyshortcuts="N">
        {nextLabel}
      </button>
    </div>
  );
}
