import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 21,
  slug: 'speed-typing-terminal',
  title: 'Speed Typing Terminal',
  tagline: 'Ketik secepat mungkin di terminal gelap, lalu bedah WPM dan huruf yang sering salah.',
  category: 'reflex',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['mengetik', 'typing', 'wpm', 'keyboard', 'terminal', 'kecepatan', 'kata', 'code'],
  controls: {
    desktop: [
      'Pilih bahasa dan durasi, lalu ketik kata yang disorot. Timer mulai di huruf pertama.',
      'Tekan Spasi untuk pindah kata, Backspace untuk menghapus.',
    ],
    mobile: [
      'Ketuk area teks untuk memunculkan keyboard virtual.',
      'Ketik kata yang disorot, spasi untuk lanjut.',
    ],
  },
  bestScoreLabel: 'Best WPM',
};
