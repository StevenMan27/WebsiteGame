import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 41,
  slug: 'hex-territory-capture',
  title: 'Hex Territory Capture',
  tagline: 'Rebut sarang lebah heksagonal lewat kloning, lompatan, dan konversi 6 tetangga.',
  category: 'puzzle',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['hex', 'heksagon', 'wilayah', 'ataxx', 'strategi', 'ai', 'papan', 'duel'],
  controls: {
    desktop: [
      'Klik pion Anda untuk melihat jangkauan: hijau = kloning (jarak 1), kuning = lompat (jarak 2).',
      'Mendarat di sel tujuan otomatis mengubah seluruh pion lawan di 6 tetangga langsung.',
    ],
    mobile: [
      'Ketuk pion Anda lalu ketuk sel hijau atau kuning.',
      'Pilih mode vs AI Normal, vs AI Taktis, atau 2 Pemain Lokal.',
    ],
  },
  bestScoreLabel: 'Selisih Wilayah',
};
