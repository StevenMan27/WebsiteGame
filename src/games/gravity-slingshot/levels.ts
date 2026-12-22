export interface PlanetDef {
  x: number;
  y: number;
  r: number;
  mass: number;
  color: string;
}

export interface SlingshotLevel {
  id: number;
  name: string;
  start: { x: number; y: number };
  portal: { x: number; y: number; r: number };
  planets: PlanetDef[];
}

export const WORLD_W = 800;
export const WORLD_H = 460;

export const SLINGSHOT_LEVELS: readonly SlingshotLevel[] = [
  { id: 1, name: 'Orbit Pertama', start: { x: 110, y: 240 }, portal: { x: 690, y: 220, r: 28 }, planets: [{ x: 400, y: 260, r: 42, mass: 180000, color: '#2563EB' }] },
  { id: 2, name: 'Tikungan Biru', start: { x: 110, y: 360 }, portal: { x: 690, y: 110, r: 26 }, planets: [{ x: 390, y: 230, r: 48, mass: 220000, color: '#0EA5E9' }] },
  { id: 3, name: 'Planet Kembar', start: { x: 95, y: 230 }, portal: { x: 705, y: 230, r: 26 }, planets: [{ x: 320, y: 145, r: 34, mass: 150000, color: '#2563EB' }, { x: 480, y: 315, r: 34, mass: 150000, color: '#7C3AED' }] },
  { id: 4, name: 'Celah Gravitasi', start: { x: 95, y: 230 }, portal: { x: 705, y: 230, r: 25 }, planets: [{ x: 400, y: 120, r: 40, mass: 190000, color: '#0284C7' }, { x: 400, y: 340, r: 40, mass: 190000, color: '#D97706' }] },
  { id: 5, name: 'Busur Tinggi', start: { x: 100, y: 380 }, portal: { x: 700, y: 380, r: 25 }, planets: [{ x: 400, y: 310, r: 50, mass: 250000, color: '#1D4ED8' }] },
  { id: 6, name: 'Slingshot Ganda', start: { x: 90, y: 120 }, portal: { x: 710, y: 350, r: 25 }, planets: [{ x: 290, y: 240, r: 36, mass: 170000, color: '#0EA5E9' }, { x: 520, y: 210, r: 42, mass: 200000, color: '#EC4899' }] },
  { id: 7, name: 'Raksasa Gas', start: { x: 110, y: 230 }, portal: { x: 690, y: 230, r: 24 }, planets: [{ x: 400, y: 230, r: 62, mass: 310000, color: '#EA580C' }] },
  { id: 8, name: 'Segitiga Orbit', start: { x: 90, y: 360 }, portal: { x: 710, y: 110, r: 24 }, planets: [{ x: 270, y: 180, r: 28, mass: 130000, color: '#2563EB' }, { x: 430, y: 310, r: 36, mass: 170000, color: '#16A34A' }, { x: 560, y: 165, r: 28, mass: 130000, color: '#D97706' }] },
  { id: 9, name: 'Lorong Sempit', start: { x: 85, y: 230 }, portal: { x: 715, y: 230, r: 23 }, planets: [{ x: 290, y: 135, r: 38, mass: 175000, color: '#6366F1' }, { x: 460, y: 325, r: 38, mass: 175000, color: '#0D9488' }, { x: 590, y: 140, r: 30, mass: 140000, color: '#2563EB' }] },
  { id: 10, name: 'Ballet Biner', start: { x: 100, y: 100 }, portal: { x: 700, y: 100, r: 24 }, planets: [{ x: 280, y: 250, r: 40, mass: 190000, color: '#0284C7' }, { x: 520, y: 250, r: 40, mass: 190000, color: '#F59E0B' }] },
  { id: 11, name: 'Tiga Sumbu', start: { x: 90, y: 230 }, portal: { x: 710, y: 130, r: 23 }, planets: [{ x: 260, y: 280, r: 32, mass: 145000, color: '#2563EB' }, { x: 430, y: 150, r: 38, mass: 185000, color: '#DC2626' }, { x: 590, y: 310, r: 36, mass: 165000, color: '#14B8A6' }] },
  { id: 12, name: 'Jaring Gravitasi', start: { x: 80, y: 370 }, portal: { x: 720, y: 95, r: 23 }, planets: [{ x: 240, y: 230, r: 28, mass: 120000, color: '#0EA5E9' }, { x: 390, y: 320, r: 30, mass: 130000, color: '#F97316' }, { x: 500, y: 160, r: 34, mass: 160000, color: '#8B5CF6' }, { x: 620, y: 270, r: 26, mass: 115000, color: '#2563EB' }] },
  { id: 13, name: 'Pendulum Surya', start: { x: 100, y: 230 }, portal: { x: 700, y: 370, r: 23 }, planets: [{ x: 320, y: 230, r: 52, mass: 260000, color: '#F59E0B' }, { x: 540, y: 180, r: 34, mass: 160000, color: '#2563EB' }] },
  { id: 14, name: 'Labirin Empat', start: { x: 85, y: 95 }, portal: { x: 715, y: 365, r: 22 }, planets: [{ x: 240, y: 190, r: 30, mass: 135000, color: '#0284C7' }, { x: 390, y: 120, r: 28, mass: 120000, color: '#16A34A' }, { x: 430, y: 320, r: 36, mass: 170000, color: '#DC2626' }, { x: 590, y: 220, r: 32, mass: 150000, color: '#7C3AED' }] },
  { id: 15, name: 'Puncak Tata Surya', start: { x: 85, y: 230 }, portal: { x: 720, y: 230, r: 22 }, planets: [{ x: 260, y: 125, r: 34, mass: 155000, color: '#2563EB' }, { x: 395, y: 230, r: 44, mass: 230000, color: '#EA580C' }, { x: 530, y: 335, r: 34, mass: 155000, color: '#0D9488' }, { x: 605, y: 115, r: 28, mass: 125000, color: '#8B5CF6' }] },
];
