export interface ShipClassDef {
  id: string;
  name: string;
  cost: number;
  cargo: number;
  maxFuel: number;
  maxHull: number;
  atk: number;
  desc: string;
}

export interface ShipModuleDef {
  id: string;
  name: string;
  slot: 'cargo' | 'fuel' | 'weapon' | 'hull' | 'engine';
  cost: number;
  cargoBonus?: number;
  fuelBonus?: number;
  hullBonus?: number;
  atkBonus?: number;
  fuelDiscount?: number;
  desc: string;
}

export const SHIP_CLASSES: readonly ShipClassDef[] = [
  { id: 'shuttle', name: 'Shuttle Kurir', cost: 0, cargo: 18, maxFuel: 60, maxHull: 60, atk: 10, desc: 'Kapal awal lincah.' },
  { id: 'hauler', name: 'Hauler Ringan', cost: 450, cargo: 32, maxFuel: 80, maxHull: 85, atk: 14, desc: 'Ruang kargo ganda.' },
  { id: 'corvette', name: 'Corvette Niaga', cost: 1100, cargo: 44, maxFuel: 100, maxHull: 120, atk: 24, desc: 'Seimbang dagang & tempur.' },
  { id: 'frigate', name: 'Frigate Kargo', cost: 2400, cargo: 64, maxFuel: 125, maxHull: 165, atk: 32, desc: 'Rute jauh aman.' },
  { id: 'cruiser', name: 'Cruiser Armada', cost: 4800, cargo: 82, maxFuel: 155, maxHull: 230, atk: 48, desc: 'Meriam ganda kuat.' },
  { id: 'freighter', name: 'Bulk Freighter', cost: 8500, cargo: 120, maxFuel: 190, maxHull: 280, atk: 54, desc: 'Raksasa angkut komoditas.' },
  { id: 'carrier', name: 'Carrier Dagang', cost: 14500, cargo: 150, maxFuel: 230, maxHull: 360, atk: 76, desc: 'Benteng armada berjalan.' },
  { id: 'dreadnought', name: 'Dreadnought', cost: 24000, cargo: 200, maxFuel: 300, maxHull: 520, atk: 110, desc: 'Kelas puncak penguasa galaksi.' },
];

export const SHIP_MODULES: readonly ShipModuleDef[] = [
  { id: 'mod_c1', name: 'Rak Kargo I', slot: 'cargo', cost: 180, cargoBonus: 10, desc: '+10 Kargo' },
  { id: 'mod_c2', name: 'Rak Kargo II', slot: 'cargo', cost: 520, cargoBonus: 20, desc: '+20 Kargo' },
  { id: 'mod_c3', name: 'Kompresi Kargo', slot: 'cargo', cost: 1400, cargoBonus: 36, desc: '+36 Kargo' },
  { id: 'mod_f1', name: 'Tangki Ekstra I', slot: 'fuel', cost: 160, fuelBonus: 25, desc: '+25 Bahan Bakar' },
  { id: 'mod_f2', name: 'Tangki Ekstra II', slot: 'fuel', cost: 480, fuelBonus: 50, desc: '+50 Bahan Bakar' },
  { id: 'mod_f3', name: 'Tangki Kriogenik', slot: 'fuel', cost: 1250, fuelBonus: 90, desc: '+90 Bahan Bakar' },
  { id: 'mod_w1', name: 'Laser Pulsa', slot: 'weapon', cost: 220, atkBonus: 8, desc: '+8 Serangan' },
  { id: 'mod_w2', name: 'Meriam Plasma', slot: 'weapon', cost: 680, atkBonus: 18, desc: '+18 Serangan' },
  { id: 'mod_w3', name: 'Railgun Orbital', slot: 'weapon', cost: 1900, atkBonus: 36, desc: '+36 Serangan' },
  { id: 'mod_h1', name: 'Pelat Baja', slot: 'hull', cost: 200, hullBonus: 35, desc: '+35 Hull' },
  { id: 'mod_h2', name: 'Perisai Reaktif', slot: 'hull', cost: 620, hullBonus: 75, desc: '+75 Hull' },
  { id: 'mod_h3', name: 'Zirah Neutron', slot: 'hull', cost: 1700, hullBonus: 150, desc: '+150 Hull' },
  { id: 'mod_e1', name: 'Nozzle Ion', slot: 'engine', cost: 260, fuelDiscount: 0.1, desc: '-10% BBM Warp' },
  { id: 'mod_e2', name: 'Warp Efisien', slot: 'engine', cost: 740, fuelDiscount: 0.18, desc: '-18% BBM Warp' },
  { id: 'mod_e3', name: 'Drive Kuantum', slot: 'engine', cost: 2100, fuelDiscount: 0.25, desc: '-25% BBM Warp' },
];

export const STATION_STAGE_COSTS: readonly number[] = [1500, 3500, 7000, 13000, 22000];

export function getShipClass(id: string): ShipClassDef {
  return SHIP_CLASSES.find((s) => s.id === id) ?? (SHIP_CLASSES[0] as ShipClassDef);
}
