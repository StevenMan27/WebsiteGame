import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 43,
  slug: 'ambient-chaos',
  title: 'Ambient Sound Mixer',
  tagline: 'Campurkan 12 atmosfer suara Web Audio murni tanpa MP3 untuk fokus, hujan, atau tidur.',
  category: 'experiment',
  duration: 'endless',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['suara', 'ambient', 'hujan', 'fokus', 'mixer', 'tidur', 'lofi', 'audio'],
  controls: {
    desktop: [
      'Pilih salah satu dari 4 preset siap pakai atau aktifkan kanal suara satu per satu.',
      'Geser slider volume per kanal dan Master Volume; audio berhenti otomatis saat keluar.',
    ],
    mobile: [
      'Ketuk tombol preset atau kartu atmosfer untuk menghidupkan suara.',
      'Atur keseimbangan suara lewat slider sentuh yang lebar.',
    ],
  },
  bestScoreLabel: 'Kanal Aktif',
};
