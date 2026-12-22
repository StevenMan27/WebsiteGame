import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 1,
  slug: 'progress-bars',
  title: 'Progress of Time',
  tagline: 'Pantau 11 siklus waktu nyata mulai dari menit hingga milenium, fase bulan, dan target pribadi.',
  category: 'exploration',
  duration: 'endless',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'waktu',
    'time',
    'progress',
    'jam',
    'kalender',
    'countdown',
    'bulan',
    'siklus',
    'matahari',
    'clock',
  ],
  controls: {
    desktop: [
      'Klik toggle 2 / 6 desimal untuk mengubah ketelitian persentase.',
      'Isi nama dan tanggal pada formulir untuk menambah target countdown pribadi (maks 8).',
      'Klik ikon hapus untuk menghapus target yang tidak lagi diperlukan.',
    ],
    mobile: [
      'Ketuk toggle 2 / 6 desimal langsung di bagian atas.',
      'Gunakan pemilih tanggal bawaan perangkat untuk target countdown pribadi.',
    ],
  },
};
