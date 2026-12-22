import { drawRoundedRect } from '../../engine/exportCanvasPng';
import { sanitizeUserText } from '../../engine/security';

export interface StageProps {
  onPass: () => void;
  onFail: (message?: string) => void;
  reducedMotion: boolean;
}

export const TOTAL_STAGES = 15;

export const STAGE_TITLES: readonly string[] = [
  'Pilih Lampu Lalu Lintas',
  'Pilih Semua Sepeda',
  'Ketik Teks Distorsi',
  'Cocokkan Slider Puzzle',
  'Tangkap Tombol Verifikasi',
  'Tegakkan Ikon Hewan',
  'Kalahkan Bot Tic-Tac-Toe',
  'Tahan Lingkaran Bergerak',
  'Cari Warna Beda Tipis',
  'Hitung Jumlah Segitiga',
  'Tahan Slider di Angka 67',
  'Hentikan Bandul di Zona Hijau',
  'Ketik Kata Terbalik',
  'Cari 1 Wajah Berbeda',
  'Tahan 4.0–5.0 Detik Tanpa Timer',
];

export const REVERSED_WORDS: readonly string[] = [
  'MANUSIA',
  'LOGIKA',
  'VERIFIKASI',
  'SENYUMAN',
  'JARINGAN',
  'KOMPUTER',
];

const CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function setsEqual(selected: ReadonlySet<number>, target: readonly number[]): boolean {
  if (selected.size !== target.length) return false;
  for (const id of target) {
    if (!selected.has(id)) return false;
  }
  return true;
}

export function generateCaptchaCode(length = 6): string {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    const idx = Math.floor(Math.random() * CAPTCHA_CHARS.length);
    out += CAPTCHA_CHARS.charAt(idx);
  }
  return out;
}

export function normalizeTextAnswer(raw: string): string {
  return sanitizeUserText(raw, 40).toUpperCase().replace(/\s+/g, '');
}

export function reverseString(value: string): string {
  return value.split('').reverse().join('');
}

const TTT_LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export type TttCell = 'X' | 'O' | null;

export function checkTttWinner(board: readonly TttCell[]): 'X' | 'O' | 'draw' | null {
  for (const [a, b, c] of TTT_LINES) {
    const va = board[a];
    if (va && va === board[b] && va === board[c]) {
      return va;
    }
  }
  return board.every((cell) => cell !== null) ? 'draw' : null;
}

export function pickTttBotMove(board: readonly TttCell[]): number {
  const empty: number[] = [];
  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === null) empty.push(i);
  }
  if (empty.length === 0) return -1;

  // Slightly fallible bot so attentive players can consistently win in 1-2 tries.
  if (Math.random() < 0.45) {
    for (const [a, b, c] of TTT_LINES) {
      const cells = [board[a], board[b], board[c]];
      const xCount = cells.filter((v) => v === 'X').length;
      const nullIdx = [a, b, c].find((idx) => board[idx] === null);
      if (xCount === 2 && nullIdx !== undefined) return nullIdx;
    }
  }
  if (board[4] === null && Math.random() < 0.5) return 4;
  return empty[Math.floor(Math.random() * empty.length)] ?? -1;
}

export function formatElapsed(elapsedMs: number): string {
  const safe = Math.max(0, Math.floor(elapsedMs));
  const totalSec = Math.floor(safe / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const tenths = Math.floor((safe % 1000) / 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(tenths)}`;
}

export function computeHumanGrade(
  elapsedMs: number,
  errors: number,
): { grade: 'S' | 'A' | 'B' | 'C'; label: string } {
  const sec = elapsedMs / 1000;
  const penalty = errors * 5;
  const score = sec + penalty;
  if (score <= 95 && errors <= 2) return { grade: 'S', label: 'Manusia Autentik Kelas Utama' };
  if (score <= 150 && errors <= 6) return { grade: 'A', label: 'Terverifikasi Organik' };
  if (score <= 220) return { grade: 'B', label: 'Cukup Meyakinkan' };
  return { grade: 'C', label: 'Kemungkinan Cyborg Ramah' };
}

export function drawHumanCertificate(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedMs: number,
  errors: number,
): void {
  const { grade, label } = computeHumanGrade(elapsedMs, errors);
  const issuedDate = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#0F172A';
  drawRoundedRect(ctx, 42, 42, w - 76, h - 76, 18);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 6;
  drawRoundedRect(ctx, 32, 32, w - 76, h - 76, 18);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#2563EB';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 52, 52, w - 116, h - 116, 12);
  ctx.stroke();

  ctx.fillStyle = '#2563EB';
  drawRoundedRect(ctx, 78, 76, 224, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VERIFIKASI RESMI #58', 190, 99);

  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'left';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText('Sertifikat Resmi Manusia', 78, 168);

  ctx.fillStyle = '#475569';
  ctx.font = '20px sans-serif';
  ctx.fillText('Diberikan setelah lulus seluruh 15 tahap Escape the CAPTCHA.', 78, 208);

  ctx.fillStyle = '#DBEAFE';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, w - 210, 88, 120, 120, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1D4ED8';
  ctx.textAlign = 'center';
  ctx.font = 'bold 68px sans-serif';
  ctx.fillText(grade, w - 150, 172);

  ctx.textAlign = 'left';
  const metrics = [
    ['STATUS', label],
    ['TOTAL WAKTU', formatElapsed(elapsedMs)],
    ['JUMLAH ERROR', `${errors} kesalahan`],
    ['TANGGAL TERBIT', issuedDate],
  ];
  metrics.forEach(([k, v], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 78 + col * 340;
    const y = 278 + row * 82;
    ctx.fillStyle = '#64748B';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(k ?? '', x, y);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(v ?? '', x, y + 32);
  });

  ctx.fillStyle = '#16A34A';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('CHECKSUM: 100% BEBAS BOT', 78, h - 78);
}
