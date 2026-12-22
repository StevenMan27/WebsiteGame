import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 31,
  slug: 'mini-market-panic',
  title: 'Mini Market Panic',
  tagline: 'Kelola Rp 100 juta selama 3 menit menghadapi grafik liar dan berita pasar dadakan.',
  category: 'sandbox',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['saham', 'trading', 'market', 'pasar', 'grafik', 'berita', 'investasi', 'simulasi'],
  controls: {
    desktop: [
      'Gunakan tombol atau shortcut keyboard: 1 Beli 25%, 2 All-In, 3 Jual 50%, 4 Jual Semua.',
      'Perhatikan ticker berita karena langsung menggeser tren dan volatilitas.',
    ],
    mobile: [
      'Ketuk tombol aksi cepat di bawah grafik live.',
      'Pantau garis Average Cost untuk menghitung posisi untung/rugi.',
    ],
  },
  bestScoreLabel: 'Kekayaan Akhir',
};
