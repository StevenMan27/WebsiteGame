import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 68,
  slug: 'netrunner-cyber-campaign',
  title: 'NetRunner Cyber Campaign',
  tagline: 'Tembus 30 target jaringan hingga Orbital Core lewat terminal aman, graf node, puzzle intrusi, dan hardware 6 tier.',
  category: 'marathon',
  duration: 'marathon',
  immersive: false,
  supportsSaveExport: true,
  keywords: ['hacker', 'netrunner', 'cyber', 'terminal', 'jaringan', 'misi', 'puzzle', 'marathon'],
  controls: {
    desktop: [
      'Ketik perintah terminal (scan, probe, crack, bypass, download, clear-logs, help) atau klik tombol aksi cepat.',
      'Klik node pada peta jaringan untuk berpindah target dan jaga Trace Meter di bawah 100%.',
    ],
    mobile: [
      'Gunakan tab Peta, Terminal, dan Hardware; tersedia tombol perintah cepat sekali tap.',
      'Koneksi terputus saat Trace 100% hanya memberi denda kredit kecil; save tetap aman.',
    ],
  },
  bestScoreLabel: 'Misi Selesai',
};
