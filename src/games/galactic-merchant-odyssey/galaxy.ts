export type FactionId = 'federation' | 'syndicate' | 'guild' | 'frontier';
export type EconomyKind = 'agri' | 'mining' | 'tech' | 'industrial' | 'hub';

export interface FactionDef {
  id: FactionId;
  name: string;
  color: string;
}

export interface StarSystemDef {
  id: string;
  name: string;
  x: number; // 0..100
  y: number; // 0..100
  faction: FactionId;
  economy: EconomyKind;
  danger: number; // 1..5
  color: string;
}

export const FACTIONS: readonly FactionDef[] = [
  { id: 'federation', name: 'Federasi Surya', color: '#38BDF8' },
  { id: 'guild', name: 'Gilda Dagang', color: '#FACC15' },
  { id: 'syndicate', name: 'Sindikat Nebula', color: '#C084FC' },
  { id: 'frontier', name: 'Perbatasan Bebas', color: '#FB923C' },
];

export const STAR_SYSTEMS: readonly StarSystemDef[] = [
  { id: 'sol', name: 'Sol Prime', x: 50, y: 50, faction: 'federation', economy: 'hub', danger: 1, color: '#FDE047' },
  { id: 'alpha', name: 'Alpha Centauri', x: 40, y: 38, faction: 'federation', economy: 'agri', danger: 1, color: '#4ADE80' },
  { id: 'sirius', name: 'Sirius Bay', x: 62, y: 42, faction: 'guild', economy: 'tech', danger: 1, color: '#38BDF8' },
  { id: 'vega', name: 'Vega Dock', x: 32, y: 54, faction: 'guild', economy: 'industrial', danger: 1, color: '#60A5FA' },
  { id: 'tau', name: 'Tau Ceti', x: 44, y: 66, faction: 'federation', economy: 'agri', danger: 1, color: '#22C55E' },
  { id: 'procyon', name: 'Procyon', x: 68, y: 60, faction: 'guild', economy: 'hub', danger: 2, color: '#FACC15' },
  { id: 'altair', name: 'Altair Forge', x: 24, y: 32, faction: 'federation', economy: 'mining', danger: 2, color: '#94A3B8' },
  { id: 'deneb', name: 'Deneb Spire', x: 76, y: 26, faction: 'syndicate', economy: 'tech', danger: 3, color: '#A855F7' },
  { id: 'rigel', name: 'Rigel Reach', x: 84, y: 48, faction: 'syndicate', economy: 'industrial', danger: 3, color: '#818CF8' },
  { id: 'polaris', name: 'Polaris Gate', x: 50, y: 16, faction: 'federation', economy: 'hub', danger: 2, color: '#E0F2FE' },
  { id: 'arcturus', name: 'Arcturus', x: 18, y: 66, faction: 'frontier', economy: 'mining', danger: 3, color: '#F97316' },
  { id: 'capella', name: 'Capella Fields', x: 34, y: 18, faction: 'guild', economy: 'agri', danger: 2, color: '#FDE68A' },
  { id: 'spica', name: 'Spica Vault', x: 58, y: 80, faction: 'syndicate', economy: 'tech', danger: 3, color: '#C084FC' },
  { id: 'antares', name: 'Antares Rift', x: 82, y: 76, faction: 'frontier', economy: 'mining', danger: 4, color: '#EF4444' },
  { id: 'fomalhaut', name: 'Fomalhaut', x: 14, y: 46, faction: 'frontier', economy: 'agri', danger: 3, color: '#34D399' },
  { id: 'betelgeuse', name: 'Betelgeuse', x: 90, y: 24, faction: 'frontier', economy: 'mining', danger: 5, color: '#DC2626' },
  { id: 'canopus', name: 'Canopus Port', x: 34, y: 86, faction: 'guild', economy: 'industrial', danger: 3, color: '#FBBF24' },
  { id: 'ald', name: 'Aldebaran', x: 68, y: 16, faction: 'syndicate', economy: 'industrial', danger: 4, color: '#FB7185' },
  { id: 'hadar', name: 'Hadar Deep', x: 16, y: 84, faction: 'frontier', economy: 'tech', danger: 4, color: '#22D3EE' },
  { id: 'nexus', name: 'Nexus Core', x: 90, y: 86, faction: 'syndicate', economy: 'hub', danger: 5, color: '#FDE047' },
];

export function getStarSystem(id: string): StarSystemDef {
  return STAR_SYSTEMS.find((s) => s.id === id) ?? (STAR_SYSTEMS[0] as StarSystemDef);
}

export function calcJumpFuel(a: StarSystemDef, b: StarSystemDef): number {
  const dist = Math.hypot(a.x - b.x, a.y - b.y);
  return Math.max(4, Math.round(dist * 0.65));
}
