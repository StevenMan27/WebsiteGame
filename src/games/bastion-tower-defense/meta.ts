import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 64,
  slug: 'bastion-tower-defense',
  title: 'Bastion Tower Defense',
  tagline: 'Pertahankan benteng melewati 50 wave + Endless dengan 6 menara 3-tier, 4 peta unik, dan rantai petir Tesla.',
  category: 'marathon',
  duration: 'marathon',
  immersive: false,
  supportsSaveExport: true,
  keywords: ['tower defense', 'td', 'menara', 'bastion', 'wave', 'strategi', 'tesla', 'marathon'],
  controls: {
    desktop: [
      'Pilih menara lalu klik petak kosong (klik 1 pratinjau jangkauan, klik 2 konfirmasi bangun).',
      'Atur prioritas bidik, aktifkan Hujan Meteor / Overclock, dan ekspor save lewat header.',
    ],
    mobile: [
      'Gunakan ketukan 2-tap presisi untuk meninjau jangkauan menara sebelum membangun.',
      'Progres tersimpan otomatis setiap selesai 1 wave agar aman dilanjutkan kapan saja.',
    ],
  },
  bestScoreLabel: 'Wave Tertinggi',
};
