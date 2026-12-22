export type Currency = 'IDR' | 'USD';
export type ItemCategory = 'harian' | 'gaya' | 'kendaraan' | 'properti' | 'mega';

export interface ShopItem {
  id: string;
  name: string;
  priceIdr: number;
  priceUsd: number;
  category: ItemCategory;
  accent: string;
}

export const INITIAL_BUDGET: Record<Currency, number> = {
  IDR: 1_000_000_000_000,
  USD: 100_000_000_000,
};

export const SHOP_ITEMS: readonly ShopItem[] = [
  { id: 'esteh', name: 'Es Teh Manis', priceIdr: 5_000, priceUsd: 2, category: 'harian', accent: '#D97706' },
  { id: 'gorengan', name: 'Paket Gorengan', priceIdr: 15_000, priceUsd: 4, category: 'harian', accent: '#EA580C' },
  { id: 'kopi', name: 'Kopi Susu Arena', priceIdr: 28_000, priceUsd: 6, category: 'harian', accent: '#92400E' },
  { id: 'nasi', name: 'Nasi Padang Komplet', priceIdr: 45_000, priceUsd: 12, category: 'harian', accent: '#B45309' },
  { id: 'buku', name: 'Novel Bestseller', priceIdr: 125_000, priceUsd: 25, category: 'harian', accent: '#2563EB' },
  { id: 'bioskop', name: 'Tiket Bioskop VIP', priceIdr: 250_000, priceUsd: 40, category: 'harian', accent: '#DC2626' },
  { id: 'sepatu', name: 'Sneaker Edisi Terbatas', priceIdr: 2_500_000, priceUsd: 220, category: 'gaya', accent: '#0F172A' },
  { id: 'kursi', name: 'Kursi Kerja Ergonomis', priceIdr: 6_500_000, priceUsd: 600, category: 'gaya', accent: '#334155' },
  { id: 'konsol', name: 'Konsol Game Generasi Baru', priceIdr: 9_500_000, priceUsd: 650, category: 'gaya', accent: '#1D4ED8' },
  { id: 'hp', name: 'Smartphone Flagship 1TB', priceIdr: 24_000_000, priceUsd: 1_599, category: 'gaya', accent: '#475569' },
  { id: 'laptop', name: 'Laptop Studio Pro', priceIdr: 45_000_000, priceUsd: 3_500, category: 'gaya', accent: '#0F172A' },
  { id: 'kamera', name: 'Kamera Mirrorless + Lensa', priceIdr: 65_000_000, priceUsd: 5_200, category: 'gaya', accent: '#1E293B' },
  { id: 'jam', name: 'Jam Tangan Mekanis Mewah', priceIdr: 180_000_000, priceUsd: 15_000, category: 'gaya', accent: '#D97706' },
  { id: 'vespa', name: 'Skuter Listrik Premium', priceIdr: 48_000_000, priceUsd: 4_800, category: 'kendaraan', accent: '#0D9488' },
  { id: 'motor', name: 'Motor Sport 1000cc', priceIdr: 420_000_000, priceUsd: 28_000, category: 'kendaraan', accent: '#DC2626' },
  { id: 'kuda', name: 'Kuda Pacu Juara', priceIdr: 750_000_000, priceUsd: 75_000, category: 'gaya', accent: '#78350F' },
  { id: 'emas', name: 'Batangan Emas 1 Kg', priceIdr: 1_500_000_000, priceUsd: 95_000, category: 'gaya', accent: '#EAB308' },
  { id: 'ev', name: 'Sedan Listrik Performa', priceIdr: 1_800_000_000, priceUsd: 120_000, category: 'kendaraan', accent: '#2563EB' },
  { id: 'rumah1', name: 'Rumah Minimalis Kota', priceIdr: 2_800_000_000, priceUsd: 350_000, category: 'properti', accent: '#059669' },
  { id: 'sportcar', name: 'Supercar Bermesin V10', priceIdr: 9_500_000_000, priceUsd: 680_000, category: 'kendaraan', accent: '#EF4444' },
  { id: 'villa', name: 'Vila Tepi Pantai Bali', priceIdr: 18_000_000_000, priceUsd: 1_800_000, category: 'properti', accent: '#0EA5E9' },
  { id: 'kafe', name: 'Franchise 5 Kedai Kopi', priceIdr: 12_000_000_000, priceUsd: 1_200_000, category: 'properti', accent: '#92400E' },
  { id: 'hypercar', name: 'Hypercar Edisi Kolektor', priceIdr: 45_000_000_000, priceUsd: 3_500_000, category: 'kendaraan', accent: '#1E293B' },
  { id: 'helikopter', name: 'Helikopter Pribadi', priceIdr: 68_000_000_000, priceUsd: 5_200_000, category: 'kendaraan', accent: '#475569' },
  { id: 'lukisan', name: 'Lukisan Klasik Museum', priceIdr: 85_000_000_000, priceUsd: 8_500_000, category: 'gaya', accent: '#B45309' },
  { id: 'penthouse', name: 'Penthouse Pusat Jakarta', priceIdr: 95_000_000_000, priceUsd: 12_000_000, category: 'properti', accent: '#1D4ED8' },
  { id: 'yacht', name: 'Yacht 40 Meter', priceIdr: 140_000_000_000, priceUsd: 18_000_000, category: 'kendaraan', accent: '#0284C7' },
  { id: 'resort', name: 'Resor Pulau Tropis', priceIdr: 220_000_000_000, priceUsd: 25_000_000, category: 'properti', accent: '#16A34A' },
  { id: 'jet', name: 'Jet Pribadi Jarak Jauh', priceIdr: 320_000_000_000, priceUsd: 65_000_000, category: 'kendaraan', accent: '#334155' },
  { id: 'pulau', name: 'Pulau Pribadi + Dermaga', priceIdr: 400_000_000_000, priceUsd: 90_000_000, category: 'properti', accent: '#059669' },
  { id: 'film', name: 'Produksi Film Blockbuster', priceIdr: 450_000_000_000, priceUsd: 180_000_000, category: 'mega', accent: '#DC2626' },
  { id: 'mall', name: 'Pusat Perbelanjaan 6 Lantai', priceIdr: 500_000_000_000, priceUsd: 260_000_000, category: 'properti', accent: '#2563EB' },
  { id: 'satelit', name: 'Satelit Komunikasi LEO', priceIdr: 360_000_000_000, priceUsd: 140_000_000, category: 'mega', accent: '#0F172A' },
  { id: 'hotel', name: 'Hotel Bintang 5 Menara Kembar', priceIdr: 620_000_000_000, priceUsd: 420_000_000, category: 'properti', accent: '#D97706' },
  { id: 'konser', name: 'Tur Konser Dunia 20 Kota', priceIdr: 280_000_000_000, priceUsd: 120_000_000, category: 'mega', accent: '#1D4ED8' },
  { id: 'stadion', name: 'Stadion Bola 50.000 Kursi', priceIdr: 720_000_000_000, priceUsd: 850_000_000, category: 'mega', accent: '#16A34A' },
  { id: 'pesawat', name: 'Pesawat Komersial Lebar', priceIdr: 780_000_000_000, priceUsd: 340_000_000, category: 'kendaraan', accent: '#0369A1' },
  { id: 'cruise', name: 'Kapal Pesiar Raksasa', priceIdr: 850_000_000_000, priceUsd: 1_200_000_000, category: 'kendaraan', accent: '#0284C7' },
  { id: 'timf1', name: 'Tim Balap Formula 1', priceIdr: 900_000_000_000, priceUsd: 1_800_000_000, category: 'mega', accent: '#DC2626' },
  { id: 'klub', name: 'Klub Sepak Bola Eropa', priceIdr: 940_000_000_000, priceUsd: 3_500_000_000, category: 'mega', accent: '#1E3A8A' },
  { id: 'skyscrap', name: 'Gedung Pencakar Langit', priceIdr: 880_000_000_000, priceUsd: 1_500_000_000, category: 'properti', accent: '#334155' },
  { id: 'observatorium', name: 'Observatorium Teleskop', priceIdr: 310_000_000_000, priceUsd: 980_000_000, category: 'mega', accent: '#1E293B' },
  { id: 'riset', name: 'Pusat Riset Energi Bersih', priceIdr: 480_000_000_000, priceUsd: 2_400_000_000, category: 'mega', accent: '#0D9488' },
  { id: 'jaringan', name: 'Kabel Laut Antar Benua', priceIdr: 560_000_000_000, priceUsd: 4_500_000_000, category: 'mega', accent: '#2563EB' },
  { id: 'roket', name: 'Program Peluncuran Roket', priceIdr: 950_000_000_000, priceUsd: 6_200_000_000, category: 'mega', accent: '#0F172A' },
];

