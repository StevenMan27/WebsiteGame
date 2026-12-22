import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 25,
  slug: 'kata-lima-huruf',
  title: 'Kata 5 Huruf',
  tagline: 'Tebak kata 5 huruf dalam 6 percobaan (ID & EN), mode Harian maupun Bebas.',
  category: 'sandbox',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['wordle', 'kata', 'katla', 'huruf', 'tebak kata', 'kamus', 'harian', 'bahasa'],
  controls: {
    desktop: [
      'Ketik 5 huruf lewat keyboard fisik atau tombol layar, lalu tekan Enter.',
      'Hijau = posisi tepat, Kuning = ada di kata tapi salah posisi, Abu = tidak ada.',
    ],
    mobile: [
      'Gunakan keyboard QWERTY di layar untuk mengetik dan menghapus huruf.',
      'Tekan ENTER untuk memeriksa tebakan.',
    ],
  },
  bestScoreLabel: 'Max Streak',
};
