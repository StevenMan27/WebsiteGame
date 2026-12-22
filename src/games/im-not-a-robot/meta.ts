import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 58,
  slug: 'im-not-a-robot',
  title: 'Escape the CAPTCHA',
  tagline: 'Buktikan kamu manusia melewati 15 tahap verifikasi absurd hingga meraih Sertifikat Resmi.',
  category: 'experiment',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['captcha', 'robot', 'manusia', 'verifikasi', 'absurd', 'neal', 'tantangan', 'eksperimen'],
  controls: {
    desktop: [
      'Gunakan klik, seret slider, atau ketik jawaban sesuai tantangan verifikasi di tiap tahap.',
      'Tahap tahan tombol dapat dijalankan dengan menahan klik mouse atau tombol Spasi bila tersedia.',
    ],
    mobile: [
      'Seluruh 15 tahap mendukung sentuhan langsung, drag slider, dan tap tombol besar.',
      'Kesalahan hanya menambah hitungan error tanpa mengulang dari Tahap 1.',
    ],
  },
  bestScoreLabel: 'Waktu Terbaik',
};
