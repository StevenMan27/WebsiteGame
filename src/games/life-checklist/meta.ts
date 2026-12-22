import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 2,
  slug: 'life-checklist',
  title: 'Life Checklist 66 Pencapaian',
  tagline: 'Centang 66 pengalaman hidup lintas 6 kategori, raih gelar dinamis, dan unduh kartu ringkasan PNG.',
  category: 'experiment',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'hidup',
    'life',
    'checklist',
    'daftar',
    'pencapaian',
    'bucket list',
    'milestone',
    'achievements',
    'pengalaman',
    'neal',
  ],
  controls: {
    desktop: [
      'Klik item mana saja untuk menandai sudah atau belum dilakukan.',
      'Gunakan filter status dan kategori untuk menyaring daftar 66 item.',
      'Klik Export Kartu PNG untuk menyimpan ringkasan pencapaian ke perangkat.',
    ],
    mobile: [
      'Ketuk item untuk mencentang dengan auto-save instan.',
      'Geser tab kategori secara horizontal untuk memilih topik.',
    ],
  },
  bestScoreLabel: 'Pencapaian',
};
