import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 66,
  slug: 'galactic-merchant-odyssey',
  title: 'Galactic Merchant Odyssey',
  tagline: 'Berdagang melintasi 20 sistem bintang, tingkatkan armada ke Dreadnought, dan bangun Stasiun Dagang Galaksi.',
  category: 'marathon',
  duration: 'marathon',
  immersive: false,
  supportsSaveExport: true,
  keywords: ['dagang', 'merchant', 'galaksi', 'kapal', 'space', 'ekonomi', 'armada', 'marathon'],
  controls: {
    desktop: [
      'Klik sistem bintang di peta untuk melompat warp, pantau tren harga, dan kelola bahan bakar & kargo.',
      'Gunakan tombol Save di header untuk ekspor/impor kode Base64 ber-checksum.',
    ],
    mobile: [
      'Ketuk sistem tujuan di peta galaksi lalu gunakan tab Pasar, Kapal, dan Stasiun.',
      'Tersedia Derek Darurat otomatis jika bahan bakar habis (anti-softlock).',
    ],
  },
  bestScoreLabel: 'Tahap Stasiun',
};
