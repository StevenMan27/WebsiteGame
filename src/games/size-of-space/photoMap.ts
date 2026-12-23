export type PhotoDisplayMode = 'globe' | 'wide' | 'plate' | 'portal' | 'tinted-sun';
export type PhotoBlendMode = 'opaque' | 'screen';

export interface SpacePhotoSpec {
  src: string;
  mode: PhotoDisplayMode;
  blend: PhotoBlendMode;
  filter?: string;
  glowColor?: string;
  credit: string;
  slowSpin?: boolean;
  floatAnim?: boolean;
}

const SUN_SRC = './images/space/sun.jpg';

// Verified public-domain astronomy photography stored self-hosted in public/images/space/
// Solid objects use blend: 'opaque' so background stars never bleed through metal or rock.
export const SPACE_PHOTO_MAP: Readonly<Record<string, SpacePhotoSpec>> = {
  // Era 1: Buatan Manusia & Asteroid
  astronaut: { src: './images/space/astronaut.jpg', mode: 'plate', blend: 'opaque', glowColor: '#3B82F6', credit: 'NASA (Apollo 11)', floatAnim: true },
  voyager1: { src: './images/space/voyager1.jpg', mode: 'wide', blend: 'opaque', glowColor: '#FACC15', credit: 'NASA / JPL', floatAnim: true },
  hubble: { src: './images/space/hubble.jpg', mode: 'plate', blend: 'opaque', glowColor: '#60A5FA', credit: 'NASA (STS-125)', floatAnim: true },
  iss: { src: './images/space/iss.jpg', mode: 'plate', blend: 'opaque', glowColor: '#93C5FD', credit: 'NASA (ISS)', floatAnim: true },
  bennu: { src: './images/space/bennu.jpg', mode: 'globe', blend: 'opaque', glowColor: '#94A3B8', credit: 'NASA / OSIRIS-REx', slowSpin: true },
  comet67p: { src: './images/space/comet67p.jpg', mode: 'globe', blend: 'opaque', glowColor: '#CBD5E1', credit: 'ESA / Rosetta', floatAnim: true },
  halley: { src: './images/space/halley.jpg', mode: 'plate', blend: 'opaque', glowColor: '#BAE6FD', credit: 'NASA / W. Liller', floatAnim: true },
  phobos: { src: './images/space/phobos.jpg', mode: 'globe', blend: 'opaque', glowColor: '#A8A29E', credit: 'NASA / HiRISE', slowSpin: true },

  // Era 2: Bulan & Planet Kerdil
  vesta: { src: './images/space/vesta.jpg', mode: 'globe', blend: 'opaque', glowColor: '#CBD5E1', credit: 'NASA / Dawn', slowSpin: true },
  ceres: { src: './images/space/ceres.jpg', mode: 'globe', blend: 'opaque', glowColor: '#D6D3D1', credit: 'NASA / Dawn', slowSpin: true },
  pluto: { src: './images/space/pluto.jpg', mode: 'globe', blend: 'opaque', glowColor: '#F5CBA7', credit: 'NASA / New Horizons', slowSpin: true },
  europa: { src: './images/space/europa.jpg', mode: 'globe', blend: 'opaque', glowColor: '#FDE68A', credit: 'NASA / Galileo', slowSpin: true },
  moon: { src: './images/space/moon.jpg', mode: 'globe', blend: 'opaque', glowColor: '#E2E8F0', credit: 'NASA / LRO', slowSpin: true },

  // Era 3: Planet Tata Surya
  mercury: { src: './images/space/mercury.jpg', mode: 'globe', blend: 'opaque', glowColor: '#9CA3AF', credit: 'NASA / MESSENGER', slowSpin: true },
  titan: { src: './images/space/titan.jpg', mode: 'globe', blend: 'opaque', glowColor: '#F59E0B', credit: 'NASA / Cassini', slowSpin: true },
  mars: { src: './images/space/mars.jpg', mode: 'globe', blend: 'opaque', glowColor: '#EA580C', credit: 'ESA / Rosetta', slowSpin: true },
  venus: { src: './images/space/venus.jpg', mode: 'globe', blend: 'opaque', glowColor: '#FDE047', credit: 'NASA / Mariner 10', slowSpin: true },
  earth: { src: './images/space/earth.jpg', mode: 'globe', blend: 'opaque', glowColor: '#3B82F6', credit: 'NASA (Apollo 17)', slowSpin: true },
  neptune: { src: './images/space/neptune.jpg', mode: 'globe', blend: 'opaque', glowColor: '#60A5FA', credit: 'NASA / Voyager 2', slowSpin: true },
  uranus: { src: './images/space/uranus.jpg', mode: 'globe', blend: 'opaque', glowColor: '#67E8F9', credit: 'NASA / Voyager 2', slowSpin: true },
  jupiter: { src: './images/space/jupiter.jpg', mode: 'globe', blend: 'opaque', glowColor: '#FDBA74', credit: 'NASA / Hubble', slowSpin: true },

  // Era 4 & 5: Saturnus & Bintang (NASA SDO photosphere plasma, spectrally tinted)
  saturn: { src: './images/space/saturn.jpg', mode: 'wide', blend: 'opaque', glowColor: '#FDE68A', credit: 'NASA / Cassini', floatAnim: true },
  sun: { src: './images/space/sun.jpg', mode: 'globe', blend: 'screen', glowColor: '#F59E0B', credit: 'NASA / SDO', slowSpin: true },
  proxima: { src: SUN_SRC, mode: 'tinted-sun', blend: 'screen', filter: 'hue-rotate(-22deg) saturate(1.45) brightness(0.9)', glowColor: '#EF4444', credit: 'Ilustrasi spektral (NASA/SDO)', slowSpin: true },
  sirius: { src: './images/space/sirius.jpg', mode: 'globe', blend: 'screen', glowColor: '#BAE6FD', credit: 'NASA / Hubble' },
  pollux: { src: SUN_SRC, mode: 'tinted-sun', blend: 'screen', filter: 'hue-rotate(-6deg) saturate(1.15) brightness(1.05)', glowColor: '#FB923C', credit: 'Ilustrasi spektral (NASA/SDO)', slowSpin: true },
  sgr_a: { src: './images/space/sgr_a.jpg', mode: 'globe', blend: 'screen', glowColor: '#F97316', credit: 'Event Horizon Telescope' },
  arcturus: { src: SUN_SRC, mode: 'tinted-sun', blend: 'screen', filter: 'hue-rotate(-10deg) saturate(1.25)', glowColor: '#EA580C', credit: 'Ilustrasi spektral (NASA/SDO)', slowSpin: true },
  aldebaran: { src: SUN_SRC, mode: 'tinted-sun', blend: 'screen', filter: 'hue-rotate(-18deg) saturate(1.35)', glowColor: '#DC2626', credit: 'Ilustrasi spektral (NASA/SDO)', slowSpin: true },
  rigel: { src: SUN_SRC, mode: 'tinted-sun', blend: 'screen', filter: 'hue-rotate(175deg) saturate(1.35) brightness(1.25)', glowColor: '#3B82F6', credit: 'Ilustrasi spektral (NASA/SDO)', slowSpin: true },
  pistol: { src: SUN_SRC, mode: 'tinted-sun', blend: 'screen', filter: 'hue-rotate(165deg) saturate(0.85) brightness(1.35)', glowColor: '#BAE6FD', credit: 'Ilustrasi spektral (NASA/SDO)', slowSpin: true },
  antares: { src: SUN_SRC, mode: 'tinted-sun', blend: 'screen', filter: 'hue-rotate(-24deg) saturate(1.55)', glowColor: '#DC2626', credit: 'Ilustrasi spektral (NASA/SDO)', slowSpin: true },
  betelgeuse: { src: SUN_SRC, mode: 'tinted-sun', blend: 'screen', filter: 'hue-rotate(-20deg) saturate(1.45) brightness(1.05)', glowColor: '#EA580C', credit: 'Ilustrasi spektral (NASA/SDO)', slowSpin: true },
  vy_cma: { src: SUN_SRC, mode: 'tinted-sun', blend: 'screen', filter: 'hue-rotate(-28deg) saturate(1.6) brightness(0.95)', glowColor: '#B91C1C', credit: 'Ilustrasi spektral (NASA/SDO)', slowSpin: true },
  uy_scuti: { src: SUN_SRC, mode: 'tinted-sun', blend: 'screen', filter: 'hue-rotate(-22deg) saturate(1.5)', glowColor: '#DC2626', credit: 'Ilustrasi spektral (NASA/SDO)', slowSpin: true },
  stephenson: { src: SUN_SRC, mode: 'tinted-sun', blend: 'screen', filter: 'hue-rotate(-30deg) saturate(1.65) brightness(0.92)', glowColor: '#991B1B', credit: 'Ilustrasi spektral (NASA/SDO)', slowSpin: true },

  // Era 6, 7 & 8: Lubang Hitam, Nebula, Galaksi, Deep Field
  m87: { src: './images/space/m87.jpg', mode: 'globe', blend: 'screen', glowColor: '#F59E0B', credit: 'Event Horizon Telescope' },
  ring_nebula: { src: './images/space/ring_nebula.jpg', mode: 'globe', blend: 'screen', glowColor: '#2DD4BF', credit: 'NASA / Hubble / ESA' },
  pillars: { src: './images/space/pillars.jpg', mode: 'plate', blend: 'opaque', glowColor: '#14B8A6', credit: 'NASA / ESA / JWST' },
  crab: { src: './images/space/crab.jpg', mode: 'globe', blend: 'screen', glowColor: '#60A5FA', credit: 'NASA / Hubble / ESA' },
  orion: { src: './images/space/orion.jpg', mode: 'plate', blend: 'opaque', glowColor: '#EC4899', credit: 'NASA / Hubble' },
  tarantula: { src: './images/space/tarantula.jpg', mode: 'plate', blend: 'opaque', glowColor: '#F43F5E', credit: 'NASA / Hubble' },
  smc: { src: './images/space/smc.jpg', mode: 'globe', blend: 'screen', glowColor: '#93C5FD', credit: 'DSS2 / NASA' },
  milky_way: { src: './images/space/milky_way.jpg', mode: 'globe', blend: 'screen', glowColor: '#60A5FA', credit: 'NASA / JPL', slowSpin: true },
  andromeda: { src: './images/space/andromeda.jpg', mode: 'plate', blend: 'opaque', glowColor: '#A78BFA', credit: 'NASA / Wikimedia' },
  ic1101: { src: './images/space/ic1101.jpg', mode: 'globe', blend: 'screen', glowColor: '#FBBF24', credit: 'NASA / Hubble' },
  universe: { src: './images/space/universe.jpg', mode: 'plate', blend: 'opaque', glowColor: '#3B82F6', credit: 'NASA / Hubble UDF' },
};
