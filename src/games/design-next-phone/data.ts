export type PhoneSide = 'front' | 'back';
export type BodySizeId = 'compact' | 'standard' | 'ultra';

export interface BodySize {
  id: BodySizeId;
  label: string;
  width: number;
  height: number;
  basePrice: number;
  baseWeight: number;
  baseBattery: number;
}

export const BODY_SIZES: readonly BodySize[] = [
  { id: 'compact', label: 'Mini', width: 170, height: 320, basePrice: 499, baseWeight: 145, baseBattery: 3200 },
  { id: 'standard', label: 'Pro', width: 196, height: 368, basePrice: 799, baseWeight: 185, baseBattery: 4500 },
  { id: 'ultra', label: 'Ultra', width: 220, height: 404, basePrice: 1099, baseWeight: 230, baseBattery: 5500 },
];

export const BODY_COLORS: readonly { id: string; label: string; hex: string }[] = [
  { id: 'obsidian', label: 'Obsidian', hex: '#1E293B' },
  { id: 'cobalt', label: 'Kobalt', hex: '#1D4ED8' },
  { id: 'titanium', label: 'Titanium', hex: '#64748B' },
  { id: 'emerald', label: 'Zamrud', hex: '#047857' },
  { id: 'crimson', label: 'Merah Bata', hex: '#B91C1C' },
  { id: 'sand', label: 'Pasir Emas', hex: '#D97706' },
];

export interface HardwarePart {
  id: string;
  label: string;
  price: number;
  weight: number;
  battery: number;
  w: number;
  h: number;
  accent: string;
  kind: 'cam' | 'screen' | 'port' | 'gadget' | 'power' | 'fun';
}

export const HARDWARE_PARTS: readonly HardwarePart[] = [
  { id: 'cam1', label: 'Lensa Utama', price: 90, weight: 12, battery: -120, w: 34, h: 34, accent: '#2563EB', kind: 'cam' },
  { id: 'cam3', label: 'Triple Kamera', price: 240, weight: 28, battery: -260, w: 72, h: 66, accent: '#1D4ED8', kind: 'cam' },
  { id: 'cam5', label: '5 Kamera Pro', price: 490, weight: 46, battery: -420, w: 94, h: 74, accent: '#0EA5E9', kind: 'cam' },
  { id: 'flash', label: 'Ring Flash LED', price: 45, weight: 6, battery: -80, w: 28, h: 28, accent: '#FEF08A', kind: 'cam' },
  { id: 'lidar', label: 'Sensor LiDAR', price: 110, weight: 10, battery: -140, w: 26, h: 26, accent: '#334155', kind: 'cam' },
  { id: 'notch', label: 'Dynamic Notch', price: 80, weight: 4, battery: -40, w: 78, h: 20, accent: '#0F172A', kind: 'screen' },
  { id: 'oled', label: 'Layar Utama OLED', price: 190, weight: 32, battery: -350, w: 140, h: 210, accent: '#38BDF8', kind: 'screen' },
  { id: 'fold', label: 'Engsel Lipat', price: 380, weight: 58, battery: -200, w: 20, h: 160, accent: '#94A3B8', kind: 'screen' },
  { id: 'qwerty', label: 'Keyboard QWERTY', price: 95, weight: 38, battery: 120, w: 138, h: 62, accent: '#475569', kind: 'screen' },
  { id: 'home', label: 'Tombol Home Fisik', price: 30, weight: 5, battery: 50, w: 34, h: 34, accent: '#E2E8F0', kind: 'screen' },
  { id: 'jack', label: 'Jack Audio 3.5mm', price: 25, weight: 4, battery: 100, w: 24, h: 24, accent: '#64748B', kind: 'port' },
  { id: 'usbc', label: 'Dual USB-C', price: 40, weight: 8, battery: 150, w: 46, h: 20, accent: '#CBD5E1', kind: 'port' },
  { id: 'hdmi', label: 'Port HDMI Mini', price: 55, weight: 12, battery: -60, w: 38, h: 20, accent: '#0F172A', kind: 'port' },
  { id: 'sd', label: 'Slot MicroSD', price: 20, weight: 3, battery: 40, w: 30, h: 22, accent: '#D97706', kind: 'port' },
  { id: 'antenna', label: 'Antena Teleskopik', price: 65, weight: 22, battery: -90, w: 20, h: 72, accent: '#DC2626', kind: 'gadget' },
  { id: 'fan', label: 'Kipas Pendingin RGB', price: 130, weight: 44, battery: -380, w: 58, h: 58, accent: '#10B981', kind: 'gadget' },
  { id: 'projector', label: 'Proyektor Mini', price: 290, weight: 52, battery: -520, w: 54, h: 36, accent: '#F59E0B', kind: 'gadget' },
  { id: 'speaker', label: 'Speaker Bass Stereo', price: 75, weight: 36, battery: -210, w: 112, h: 26, accent: '#1E293B', kind: 'gadget' },
  { id: 'solar', label: 'Panel Surya Belakang', price: 140, weight: 34, battery: 1400, w: 106, h: 66, accent: '#1D4ED8', kind: 'power' },
  { id: 'pack', label: 'Baterai Ekstra 5000', price: 110, weight: 95, battery: 5000, w: 104, h: 72, accent: '#16A34A', kind: 'power' },
  { id: 'magsafe', label: 'Cincin Magnetik', price: 45, weight: 14, battery: 300, w: 66, h: 66, accent: '#E2E8F0', kind: 'power' },
  { id: 'cup', label: 'Cup Holder Lipat', price: 85, weight: 68, battery: 0, w: 62, h: 62, accent: '#EA580C', kind: 'fun' },
  { id: 'mirror', label: 'Cermin Swafoto', price: 35, weight: 18, battery: 0, w: 52, h: 52, accent: '#BAE6FD', kind: 'fun' },
  { id: 'handle', label: 'Pegangan Tangan', price: 50, weight: 48, battery: 0, w: 42, h: 92, accent: '#0F172A', kind: 'fun' },
];

