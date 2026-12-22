import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 70,
  slug: 'kingdom-chronicles-rpg',
  title: 'Kingdom Chronicles 100-Year Dynasty',
  tagline: 'Pimpin dinasti 400 musim (100 tahun), kelola 5 pilar & 12 provinsi, hadapi 90 event berantai, raih 10 ending rahasia.',
  category: 'marathon',
  duration: 'marathon',
  immersive: false,
  supportsSaveExport: true,
  keywords: ['kerajaan', 'kingdom', 'dinasti', 'raja', 'strategi', 'event', 'ending', 'marathon'],
  controls: {
    desktop: [
      'Pilih keputusan di kartu Event setiap musim untuk menjaga keseimbangan Kas, Pangan, Rakyat, Militer, dan Sains.',
      'Klik 12 provinsi di peta SVG untuk mengatur pajak & pembangunan, atau ekspor Chronicle Log ke file teks/PNG.',
    ],
    mobile: [
      'Gunakan tab Tahta, Peta 12 Provinsi, Kronik, dan Galeri Ending untuk navigasi cepat.',
      'Galeri 10 Ending Rahasia tersimpan terpisah dan tetap terbuka pada dinasti baru.',
    ],
  },
  bestScoreLabel: 'Musim Bertahan',
};
