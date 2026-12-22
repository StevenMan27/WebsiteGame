import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 18,
  slug: 'life-in-weeks',
  title: 'Life in Weeks',
  tagline: 'Lihat seluruh hidup Anda dalam 4.680 kotak minggu di Canvas 2D lengkap dengan milestone pribadi.',
  category: 'exploration',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'minggu',
    'weeks',
    'hidup',
    'life',
    'kalender',
    'usia',
    'milestone',
    'waktu',
  ],
  controls: {
    desktop: [
      'Arahkan kursor ke kotak minggu mana pun untuk melihat usia dan kalender.',
      'Klik sebuah minggu untuk menambahkan milestone pribadi atau ekspor PNG.',
    ],
    mobile: [
      'Ketuk kotak minggu untuk melihat detail dan mencatat milestone.',
      'Atur tanggal lahir serta target usia 60 hingga 100 tahun.',
    ],
  },
  bestScoreLabel: 'Minggu Terlewat',
};
