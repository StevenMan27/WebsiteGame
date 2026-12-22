import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 50,
  slug: 'universe-forecast',
  title: 'Universe Forecast',
  tagline: 'Perjalanan 25 era masa depan alam semesta dari tahun 2026 hingga Heat Death 10^100 tahun.',
  category: 'exploration',
  duration: 'medium',
  immersive: true,
  supportsSaveExport: false,
  keywords: ['alam semesta', 'universe', 'masa depan', 'future', 'entropi', 'galaksi', 'lubang hitam', 'waktu'],
  controls: {
    desktop: [
      'Gunakan tombol Panah Kiri/Kanan, Auto-Play, atau geser slider logaritmik.',
      'Amati transformasi bintang, galaksi, lubang hitam, hingga entropi maksimal.',
    ],
    mobile: [
      'Ketuk Sebelumnya / Berikutnya atau jalankan Auto-Play.',
      'Tekan Mulai Ulang untuk kembali ke tahun 2026.',
    ],
  },
  bestScoreLabel: 'Era Terjauh',
};
