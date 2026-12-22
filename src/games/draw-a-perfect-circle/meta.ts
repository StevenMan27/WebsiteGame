import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 32,
  slug: 'draw-a-perfect-circle',
  title: 'Draw a Perfect Circle',
  tagline: 'Gambar satu lingkaran sempurna mengelilingi titik pusat dan kejar skor 100%.',
  category: 'physics',
  duration: 'quick',
  immersive: true,
  supportsSaveExport: false,
  keywords: ['lingkaran', 'circle', 'gambar', 'draw', 'presisi', 'sempurna', 'neal', 'kanvas'],
  controls: {
    desktop: [
      'Tekan dan tarik mouse mengelilingi titik pusat untuk menggambar lingkaran.',
      'Lepas mouse untuk melihat skor final; langsung tarik lagi untuk mencoba ulang.',
    ],
    mobile: [
      'Sentuh dan geser satu jari mengelilingi titik tengah layar.',
      'Lepas jari untuk mengunci skor akurasi lingkaran Anda.',
    ],
  },
  bestScoreLabel: 'Akurasi Terbaik',
};
