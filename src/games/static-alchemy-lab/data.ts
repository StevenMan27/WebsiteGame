export type ElementCategory =
  | 'alam'
  | 'energi'
  | 'makhluk'
  | 'benda'
  | 'budaya'
  | 'teknologi'
  | 'kosmos'
  | 'mistis';

export interface AlchemyElement {
  id: string;
  name: string;
  category: ElementCategory;
  starter?: boolean;
}

export interface RecipeEntry {
  a: string;
  b: string;
  outputs: readonly string[];
}

export const STARTER_IDS: readonly string[] = ['air', 'api', 'tanah', 'udara'];

export const CATEGORY_META: Record<ElementCategory, { label: string; color: string; bg: string }> = {
  alam: { label: 'Alam', color: '#0284C7', bg: '#E0F2FE' },
  energi: { label: 'Energi', color: '#EA580C', bg: '#FFEDD5' },
  makhluk: { label: 'Makhluk', color: '#16A34A', bg: '#DCFCE7' },
  benda: { label: 'Benda', color: '#475569', bg: '#E2E8F0' },
  budaya: { label: 'Budaya', color: '#CA8A04', bg: '#FEF9C3' },
  teknologi: { label: 'Teknologi', color: '#2563EB', bg: '#DBEAFE' },
  kosmos: { label: 'Kosmos', color: '#4F46E5', bg: '#E0E7FF' },
  mistis: { label: 'Mistis', color: '#9333EA', bg: '#F3E8FF' },
};

export const ELEMENT_CATEGORIES: readonly ElementCategory[] = [
  'alam', 'energi', 'makhluk', 'benda', 'budaya', 'teknologi', 'kosmos', 'mistis',
];

type RawEl = readonly [id: string, name: string, category: ElementCategory, starter?: boolean];

