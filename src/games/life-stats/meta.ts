import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 8,
  slug: 'life-stats',
  title: 'Life Stats',
  tagline: 'Masukkan tanggal lahir untuk memantau detak jantung, orbit Bumi, populasi dunia, dan sejarah sepanjang hidup Anda.',
  category: 'exploration',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'statistik',
    'life',
    'umur',
    'lahir',
    'jantung',
    'populasi',
    'sejarah',
    'ulang tahun',
    'neal',
  ],
  controls: {
    desktop: [
      'Pilih tanggal lahir (1900 s.d. hari ini) atau klik salah satu dari 3 preset generasi.',
      'Klik Export Ringkasan PNG untuk mengunduh kartu statistik hidup Anda.',
    ],
    mobile: [
      'Ketuk preset generasi atau gunakan pemilih tanggal bawaan perangkat.',
      'Seluruh angka statistik diperbarui otomatis tiap 100 ms.',
    ],
  },
};
