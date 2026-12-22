import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 16,
  slug: 'mastermind-codebreaker',
  title: 'Mastermind Codebreaker',
  tagline: 'Pecahkan kode warna rahasia dalam 10 percobaan memakai deduksi pin hitam dan putih.',
  category: 'puzzle',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'mastermind',
    'kode',
    'warna',
    'deduksi',
    'logika',
    'codebreaker',
    'tebak',
    'puzzle',
  ],
  controls: {
    desktop: [
      'Klik palet warna atau tekan angka 1-8, Backspace hapus, Enter kirim tebakan.',
      'Klik slot pada baris aktif untuk mengosongkan warna.',
    ],
    mobile: [
      'Pilih mode Klasik (4 slot / 6 warna) atau Ahli (5 slot / 8 warna).',
      'Pin hitam = posisi & warna tepat, pin putih = warna tepat posisi salah.',
    ],
  },
  bestScoreLabel: 'Tebakan Terbaik',
};
