export interface UpgradeDef {
  id: string;
  order: number;
  name: string;
  desc: string;
  cost: number;
  cps: number;
  cpc: number;
}

export const UPGRADES: readonly UpgradeDef[] = [
  { id: 'sfx', order: 1, name: 'Suara Pop Renyah', desc: 'Setiap klik memicu nada pop harmonis.', cost: 5, cps: 0, cpc: 1 },
  { id: 'float', order: 2, name: 'Angka +1 Melayang', desc: 'Teks bonus muncul di setiap ketukan.', cost: 12, cps: 0, cpc: 1 },
  { id: 'counter', order: 3, name: 'Penghitung Besar', desc: 'Tambahkan dashboard angka neon tebal.', cost: 24, cps: 1, cpc: 0 },
  { id: 'confetti', order: 4, name: 'Hujan Konfeti', desc: 'Semburan partikel setiap kali klik.', cost: 40, cps: 1, cpc: 1 },
  { id: 'dvd', order: 5, name: 'Logo DVD Memantul', desc: 'Ikon DVD memantul tanpa henti di layar.', cost: 65, cps: 2, cpc: 0 },
  { id: 'auto1', order: 6, name: 'Jari Robot Mini', desc: 'Menekan tombol otomatis (+3/detik).', cost: 100, cps: 3, cpc: 0 },
  { id: 'viewers', order: 7, name: 'Live Viewers Palsu', desc: 'Penonton palsu terus membanjiri layar.', cost: 150, cps: 4, cpc: 0 },
  { id: 'notif', order: 8, name: 'Lencana 99+ Merah', desc: 'Notifikasi tak pernah kosong.', cost: 210, cps: 4, cpc: 1 },
  { id: 'ticker', order: 9, name: 'Ticker Breaking News', desc: 'Pita berita sensasional berjalan terus.', cost: 290, cps: 6, cpc: 0 },
  { id: 'bars', order: 10, name: 'Grafik Bar Hiperaktif', desc: 'Equalizer warna menari mengikuti ritme.', cost: 380, cps: 8, cpc: 0 },
  { id: 'combo', order: 11, name: 'Bar Kombo Panas', desc: 'Klik cepat menaikkan pengali warna.', cost: 490, cps: 6, cpc: 3 },
  { id: 'slime', order: 12, name: 'Panel Slime Visual', desc: 'Gelombang cairan memantul di samping.', cost: 620, cps: 12, cpc: 0 },
  { id: 'auto2', order: 13, name: 'Bot Klik Turbo', desc: 'Otomatisasi level dua (+16/detik).', cost: 780, cps: 16, cpc: 0 },
  { id: 'progress', order: 14, name: 'Progress Bar Palsu', desc: 'Selalu di 99% agar kamu terus menunggu.', cost: 960, cps: 14, cpc: 2 },
  { id: 'sparkle', order: 15, name: 'Kilau Bintang Liar', desc: 'Partikel bintang menyebar di seluruh arena.', cost: 1200, cps: 18, cpc: 0 },
  { id: 'beat', order: 16, name: 'Beat Lo-Fi Web Audio', desc: 'Ketukan sintetis lembut 110 BPM.', cost: 1500, cps: 22, cpc: 0 },
  { id: 'chat', order: 17, name: 'Komentar Cepat', desc: 'Aliran komentar singkat tak berguna.', cost: 1900, cps: 26, cpc: 0 },
  { id: 'shake', order: 18, name: 'Getaran Layar', desc: 'Setiap klik mengguncang panel utama.', cost: 2400, cps: 20, cpc: 8 },
  { id: 'cursor', order: 19, name: 'Kursor Ganda', desc: 'Efek bayangan klik mengejar energi.', cost: 3000, cps: 34, cpc: 0 },
  { id: 'rainbow', order: 20, name: 'Bingkai Pelangi', desc: 'Border panel berkilau spektrum warna.', cost: 3800, cps: 40, cpc: 5 },
  { id: 'streak', order: 21, name: 'Api Streak 365 Hari', desc: 'Peringatan dramatis: jangan putus!', cost: 4800, cps: 52, cpc: 0 },
  { id: 'popup', order: 22, name: 'Stiker Rekomendasi', desc: 'Kartu "Harus Kamu Klik!" muncul terus.', cost: 6000, cps: 64, cpc: 0 },
  { id: 'auto3', order: 23, name: 'Server Farm Dopamin', desc: 'Klik otomatis tanpa batas (+110/detik).', cost: 7500, cps: 110, cpc: 0 },
  { id: 'hyper', order: 24, name: 'Mode Overdrive', desc: 'Semua animasi berputar dua kali lipat.', cost: 9500, cps: 140, cpc: 25 },
  { id: 'banner', order: 25, name: 'Pita Selebrasi Emas', desc: 'Puncak kebisingan digital maksimal.', cost: 12000, cps: 180, cpc: 40 },
  { id: 'grass', order: 26, name: 'Sentuh Rumput', desc: 'Matikan seluruh kebisingan. Kembali tenang.', cost: 15000, cps: 0, cpc: 0 },
];

export const TICKER_NEWS: readonly string[] = [
  'BREAKING: Angka di layar baru saja naik lagi tanpa alasan jelas!',
  'LIVE: 4.821 orang dikabarkan menatap logo DVD menunggu pojok.',
  'FLASH: Pakar menyarankan berkedip minimal 1 kali per 5 detik.',
  'UPDATE: Progress bar tetap di 99% demi menjaga ketegangan.',
  'INFO: Udara di luar ruangan ternyata beresolusi tak terbatas.',
];

export const FAKE_COMMENTS: readonly string[] = [
  'W klik terus!', 'tunggu dvd kena pojok', 'kurang kencang nih', 'berapa cps?', 'santai dikit bro', '99+ belum kebuka',
];
