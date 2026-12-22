import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 6,
  slug: 'earth-speed',
  title: 'Cosmic Speedometer',
  tagline: 'Bandingkan jarak tempuh nyata Anda bersama Bumi, Bima Sakti, dan cahaya dalam 8 lintasan logaritmik.',
  category: 'exploration',
  duration: 'endless',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'bumi',
    'earth',
    'kecepatan',
    'speed',
    'cahaya',
    'orbit',
    'galaksi',
    'kosmik',
    'speedometer',
  ],
  controls: {
    desktop: [
      'Amati 8 lintasan kecepatan yang bergerak live sejak halaman dibuka.',
      'Klik Jeda / Lanjut atau tekan Space untuk menghentikan sementara timer.',
      'Klik Reset untuk mengulang penghitungan jarak dari 0 detik.',
    ],
    mobile: [
      'Ketuk tombol Jeda / Lanjut atau Reset di panel kontrol atas.',
      'Seluruh lintasan otomatis beradaptasi dengan lebar layar ponsel.',
    ],
  },
};