const RAW_ELEMENTS: readonly RawEl[] = [
  // Alam (22)
  ['air', 'Air', 'alam', true], ['tanah', 'Tanah', 'alam', true], ['udara', 'Udara', 'alam', true],
  ['uap', 'Uap', 'alam'], ['lumpur', 'Lumpur', 'alam'], ['debu', 'Debu', 'alam'],
  ['awan', 'Awan', 'alam'], ['hujan', 'Hujan', 'alam'], ['lava', 'Lava', 'alam'],
  ['batu', 'Batu', 'alam'], ['pasir', 'Pasir', 'alam'], ['angin', 'Angin', 'alam'],
  ['badai', 'Badai', 'alam'], ['sungai', 'Sungai', 'alam'], ['laut', 'Laut', 'alam'],
  ['danau', 'Danau', 'alam'], ['es', 'Es', 'alam'], ['salju', 'Salju', 'alam'],
  ['gunung', 'Gunung', 'alam'], ['gunung_api', 'Gunung Api', 'alam'], ['pulau', 'Pulau', 'alam'],
  ['gurun', 'Gurun', 'alam'], ['gua', 'Gua', 'alam'], ['tanah_liat', 'Tanah Liat', 'alam'],
  // Energi & Kimia (22)
  ['api', 'Api', 'energi', true], ['energi', 'Energi', 'energi'], ['panas', 'Panas', 'energi'],
  ['petir', 'Petir', 'energi'], ['plasma', 'Plasma', 'energi'], ['asap', 'Asap', 'energi'],
  ['abu', 'Abu', 'energi'], ['arang', 'Arang', 'energi'], ['logam', 'Logam', 'energi'],
  ['emas', 'Emas', 'energi'], ['besi', 'Besi', 'energi'], ['baja', 'Baja', 'energi'],
  ['listrik', 'Listrik', 'energi'], ['magnet', 'Magnet', 'energi'], ['kaca', 'Kaca', 'energi'],
  ['kristal', 'Kristal', 'energi'], ['obsidian', 'Obsidian', 'energi'], ['belerang', 'Belerang', 'energi'],
  ['mesiu', 'Mesiu', 'energi'], ['ledakan', 'Ledakan', 'energi'], ['gempa', 'Gempa', 'energi'],
  ['radiasi', 'Radiasi', 'energi'],
  // Makhluk (22)
  ['lumut', 'Lumut', 'makhluk'], ['tumbuhan', 'Tumbuhan', 'makhluk'], ['rumput', 'Rumput', 'makhluk'],
  ['bunga', 'Bunga', 'makhluk'], ['pohon', 'Pohon', 'makhluk'], ['hutan', 'Hutan', 'makhluk'],
  ['biji', 'Biji', 'makhluk'], ['buah', 'Buah', 'makhluk'], ['jamur', 'Jamur', 'makhluk'],
  ['kaktus', 'Kaktus', 'makhluk'], ['kehidupan', 'Kehidupan', 'makhluk'], ['bakteri', 'Bakteri', 'makhluk'],
  ['ikan', 'Ikan', 'makhluk'], ['burung', 'Burung', 'makhluk'], ['hewan', 'Hewan', 'makhluk'],
  ['serangga', 'Serangga', 'makhluk'], ['lebah', 'Lebah', 'makhluk'], ['katak', 'Katak', 'makhluk'],
  ['ular', 'Ular', 'makhluk'], ['manusia', 'Manusia', 'makhluk'], ['petani', 'Petani', 'makhluk'],
  ['koral', 'Koral', 'makhluk'],
  // Benda & Alat (22)
  ['kayu', 'Kayu', 'benda'], ['papan', 'Papan', 'benda'], ['bata', 'Bata', 'benda'],
  ['tembok', 'Tembok', 'benda'], ['rumah', 'Rumah', 'benda'], ['kertas', 'Kertas', 'benda'],
  ['buku', 'Buku', 'benda'], ['alat', 'Alat', 'benda'], ['pedang', 'Pedang', 'benda'],
  ['perisai', 'Perisai', 'benda'], ['roda', 'Roda', 'benda'], ['gerobak', 'Gerobak', 'benda'],
  ['perahu', 'Perahu', 'benda'], ['kapal', 'Kapal', 'benda'], ['jembatan', 'Jembatan', 'benda'],
  ['kain', 'Kain', 'benda'], ['tali', 'Tali', 'benda'], ['lampu', 'Lampu', 'benda'],
  ['cermin', 'Cermin', 'benda'], ['kompas', 'Kompas', 'benda'], ['jam', 'Jam', 'benda'],
  ['koin', 'Koin', 'benda'],
  // Budaya & Pangan (20)
  ['api_unggun', 'Api Unggun', 'budaya'], ['gandum', 'Gandum', 'budaya'], ['tepung', 'Tepung', 'budaya'],
  ['adonan', 'Adonan', 'budaya'], ['roti', 'Roti', 'budaya'], ['madu', 'Madu', 'budaya'],
  ['garam', 'Garam', 'budaya'], ['sup', 'Sup', 'budaya'], ['teh', 'Teh', 'budaya'],
  ['kopi', 'Kopi', 'budaya'], ['musik', 'Musik', 'budaya'], ['puisi', 'Puisi', 'budaya'],
  ['seni', 'Seni', 'budaya'], ['desa', 'Desa', 'budaya'], ['kota', 'Kota', 'budaya'],
  ['kerajaan', 'Kerajaan', 'budaya'], ['pasar', 'Pasar', 'budaya'], ['sekolah', 'Sekolah', 'budaya'],
  ['perpustakaan', 'Perpustakaan', 'budaya'], ['cinta', 'Cinta', 'budaya'],
  // Teknologi (20)
  ['mesin_uap', 'Mesin Uap', 'teknologi'], ['kereta', 'Kereta', 'teknologi'], ['mobil', 'Mobil', 'teknologi'],
  ['pesawat', 'Pesawat', 'teknologi'], ['kabel', 'Kabel', 'teknologi'], ['baterai', 'Baterai', 'teknologi'],
  ['radio', 'Radio', 'teknologi'], ['lensa', 'Lensa', 'teknologi'], ['teleskop', 'Teleskop', 'teknologi'],
  ['mikroskop', 'Mikroskop', 'teknologi'], ['kamera', 'Kamera', 'teknologi'], ['komputer', 'Komputer', 'teknologi'],
  ['internet', 'Internet', 'teknologi'], ['robot', 'Robot', 'teknologi'], ['ai', 'Kecerdasan AI', 'teknologi'],
  ['radar', 'Radar', 'teknologi'], ['roket', 'Roket', 'teknologi'], ['satelit', 'Satelit', 'teknologi'],
  ['laser', 'Laser', 'teknologi'], ['panel_surya', 'Panel Surya', 'teknologi'],
  // Kosmos (16)
  ['langit', 'Langit', 'kosmos'], ['cahaya', 'Cahaya', 'kosmos'], ['matahari', 'Matahari', 'kosmos'],
  ['bulan', 'Bulan', 'kosmos'], ['bintang', 'Bintang', 'kosmos'], ['malam', 'Malam', 'kosmos'],
  ['pelangi', 'Pelangi', 'kosmos'], ['meteor', 'Meteor', 'kosmos'], ['komet', 'Komet', 'kosmos'],
  ['planet', 'Planet', 'kosmos'], ['bumi', 'Bumi', 'kosmos'], ['mars', 'Mars', 'kosmos'],
  ['galaksi', 'Galaksi', 'kosmos'], ['nebula', 'Nebula', 'kosmos'], ['lubang_hitam', 'Lubang Hitam', 'kosmos'],
  ['astronaut', 'Astronaut', 'kosmos'],
  // Mistis & Sains (16)
  ['ilmu', 'Ilmu', 'mistis'], ['pikiran', 'Pikiran', 'mistis'], ['waktu', 'Waktu', 'mistis'],
  ['filosofi', 'Filosofi', 'mistis'], ['alkimia', 'Alkimia', 'mistis'], ['elixir', 'Elixir', 'mistis'],
  ['batu_bertuah', 'Batu Bertuah', 'mistis'], ['golem', 'Golem', 'mistis'], ['phoenix', 'Phoenix', 'mistis'],
  ['naga', 'Naga', 'mistis'], ['griffin', 'Griffin', 'mistis'], ['kraken', 'Kraken', 'mistis'],
  ['aurora', 'Aurora', 'mistis'], ['bayangan', 'Bayangan', 'mistis'], ['mimpi', 'Mimpi', 'mistis'],
  ['portal', 'Portal', 'mistis'],
];

