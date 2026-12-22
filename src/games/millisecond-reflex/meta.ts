import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 4,
  slug: 'millisecond-reflex',
  title: 'Millisecond Reflex Test',
  tagline: 'Uji kecepatan reaksi dalam 5 ronde milidetik dan bandingkan hasilnya pada kurva persentil manusia.',
  category: 'reflex',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'refleks',
    'reflex',
    'reaction',
    'kecepatan',
    'milidetik',
    'klik',
    'speed',
    'human benchmark',
  ],
  controls: {
    desktop: [
      'Klik area arena atau tekan Space saat layar berubah menjadi hijau.',
      'Klik saat layar masih merah dihitung False Start dan ronde diulang.',
    ],
    mobile: [
      'Ketuk arena segera setelah layar berubah menjadi hijau.',
      'Selesaikan 5 ronde berturut-turut untuk melihat skor rata-rata.',
    ],
  },
  bestScoreLabel: 'Best Average',
};
