import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 7,
  slug: 'where-does-the-day-go',
  title: 'Where Does the Day Go?',
  tagline: 'Atur 8 aktivitas harian tepat 24 jam dan lihat proyeksi total tahun seumur hidup (asumsi 80 tahun).',
  category: 'exploration',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'hari',
    'day',
    'waktu',
    'tidur',
    'kerja',
    'donut',
    'hidup',
    'jadwal',
    'aktivitas',
  ],
  controls: {
    desktop: [
      'Pilih salah satu dari 3 preset cepat atau geser 8 slider aktivitas (step 0.25 jam).',
      'Klik Auto-Seimbangkan 24 Jam jika total jam belum tepat 24.0 jam.',
    ],
    mobile: [
      'Geser slider tiap aktivitas dan pantau Donut Chart 24 jam secara langsung.',
      'Ketuk Auto-Seimbangkan 24 Jam agar total otomatis pas.',
    ],
  },
};
