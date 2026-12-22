import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 57,
  slug: 'static-alchemy-lab',
  title: 'Static Alchemy Lab',
  tagline: 'Gabungkan 4 elemen dasar menjadi 150+ penemuan offline dengan Drag-and-Drop, Tap, dan Hint pintar.',
  category: 'sandbox',
  duration: 'endless',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['alchemy', 'alkimia', 'elemen', 'craft', 'gabung', 'kombinasi', 'infinite craft', 'sandbox'],
  controls: {
    desktop: [
      'Tarik dua elemen ke meja alkimia atau klik dua elemen berturut-turut untuk menggabungkannya.',
      'Gunakan tombol Hint untuk petunjuk resep dari elemen yang sudah dimiliki.',
    ],
    mobile: [
      'Ketuk elemen pertama lalu ketuk elemen kedua untuk langsung menggabungkannya.',
      'Gunakan pencarian dan filter kategori untuk menelusuri koleksi.',
    ],
  },
  bestScoreLabel: 'Elemen Ditemukan',
};
