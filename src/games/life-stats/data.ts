export interface PopulationPoint {
  year: number;
  population: number;
}

export interface HistoryEvent {
  year: number;
  title: string;
}

export interface BirthPreset {
  id: string;
  label: string;
  isoDate: string;
}

export const BIRTH_PRESETS: readonly BirthPreset[] = [
  { id: 'gen-z', label: 'Gen Z (2002)', isoDate: '2002-05-15' },
  { id: 'millennial', label: 'Milenial (1995)', isoDate: '1995-08-17' },
  { id: 'gen-x', label: 'Gen X (1978)', isoDate: '1978-03-10' },
];

// Approximate world population curve (billions converted to absolute counts).
export const WORLD_POPULATION_DATA: readonly PopulationPoint[] = [
  { year: 1900, population: 1_650_000_000 },
  { year: 1920, population: 1_860_000_000 },
  { year: 1930, population: 2_070_000_000 },
  { year: 1940, population: 2_300_000_000 },
  { year: 1950, population: 2_536_000_000 },
  { year: 1960, population: 3_035_000_000 },
  { year: 1970, population: 3_700_000_000 },
  { year: 1980, population: 4_458_000_000 },
  { year: 1990, population: 5_327_000_000 },
  { year: 2000, population: 6_143_000_000 },
  { year: 2010, population: 6_957_000_000 },
  { year: 2020, population: 7_841_000_000 },
  { year: 2026, population: 8_250_000_000 },
  { year: 2030, population: 8_548_000_000 },
];

export const HISTORY_EVENTS: readonly HistoryEvent[] = [
  { year: 1903, title: 'Penerbangan bermesin pertama Wright Bersaudara' },
  { year: 1912, title: 'Kapal RMS Titanic tenggelam di Atlantik Utara' },
  { year: 1928, title: 'Alexander Fleming menemukan penisilin' },
  { year: 1945, title: 'Proklamasi Kemerdekaan Indonesia (17 Agustus)' },
  { year: 1953, title: 'Struktur heliks ganda DNA berhasil diungkap' },
  { year: 1957, title: 'Satelit Sputnik 1 diluncurkan ke orbit Bumi' },
  { year: 1961, title: 'Yuri Gagarin menjadi manusia pertama di luar angkasa' },
  { year: 1969, title: 'Apollo 11 mendaratkan manusia pertama di Bulan' },
  { year: 1971, title: 'Mikroprosesor komersial pertama Intel 4004 dirilis' },
  { year: 1976, title: 'Komputer pribadi Apple I mulai diperkenalkan' },
  { year: 1977, title: 'Wahana Voyager 1 diluncurkan menjelajahi Tata Surya' },
  { year: 1981, title: 'Pesawat ulang-alik pertama Columbia mengudara' },
  { year: 1983, title: 'Protokol TCP/IP diresmikan sebagai fondasi Internet' },
  { year: 1989, title: 'World Wide Web (WWW) dirancang oleh Tim Berners-Lee' },
  { year: 1990, title: 'Teleskop Antariksa Hubble mulai mengorbit Bumi' },
  { year: 1991, title: 'Situs web publik pertama di dunia tayang' },
  { year: 1994, title: 'Eksoplanet pertama di sekitar bintang mirip Matahari ditemukan' },
  { year: 1995, title: 'Bahasa JavaScript dan spesifikasi DVD diperkenalkan' },
  { year: 1997, title: 'Deep Blue mengalahkan juara catur dunia Garry Kasparov' },
  { year: 1998, title: 'Modul pertama Stasiun Antariksa Internasional (ISS) diluncurkan' },
  { year: 2000, title: 'Awak permanen pertama mulai tinggal di ISS' },
  { year: 2001, title: 'Wikipedia diluncurkan sebagai ensiklopedia terbuka' },
  { year: 2003, title: 'Proyek Genom Manusia selesai memetakan DNA manusia' },
  { year: 2004, title: 'Rover Spirit dan Opportunity mendarat di Mars' },
  { year: 2005, title: 'Platform video daring YouTube diluncurkan' },
  { year: 2007, title: 'Era smartphone layar sentuh modern dimulai' },
  { year: 2008, title: 'Large Hadron Collider (LHC) mulai beroperasi di CERN' },
  { year: 2012, title: 'Partikel Higgs boson berhasil dideteksi di CERN' },
  { year: 2012, title: 'Voyager 1 memasuki ruang antarbintang' },
  { year: 2014, title: 'Wahana Philae mendarat di permukaan komet 67P' },
  { year: 2015, title: 'Gelombang gravitasi terdeteksi langsung untuk pertama kali' },
  { year: 2015, title: 'New Horizons memotret planet kerdil Pluto dari dekat' },
  { year: 2016, title: 'AlphaGo mengalahkan juara dunia Go Lee Sedol' },
  { year: 2019, title: 'Foto pertama lubang hitam M87* berhasil dirilis ke publik' },
  { year: 2020, title: 'Pandemi global mengubah cara kerja dan belajar di seluruh dunia' },
  { year: 2021, title: 'Helikopter Ingenuity terbang pertama kali di atmosfer Mars' },
  { year: 2021, title: 'Teleskop Antariksa James Webb (JWST) diluncurkan' },
  { year: 2022, title: 'Misi DART NASA berhasil menggeser orbit asteroid Dimorphos' },
  { year: 2022, title: 'Populasi manusia dunia menembus angka 8 miliar jiwa' },
  { year: 2024, title: 'Pendaratan komersial pertama berhasil mendarat di permukaan Bulan' },
];