export interface BadgeDef {
  id: string;
  label: string;
  check: (cart: Record<string, number>, spentPct: number, balance: number) => boolean;
}

export const SHOP_BADGES: readonly BadgeDef[] = [
  { id: 'first', label: 'Transaksi Perdana', check: (c) => Object.values(c).some((q) => q > 0) },
  { id: 'tea', label: 'Juragan Es Teh (100+)', check: (c) => (c.esteh ?? 0) >= 100 },
  { id: 'variety', label: 'Kolektor (10 Jenis)', check: (c) => Object.values(c).filter((q) => q > 0).length >= 10 },
  { id: 'driver', label: 'Garasi Impian', check: (c) => ((c.sportcar ?? 0) + (c.hypercar ?? 0) + (c.ev ?? 0)) >= 3 },
  { id: 'sky', label: 'Penguasa Langit', check: (c) => (c.jet ?? 0) >= 1 || (c.helikopter ?? 0) >= 1 || (c.pesawat ?? 0) >= 1 },
  { id: 'island', label: 'Pemilik Pulau', check: (c) => (c.pulau ?? 0) >= 1 },
  { id: 'space', label: 'Misi Antariksa', check: (c) => (c.satelit ?? 0) >= 1 || (c.roket ?? 0) >= 1 },
  { id: 'sports', label: 'Taipan Olahraga', check: (c) => (c.timf1 ?? 0) >= 1 || (c.klub ?? 0) >= 1 || (c.stadion ?? 0) >= 1 },
  { id: 'half', label: 'Setengah Habis (50%)', check: (_c, pct) => pct >= 50 },
  { id: 'zero', label: 'Saldo Nol Sempurna', check: (c, _pct, bal) => bal === 0 && Object.values(c).some((q) => q > 0) },
];

export function itemPrice(item: ShopItem, currency: Currency): number {
  return currency === 'IDR' ? item.priceIdr : item.priceUsd;
}