export const ELEMENTS: readonly AlchemyElement[] = RAW_ELEMENTS.map(([id, name, category, starter]) =>
  starter ? { id, name, category, starter } : { id, name, category },
);

export const ELEMENT_MAP: ReadonlyMap<string, AlchemyElement> = new Map(
  ELEMENTS.map((el) => [el.id, el]),
);

// Canonical format: "a+b=out1,out2" (inputs sorted inside parseRecipeLines)
const RAW_RECIPES: readonly string[] = [
  // Dasar & Alam
  'air+api=uap', 'air+tanah=lumpur', 'tanah+udara=debu', 'api+udara=energi', 'api+tanah=lava',
  'udara+udara=angin', 'air+air=sungai', 'api+api=panas', 'air+uap=awan', 'air+awan=hujan',
  'air+lava=batu', 'batu+udara=pasir', 'angin+hujan=badai', 'sungai+sungai=laut',
  'air+sungai=danau', 'udara+awan=langit', 'batu+batu=gunung', 'gunung+lava=gunung_api',
  'laut+batu=pulau', 'pasir+pasir=gurun', 'batu+angin=gua', 'lumpur+pasir=tanah_liat',
  'hujan+angin=es', 'es+udara=salju', 'air+angin=hujan', 'danau+es=salju', 'sungai+tanah=lumpur',
  'angin+batu=pasir', 'api+debu=asap', 'awan+angin=hujan', 'awan+batu=es', 'awan+es=salju',
  'laut+tanah=pulau', 'gunung+tanah=gua', 'debu+air=lumpur', 'lava+udara=batu', 'api+pasir=kaca',
  'pasir+panas=kaca', 'es+lava=obsidian', 'es+api=air', 'salju+api=air', 'salju+panas=air',
  'es+salju=es', 'hujan+gunung=sungai', 'sungai+laut=danau', 'angin+debu=badai',
  'batu+sungai=pasir', 'gunung+sungai=danau', 'tanah+pasir=gurun', 'lava+batu=gunung_api',
  // Energi & Kimia
  'awan+energi=petir', 'petir+api=plasma', 'api+kayu=abu,arang', 'api+pohon=arang',
  'api+batu=logam', 'panas+batu=logam', 'logam+matahari=emas', 'logam+tanah=besi',
  'besi+arang=baja', 'besi+panas=baja', 'petir+logam=listrik', 'energi+logam=listrik',
  'besi+listrik=magnet', 'batu+energi=kristal', 'batu+gunung_api=belerang',
  'belerang+arang=mesiu', 'api+mesiu=ledakan', 'energi+tanah=gempa', 'energi+kristal=radiasi',
  'api+energi=cahaya', 'panas+energi=plasma', 'lava+petir=plasma', 'logam+petir=listrik',
  'batu+magnet=besi', 'baja+energi=magnet', 'pasir+petir=kaca', 'kaca+energi=kristal',
  'batu+api=lava', 'gunung+api=gunung_api', 'gunung_api+tanah=gempa', 'ledakan+gunung=gunung_api',
  'ledakan+batu=debu', 'mesiu+panas=ledakan', 'abu+air=lumpur', 'arang+panas=api',
  'obsidian+energi=radiasi', 'kristal+listrik=radiasi', 'api+lava=panas', 'badai+energi=petir',
  'asap+api=panas', 'debu+panas=asap', 'es+obsidian=batu', 'emas+api=panas',
  // Makhluk
  'air+batu=lumut', 'hujan+tanah=tumbuhan', 'tanah+tumbuhan=rumput', 'tumbuhan+matahari=bunga',
  'tanah+pohon=hutan', 'tumbuhan+tanah=pohon', 'pohon+pohon=hutan', 'bunga+angin=biji',
  'pohon+matahari=buah', 'gua+lumut=jamur', 'gurun+tumbuhan=kaktus', 'energi+lumpur=kehidupan',
  'air+kehidupan=bakteri', 'kehidupan+laut=ikan', 'kehidupan+udara=burung', 'kehidupan+tanah=hewan',
  'bunga+hewan=serangga', 'bunga+serangga=lebah', 'ikan+lumpur=katak', 'gurun+hewan=ular',
  'hewan+pikiran=manusia', 'kehidupan+tanah_liat=manusia', 'manusia+tumbuhan=petani',
  'kehidupan+koral=ikan', 'koral+air=lumut', 'laut+bakteri=koral', 'air+biji=tumbuhan',
  'hujan+biji=tumbuhan', 'bumi+kehidupan=manusia', 'lumut+tanah=rumput', 'rumput+rumput=tumbuhan',
  'rumput+bunga=biji', 'pohon+hujan=buah', 'hutan+api=arang', 'hutan+hujan=jamur',
  'bunga+hujan=buah', 'pasir+tumbuhan=kaktus', 'danau+kehidupan=ikan', 'sungai+kehidupan=katak',
  'hutan+kehidupan=hewan', 'batu+kehidupan=koral', 'lumpur+bakteri=jamur',
  'serangga+air=bakteri', 'ular+hutan=hewan', 'ikan+tanah=katak', 'burung+angin=biji',
  'biji+tanah=pohon', 'lebah+pohon=madu', 'petani+tanah=gandum',
  'air+tumbuhan=lumut', 'tanah+bakteri=jamur', 'bakteri+energi=kehidupan', 'ikan+sungai=koral',
  // Benda & Alat
  'batu+pohon=kayu', 'alat+pohon=kayu', 'alat+kayu=papan', 'api+tanah_liat=bata',
  'bata+bata=tembok', 'kayu+tembok=rumah', 'air+kayu=kertas', 'kertas+kertas=buku',
  'batu+manusia=alat', 'api+besi=pedang', 'besi+kayu=perisai', 'batu+kayu=roda',
  'kayu+roda=gerobak', 'air+kayu=perahu', 'baja+perahu=kapal', 'batu+sungai=jembatan',
  'alat+tumbuhan=kain', 'rumput+rumput=tali', 'kaca+listrik=lampu', 'kaca+logam=cermin',
  'besi+magnet=kompas', 'kaca+pasir=jam', 'alat+emas=koin', 'papan+papan=rumah',
  'papan+air=perahu', 'logam+kayu=alat', 'baja+alat=pedang', 'baja+perisai=kapal',
  'bata+kayu=rumah', 'papan+tembok=rumah', 'bata+sungai=jembatan', 'kain+kayu=perahu',
  'tali+kayu=gerobak', 'emas+bata=kerajaan', 'kayu+batu=jembatan', 'kain+bunga=seni',
  'kertas+alat=buku', 'logam+kaca=cermin', 'kristal+logam=lampu', 'cahaya+kaca=cermin',
  'jam+pasir=waktu', 'kayu+tali=alat', 'batu+bata=tembok', 'kertas+kain=buku',
  // Budaya & Pangan
  'api+kayu=api_unggun', 'petani+rumput=gandum', 'batu+gandum=tepung', 'air+tepung=adonan',
  'adonan+api=roti', 'bunga+lebah=madu', 'laut+matahari=garam', 'air+api_unggun=sup',
  'air+tumbuhan=teh', 'air+biji=kopi', 'angin+manusia=musik', 'buku+cinta=puisi',
  'bunga+manusia=seni', 'rumah+rumah=desa', 'desa+desa=kota', 'kota+pedang=kerajaan',
  'kota+koin=pasar', 'buku+rumah=sekolah', 'buku+sekolah=perpustakaan', 'manusia+manusia=cinta',
  'biji+api=kopi', 'api+roti=arang', 'madu+roti=adonan', 'garam+air=laut',
  'laut+panas=garam', 'buah+api=sup', 'api+tepung=roti', 'kain+seni=puisi',
  'musik+buku=puisi', 'musik+cinta=seni', 'desa+pasar=kota',
  'kota+rumah=kerajaan', 'kota+buku=perpustakaan', 'pasar+koin=emas', 'sekolah+manusia=ilmu',
  'perpustakaan+manusia=ilmu', 'cinta+bunga=puisi', 'api_unggun+hewan=sup', 'api_unggun+roti=roti',
  'gandum+air=adonan', 'gandum+api=roti', 'buah+air=teh', 'teh+panas=api_unggun',
  // Teknologi
  'besi+uap=mesin_uap', 'gerobak+mesin_uap=kereta', 'mesin_uap+roda=mobil', 'burung+logam=pesawat',
  'logam+tali=kabel', 'listrik+logam=baterai', 'listrik+musik=radio', 'kaca+kaca=lensa',
  'lensa+logam=teleskop', 'kaca+lensa=mikroskop', 'cahaya+lensa=kamera', 'kaca+listrik=komputer',
  'komputer+komputer=internet', 'baja+komputer=robot', 'buku+robot=ai', 'kompas+radio=radar',
  'ledakan+pesawat=roket', 'radar+roket=satelit', 'cahaya+kristal=laser', 'kaca+matahari=panel_surya',
  'kabel+listrik=komputer', 'baterai+lampu=kamera', 'baterai+mobil=mobil', 'kereta+listrik=kereta',
  'logam+pesawat=roket', 'baja+mesin_uap=kereta', 'kabel+radio=internet', 'ai+komputer=robot',
  'ai+manusia=filosofi', 'laser+logam=baja', 'panel_surya+listrik=baterai', 'teleskop+bintang=galaksi',
  'mikroskop+air=bakteri', 'kamera+manusia=seni', 'radar+pesawat=satelit', 'roket+listrik=satelit',
  'komputer+musik=radio', 'robot+petani=gandum', 'baterai+komputer=ai', 'laser+cahaya=plasma',
  // Kosmos
  'api+langit=matahari', 'batu+langit=bulan', 'cahaya+langit=bintang', 'bulan+langit=malam',
  'cahaya+hujan=pelangi', 'batu+bintang=meteor', 'bintang+es=komet', 'bintang+tanah=planet',
  'kehidupan+planet=bumi', 'debu+planet=mars', 'bintang+bintang=galaksi', 'bintang+debu=nebula',
  'bintang+ledakan=lubang_hitam', 'manusia+roket=astronaut', 'api+matahari=plasma',
  'matahari+hujan=pelangi', 'malam+bintang=galaksi', 'malam+awan=langit', 'bulan+laut=danau',
  'meteor+tanah=gempa', 'meteor+bumi=ledakan', 'komet+matahari=uap', 'planet+es=mars',
  'nebula+energi=bintang', 'galaksi+ledakan=lubang_hitam', 'astronaut+bulan=batu',
  'astronaut+mars=debu', 'bintang+cahaya=matahari', 'matahari+es=air', 'matahari+salju=air',
  'matahari+batu=panas', 'langit+hujan=pelangi', 'bumi+satelit=internet', 'bulan+cahaya=malam',
  // Mistis & Sains
  'buku+manusia=ilmu', 'energi+manusia=pikiran', 'energi+jam=waktu', 'buku+pikiran=filosofi',
  'emas+ilmu=alkimia', 'alkimia+kehidupan=elixir', 'alkimia+batu=batu_bertuah',
  'kehidupan+tanah_liat=golem', 'api+burung=phoenix', 'api+ular=naga', 'burung+hewan=griffin',
  'gunung+ikan=kraken', 'langit+magnet=aurora', 'cahaya+malam=bayangan', 'malam+pikiran=mimpi',
  'kristal+waktu=portal', 'alkimia+api=emas', 'alkimia+tanah=logam', 'batu_bertuah+logam=emas',
  'batu_bertuah+manusia=elixir', 'elixir+hewan=naga', 'naga+api=lava', 'phoenix+abu=phoenix',
  'aurora+malam=bintang', 'mimpi+seni=puisi', 'mimpi+waktu=portal',
  'portal+bintang=galaksi', 'filosofi+ilmu=ai', 'golem+api=lava', 'kraken+laut=badai',
  'bayangan+manusia=mimpi', 'ilmu+bintang=teleskop', 'ilmu+kristal=laser', 'waktu+manusia=filosofi',
  'griffin+langit=bintang', 'naga+es=komet', 'elixir+tumbuhan=bunga', 'aurora+es=kristal',
];

function parseRecipeLines(lines: readonly string[]): readonly RecipeEntry[] {
  const merged = new Map<string, { a: string; b: string; outputs: string[] }>();
  for (const line of lines) {
    const eqIdx = line.indexOf('=');
    if (eqIdx < 0) continue;
    const pair = line.slice(0, eqIdx).split('+');
    const outs = line.slice(eqIdx + 1).split(',');
    const p0 = pair[0];
    const p1 = pair[1];
    if (!p0 || !p1) continue;
    const [a, b] = p0 <= p1 ? [p0, p1] : [p1, p0];
    const key = `${a}+${b}`;
    const existing = merged.get(key);
    if (existing) {
      for (const out of outs) {
        if (!existing.outputs.includes(out)) existing.outputs.push(out);
      }
    } else {
      merged.set(key, { a, b, outputs: [...outs] });
    }
  }
  return Array.from(merged.values());
}

export const RECIPES: readonly RecipeEntry[] = parseRecipeLines(RAW_RECIPES);
