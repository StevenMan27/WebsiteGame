// Denyut: panggung kanvas, HUD, dan lapisan layar (pilih lagu, jeda, hasil, bantuan).
import { CircleHelp, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { formatNumber, formatPercent } from '../../engine/format';
import { gradeOf } from './engine';
import { APPROACH_MS, GRADE_LABEL, HELP_LINE, HELP_TIPS, LANE_COLORS, LANE_COUNT, LANES } from './types';
import type { BestMap, Hud, Lane, Phase, ResultSummary, Runtime, Song, SongId } from './types';

export interface Scene {
  width: number;
  height: number;
  dpr: number;
  pulses: Float32Array;
  bursts: { lane: number; start: number }[];
}

const MAX_BURSTS = 12;
const BACKGROUND = '#0b0a09';
const NOTE_BODY = '#fdfbf7';

export function createScene(): Scene {
  return { width: 0, height: 0, dpr: 1, pulses: new Float32Array(LANE_COUNT), bursts: [] };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function hitLineY(scene: Scene): number {
  return scene.height * 0.84;
}

function noteY(noteMs: number, songNow: number, scene: Scene): number {
  const lineY = hitLineY(scene);
  return lineY - ((noteMs - songNow) / APPROACH_MS) * (lineY - scene.height * 0.1);
}

function drawLanes(ctx: CanvasRenderingContext2D, scene: Scene, lineY: number, pulses: boolean): void {
  const lw = scene.width / LANE_COUNT;
  for (let lane = 0; lane < LANE_COUNT; lane += 1) {
    const x = lane * lw;
    const color = LANE_COLORS[lane] ?? NOTE_BODY;
    const strength = scene.pulses[lane] ?? 0;
    ctx.fillStyle = 'rgb(253 251 247 / 0.03)';
    ctx.fillRect(x + 1, 0, lw - 2, scene.height);
    if (pulses && strength >= 0.03) {
      ctx.fillStyle = color;
      ctx.globalAlpha = Math.min(0.3, strength * 0.3);
      ctx.fillRect(x + 2, 0, lw - 4, scene.height);
      ctx.globalAlpha = Math.min(0.15, strength * 0.15);
      ctx.fillRect(x + 2, lineY - 70, lw - 4, 140);
    }
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = color;
    ctx.fillRect(x, 0, 2, scene.height);
    ctx.globalAlpha = 0.5 + (pulses ? strength * 0.5 : 0);
    roundRect(ctx, x + 8, lineY - 4, lw - 16, 8, 8);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawNotes(ctx: CanvasRenderingContext2D, scene: Scene, runtime: Runtime, songNow: number): void {
  const lw = scene.width / LANE_COUNT;
  const nh = Math.max(14, Math.min(28, scene.height * 0.035));
  for (let i = runtime.missCursor; i < runtime.notes.length; i += 1) {
    const note = runtime.notes[i];
    if (!note) break;
    const delta = note.timeMs - songNow;
    if (delta > APPROACH_MS) break;
    if (note.state !== 0 || delta < -120) continue;
    const x = note.lane * lw;
    const y = noteY(note.timeMs, songNow, scene);
    const color = LANE_COLORS[note.lane] ?? NOTE_BODY;
    ctx.globalAlpha = Math.max(0, Math.min(1, (APPROACH_MS - delta) / 220));
    ctx.fillStyle = color;
    roundRect(ctx, x + 8, y - nh / 2, lw - 16, nh, 8);
    ctx.fill();
    ctx.fillStyle = NOTE_BODY;
    roundRect(ctx, x + 10, y - nh / 2 + 2, lw - 20, nh - 4, 8);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.fillRect(x + lw / 2 - 8, y - 1, 16, 2);
    ctx.globalAlpha = 1;
  }
}

function drawBursts(ctx: CanvasRenderingContext2D, scene: Scene, now: number, reduced: boolean): void {
  if (reduced) {
    scene.bursts.length = 0;
    return;
  }
  const lw = scene.width / LANE_COUNT;
  const perHit = scene.width < 520 ? 6 : MAX_BURSTS;
  const lineY = hitLineY(scene);
  const alive: Scene['bursts'] = [];
  for (const burst of scene.bursts) {
    const age = (now - burst.start) / 420;
    if (age >= 1) continue;
    alive.push(burst);
    const cx = burst.lane * lw + lw / 2;
    ctx.fillStyle = LANE_COLORS[burst.lane] ?? NOTE_BODY;
    for (let i = 0; i < perHit; i += 1) {
      const angle = (Math.PI * 2 * i) / perHit;
      const dist = age * (60 + (i % 3) * 34);
      ctx.globalAlpha = (1 - age) * 0.8;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(angle) * dist, lineY + Math.sin(angle) * dist * 0.8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  scene.bursts = alive.slice(-MAX_BURSTS);
}

export function drawScene(ctx: CanvasRenderingContext2D | null, scene: Scene, runtime: Runtime | null, songNow: number, countdownMs: number, reduced: boolean, now: number): void {
  if (!ctx || scene.width <= 1 || scene.height <= 1) return;
  ctx.setTransform(scene.dpr, 0, 0, scene.dpr, 0, 0);
  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(0, 0, scene.width, scene.height);
  const lineY = hitLineY(scene);
  drawLanes(ctx, scene, lineY, !reduced);
  if (runtime && countdownMs < 0) drawNotes(ctx, scene, runtime, songNow);
  drawBursts(ctx, scene, now, reduced);
}

export function decayScene(scene: Scene, dt: number): void {
  for (let lane = 0; lane < LANE_COUNT; lane += 1) {
    const value = scene.pulses[lane] ?? 0;
    scene.pulses[lane] = value > 0.004 ? value * Math.exp(-dt * 11) : 0;
  }
}

export function pulse(scene: Scene, lane: number, strength: number, burst: boolean, now: number): void {
  scene.pulses[lane] = Math.max(scene.pulses[lane] ?? 0, strength);
  if (burst) scene.bursts.push({ lane, start: now });
}

export function idlePulse(scene: Scene, elapsed: number, reduced: boolean): void {
  if (reduced) return;
  for (let lane = 0; lane < LANE_COUNT; lane += 1) {
    const phase = Math.max(0, Math.sin(elapsed * 1.6 - lane * 0.5));
    scene.pulses[lane] = Math.max(scene.pulses[lane] ?? 0, phase * phase * 0.24);
  }
}

export function laneFromOffset(scene: Scene, x: number): Lane {
  const lane = Math.floor(x / Math.max(1, scene.width / LANE_COUNT));
  const safe = Math.min(LANE_COUNT - 1, Math.max(0, lane));
  return (safe === 0 ? 0 : safe === 1 ? 1 : safe === 2 ? 2 : 3) as Lane;
}

export function HudBar({ hud, muted, onMute, onHelp }: { hud: Hud; muted: boolean; onMute: () => void; onHelp: () => void }) {
  const stats: readonly (readonly [string, string])[] = [
    ['Skor', formatNumber(hud.score)],
    ['Kombo', formatNumber(hud.combo)],
    ['Akurasi', formatPercent(hud.acc)],
  ];
  return (
    <div className="dy-hud">
      {stats.map(([label, value]) => (
        <p key={label} className="dy-stat"><span className="dy-label">{label}</span><span className="dy-value num">{value}</span></p>
      ))}
      <div className="dy-tools" role="toolbar" aria-label="Kontrol permainan">
        <Button variant="ghost" onClick={onMute} aria-pressed={muted} aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}>
          {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
        </Button>
        <Button variant="ghost" onClick={onHelp} aria-label="Buka cara bermain"><CircleHelp size={18} aria-hidden="true" /></Button>
      </div>
    </div>
  );
}

export function LaneButtons({ onTap }: { onTap: (lane: Lane) => void }) {
  return (
    <div className="dy-lanes" role="group" aria-label="Lajur ketuk, tombol D F J K">
      {LANES.map((item) => (
        <button
          key={item.key}
          type="button"
          className="dy-lane"
          style={{ '--lane-color': item.color } as React.CSSProperties}
          onPointerDown={(event) => { event.stopPropagation(); onTap(item.lane); }}
          aria-label={`Lajur ${item.lane + 1}, tombol ${item.key}`}
          aria-keyshortcuts={item.key}
        >
          <span aria-hidden="true">{item.key}</span>
        </button>
      ))}
    </div>
  );
}

function statusLine(accuracy: number): string {
  const grade = gradeOf(accuracy);
  if (grade === 'lulus') return 'Lagu selesai. Irama terkunci rapi.';
  if (grade === 'cukup') return 'Cukup. Ketukanmu sudah dekat, tinggal dirapikan.';
  return 'Masih jauh dari garis. Coba lagi dengan tempo lebih tenang.';
}

function SongPicker({ songs, best, onStart }: { songs: readonly Song[]; best: BestMap; onStart: (id: SongId) => void }) {
  const bestLine = (id: SongId): string => {
    const record = best[id];
    return record ? `Terbaik ${formatNumber(record.score)}` : 'Belum dimainkan';
  };
  return (
    <ul className="dy-songs">
      {songs.map((item) => (
        <li key={item.id}>
          <button type="button" className="dy-song" onClick={() => onStart(item.id)} aria-label={`Mainkan ${item.title}, ${item.rank}, ${formatNumber(item.bpm)} ketukan per menit`}>
            <span className="dy-song-title">{item.title}</span>
            <span className="dy-song-meta">{item.rank} / {formatNumber(item.bpm)} bpm / {formatNumber(item.notes.length)} nada</span>
            <span className="dy-song-mood">{item.mood}</span>
            <span className="dy-song-best num">{bestLine(item.id)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

interface OverlayProps {
  phase: Exclude<Phase, 'playing'>; songs: readonly Song[]; songId: SongId; songTitle: string; best: BestMap;
  countdown: number; result: ResultSummary | null; newBest: boolean; onStart: (id: SongId) => void; onResume: () => void; onIdle: () => void;
}

// Satu lapisan overlay untuk semua layar selain bermain; tombol memakai Button bersama.
export function Overlay({ phase, songs, songId, songTitle, best, countdown, result, newBest, onStart, onResume, onIdle }: OverlayProps) {
  if (phase === 'countdown') {
    return <div className="dy-overlay" data-kind="countdown"><div className="dy-count" aria-hidden="true"><span key={countdown}>{countdown}</span></div></div>;
  }
  if (phase === 'idle') {
    return (
      <div className="dy-overlay" data-kind="idle">
        <div className="dy-panel">
          <p className="dy-kicker">Pilih lagu</p>
          <h2 className="dy-title">Denyut</h2>
          <p className="dy-lead">Ketuk D, F, J, K tepat saat nada mencapai garis. Tiga lagu, tiga tempo.</p>
          <SongPicker songs={songs} best={best} onStart={onStart} />
        </div>
      </div>
    );
  }
  if (phase === 'paused') {
    return (
      <div className="dy-overlay" data-kind="paused">
        <div className="dy-panel dy-panel-sm" role="group" aria-label="Permainan dijeda">
          <p className="dy-kicker">Jeda</p>
          <h2 className="dy-title-sm">Denyut berhenti sejenak.</h2>
          <p className="dy-lead">Lanjut berarti hitung mundur tiga detik.</p>
          <div className="dy-row">
            <Button variant="primary" onClick={onResume}><Play size={18} aria-hidden="true" />Lanjut</Button>
            <Button variant="secondary" onClick={() => onStart(songId)}><RotateCcw size={18} aria-hidden="true" />Ulangi</Button>
            <Button variant="ghost" onClick={onIdle}>Pilih lagu</Button>
          </div>
        </div>
      </div>
    );
  }
  if (!result) return null;
  const record = best[songId];
  return (
    <div className="dy-overlay" data-kind="done">
      <div className="dy-panel dy-panel-sm" role="group" aria-label="Hasil lagu">
        <p className="dy-kicker">{songTitle} / {GRADE_LABEL[gradeOf(result.accuracy)]}</p>
        <h2 className="dy-title-sm">{statusLine(result.accuracy)}</h2>
        <p className="dy-score-big num">{formatNumber(result.score)}</p>
        <p className="dy-lead">
          Akurasi {formatPercent(result.accuracy)}, kombo terpanjang {formatNumber(result.maxCombo)}.
          {newBest ? ' Rekor baru untuk lagu ini.' : record ? ` Terbaik ${formatNumber(record.score)}.` : ''}
        </p>        <dl className="dy-counts">
          <div><dt>Sempurna</dt><dd className="num">{formatNumber(result.counts.perfect)}</dd></div>
          <div><dt>Bagus</dt><dd className="num">{formatNumber(result.counts.good)}</dd></div>
          <div><dt>Meleset</dt><dd className="num">{formatNumber(result.counts.miss)}</dd></div>
        </dl>
        <div className="dy-row">
          <Button variant="primary" onClick={() => onStart(songId)}><RotateCcw size={18} aria-hidden="true" />Ulangi</Button>
          <Button variant="secondary" onClick={onIdle}>Pilih lagu</Button>
        </div>
      </div>
    </div>
  );
}

export function HelpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} title="Cara bermain" onClose={onClose}>
      <div className="dy-help"><p>{HELP_LINE}</p><ul>{HELP_TIPS.map((tip) => <li key={tip}>{tip}</li>)}</ul></div>
    </Modal>
  );
}
