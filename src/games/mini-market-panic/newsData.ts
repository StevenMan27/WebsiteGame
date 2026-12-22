export type NewsTone = 'bull' | 'bear' | 'volatile';

export interface MarketNews {
  headline: string;
  tone: NewsTone;
  drift: number;
  volatility: number;
  durationSec: number;
}

export const MARKET_NEWS: readonly MarketNews[] = [
  { headline: 'Emiten teknologi rilis produk baru, pesanan tembus rekor.', tone: 'bull', drift: 0.018, volatility: 0.018, durationSec: 9 },
  { headline: 'Laba kuartalan melampaui estimasi analis sebesar 32%.', tone: 'bull', drift: 0.022, volatility: 0.016, durationSec: 8 },
  { headline: 'Dana pensiun asing mengumumkan pembelian besar.', tone: 'bull', drift: 0.016, volatility: 0.014, durationSec: 10 },
  { headline: 'Suku bunga acuan ditahan lebih rendah dari perkiraan.', tone: 'bull', drift: 0.014, volatility: 0.015, durationSec: 9 },
  { headline: 'Ekspansi pabrik selesai dua bulan lebih cepat.', tone: 'bull', drift: 0.015, volatility: 0.012, durationSec: 8 },
  { headline: 'Perusahaan umumkan dividen spesial untuk pemegang saham.', tone: 'bull', drift: 0.020, volatility: 0.014, durationSec: 8 },
  { headline: 'Kemitraan strategis dengan produsen baterai global diresmikan.', tone: 'bull', drift: 0.019, volatility: 0.019, durationSec: 9 },
  { headline: 'Rating kredit perusahaan naik dua tingkat sekaligus.', tone: 'bull', drift: 0.013, volatility: 0.012, durationSec: 9 },
  { headline: 'Penjualan musim liburan melonjak 45% year-on-year.', tone: 'bull', drift: 0.017, volatility: 0.015, durationSec: 8 },
  { headline: 'Buyback saham senilai Rp 2 triliun resmi disetujui.', tone: 'bull', drift: 0.015, volatility: 0.013, durationSec: 9 },
  { headline: 'Gangguan rantai pasok menahan pengiriman di pelabuhan utama.', tone: 'bear', drift: -0.018, volatility: 0.020, durationSec: 9 },
  { headline: 'Laporan keuangan direvisi turun akibat biaya logistik.', tone: 'bear', drift: -0.022, volatility: 0.018, durationSec: 9 },
  { headline: 'Investor institusi melepas 5 juta lot di sesi siang.', tone: 'bear', drift: -0.020, volatility: 0.022, durationSec: 8 },
  { headline: 'Regulator memperketat aturan ekspor komoditas utama.', tone: 'bear', drift: -0.015, volatility: 0.017, durationSec: 9 },
  { headline: 'Suku bunga global naik mengejutkan pasar.', tone: 'bear', drift: -0.017, volatility: 0.019, durationSec: 9 },
  { headline: 'Pabrik terbesar berhenti sementara untuk audit keamanan.', tone: 'bear', drift: -0.019, volatility: 0.016, durationSec: 8 },
  { headline: 'Kompetitor meluncurkan produk serupa dengan harga setengahnya.', tone: 'bear', drift: -0.021, volatility: 0.021, durationSec: 9 },
  { headline: 'Margin keuntungan menyusut karena inflasi bahan baku.', tone: 'bear', drift: -0.014, volatility: 0.015, durationSec: 8 },
  { headline: 'Analis senior memangkas target harga saham 25%.', tone: 'bear', drift: -0.016, volatility: 0.017, durationSec: 9 },
  { headline: 'Utang jangka pendek perusahaan jadi sorotan media.', tone: 'bear', drift: -0.018, volatility: 0.020, durationSec: 8 },
  { headline: 'Rumor akuisisi beredar liar, perusahaan belum berkomentar.', tone: 'volatile', drift: 0.004, volatility: 0.042, durationSec: 8 },
  { headline: 'Aksi tarik-menarik bandar bikin harga loncat tajam.', tone: 'volatile', drift: 0.0, volatility: 0.048, durationSec: 7 },
  { headline: 'Konferensi pers dadakan dijadwalkan lima menit lagi.', tone: 'volatile', drift: 0.002, volatility: 0.038, durationSec: 8 },
  { headline: 'Volume transaksi melonjak 6 kali lipat rata-rata harian.', tone: 'volatile', drift: 0.005, volatility: 0.040, durationSec: 8 },
  { headline: 'Spekulasi merger memicu gelombang beli dan jual serentak.', tone: 'volatile', drift: -0.003, volatility: 0.045, durationSec: 8 },
  { headline: 'Nilai tukar berayun ekstrem sepanjang jam perdagangan.', tone: 'volatile', drift: -0.002, volatility: 0.036, durationSec: 9 },
  { headline: 'Algoritma trading otomatis aktif massal di papan atas.', tone: 'volatile', drift: 0.0, volatility: 0.044, durationSec: 7 },
  { headline: 'Bocoran survei konsumen membagi opini pasar dua kubu.', tone: 'volatile', drift: 0.003, volatility: 0.035, durationSec: 8 },
  { headline: 'Pembukaan sesi sore disertai lonjakan order tak biasa.', tone: 'volatile', drift: 0.001, volatility: 0.039, durationSec: 8 },
  { headline: 'Berita ekonomi global dirilis serentak, pasar siaga penuh.', tone: 'volatile', drift: 0.0, volatility: 0.046, durationSec: 8 },
];
