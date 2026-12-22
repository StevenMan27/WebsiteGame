import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 29,
  slug: 'stimulation-clicker',
  title: 'Stimulation Clicker',
  tagline: 'Mulai dari satu tombol polos, tumpuk 26 lapisan stimulasi sampai akhirnya sentuh rumput.',
  category: 'experiment',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['clicker', 'stimulasi', 'dopamin', 'upgrade', 'idle', 'dvd', 'chaos', 'sentuh rumput'],
  controls: {
    desktop: [
      'Klik tombol utama atau tekan Spasi untuk mengumpulkan stimulasi.',
      'Beli upgrade satu per satu hingga upgrade #26 Sentuh Rumput.',
    ],
    mobile: [
      'Ketuk tombol utama untuk menambah skor stimulasi.',
      'Tombol Mute audio selalu tersedia di bagian atas.',
    ],
  },
  bestScoreLabel: 'Upgrade Aktif',
};