export interface PlacedPart {
  uid: number;
  partId: string;
  side: PhoneSide;
  x: number;
  y: number;
}

export interface TechReview {
  outlet: string;
  score: string;
  quote: string;
}

export function buildReviews(
  productName: string,
  price: number,
  weight: number,
  battery: number,
  partIds: readonly string[],
): TechReview[] {
  const camCount = partIds.filter((id) => id.startsWith('cam')).length;
  const hasJack = partIds.includes('jack');
  const hasCup = partIds.includes('cup');
  const hasFan = partIds.includes('fan');

  const score1 = price > 2500 ? '6.5/10' : battery > 6000 ? '9.2/10' : '8.4/10';
  const q1 = hasCup
    ? `${productName} menyelipkan cup holder. Entah brilian atau nekat.`
    : price > 2200
      ? `Harganya bikin dompet menangis, tapi ${productName} jelas berani beda.`
      : `${productName} terasa segar dengan keseimbangan harga dan fitur yang masuk akal.`;

  const score2 = weight > 480 ? '6.0/10' : hasJack ? '9.0/10' : '8.0/10';
  const q2 = weight > 480
    ? `Berat ${weight}g membuat lengan cepat pegal. Anggap saja sekalian olahraga.`
    : hasJack
      ? `Kembalinya jack 3.5mm pada ${productName} layak mendapat tepuk tangan meriah.`
      : `${camCount >= 2 ? 'Modul kameranya agresif' : 'Desainnya cukup rapi'} di genggaman harian.`;

  const score3 = battery < 2500 ? '5.8/10' : hasFan ? '8.8/10' : '8.5/10';
  const q3 = battery < 2500
    ? `Baterai ${battery} mAh memaksa kamu berteman akrab dengan stopkontak.`
    : hasFan
      ? `Kipas pendingin RGB menjaga ${productName} tetap dingin di beban ekstrem.`
      : `Daya tahan ${battery} mAh siap menemani aktivitas seharian penuh.`;

  return [
    { outlet: 'TeknoReview', score: score1, quote: q1 },
    { outlet: 'GadgetMeter', score: score2, quote: q2 },
    { outlet: 'KlinikSinyal', score: score3, quote: q3 },
  ];
}
