import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 59,
  slug: 'the-password-game',
  title: 'The Password Game',
  tagline: 'Susun kata sandi yang menaklukkan 20 aturan berjenjang mulai dari angka Romawi hingga api & anak ayam.',
  category: 'experiment',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['password', 'sandi', 'aturan', 'rules', 'api', 'telur', 'neal', 'tantangan'],
  controls: {
    desktop: [
      'Ketik password di kolom utama untuk membuka dan memenuhi 20 aturan secara berjenjang.',
      'Gunakan tombol sisip cepat untuk simbol telur, ulat/cacing, dan fase bulan saat aturan terbuka.',
    ],
    mobile: [
      'Gunakan keyboard perangkat serta toolbar sisip simbol cepat di bawah kolom input.',
      'Pantau aturan merah yang otomatis naik ke posisi teratas daftar.',
    ],
  },
  bestScoreLabel: 'Waktu Terbaik',
};
