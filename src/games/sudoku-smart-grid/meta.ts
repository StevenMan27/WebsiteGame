import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 56,
  slug: 'sudoku-smart-grid',
  title: 'Sudoku Smart Grid',
  tagline: 'Sudoku 9x9 berjaminan solusi tunggal unik dengan Mode Catatan, Hint, dan deteksi konflik.',
  category: 'puzzle',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['sudoku', 'angka', 'grid', '9x9', 'logika', 'catatan', 'teka-teki', 'puzzle'],
  controls: {
    desktop: [
      'Gunakan keyboard 1–9, Panah untuk pindah sel, Backspace untuk hapus, dan N untuk Mode Catatan.',
      'Setiap puzzle diverifikasi memiliki tepat satu solusi unik.',
    ],
    mobile: [
      'Ketuk sel lalu gunakan numpad 1–9 di bawah papan.',
      'Aktifkan Mode Catatan untuk menuliskan kandidat angka kecil.',
    ],
  },
  bestScoreLabel: 'Best Time',
};
