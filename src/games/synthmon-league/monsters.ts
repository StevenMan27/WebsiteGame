export type ElementId = 'api' | 'air' | 'daun' | 'listrik' | 'bumi' | 'void';
export type BodyShape = 'beast' | 'avian' | 'serpent' | 'golem' | 'orb' | 'blade';

export interface MoveDef {
  name: string;
  element: ElementId;
  power: number;
}

export interface SpeciesDef {
  dexId: number; // 1..48
  name: string;
  element: ElementId;
  familyIdx: number; // 0..15
  stage: 1 | 2 | 3;
  shape: BodyShape;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  primaryColor: string;
  accentColor: string;
  evolveAt: number | null; // level to evolve to dexId + 1
  moves: readonly MoveDef[];
}

export const ELEMENT_META: Record<ElementId, { label: string; color: string; bg: string }> = {
  api: { label: 'Api', color: '#EA580C', bg: '#FFEDD5' },
  air: { label: 'Air', color: '#0284C7', bg: '#E0F2FE' },
  daun: { label: 'Daun', color: '#16A34A', bg: '#DCFCE7' },
  listrik: { label: 'Listrik', color: '#CA8A04', bg: '#FEF9C3' },
  bumi: { label: 'Bumi', color: '#78350F', bg: '#FEF3C7' },
  void: { label: 'Void', color: '#7C3AED', bg: '#EDE9FE' },
};

const MOVES_BY_ELEMENT: Record<ElementId, readonly MoveDef[]> = {
  api: [
    { name: 'Percik Bara', element: 'api', power: 24 },
    { name: 'Taring Lava', element: 'api', power: 38 },
    { name: 'Nova Solar', element: 'api', power: 54 },
  ],
  air: [
    { name: 'Riak Arus', element: 'air', power: 24 },
    { name: 'Pusaran Pasang', element: 'air', power: 38 },
    { name: 'Tsunami Siber', element: 'air', power: 54 },
  ],
  daun: [
    { name: 'Sabet Sulur', element: 'daun', power: 24 },
    { name: 'Badai Spora', element: 'daun', power: 38 },
    { name: 'Kanon Rimba', element: 'daun', power: 54 },
  ],
  listrik: [
    { name: 'Pulsa Volt', element: 'listrik', power: 24 },
    { name: 'Busur Plasma', element: 'listrik', power: 38 },
    { name: 'Petir Kuantum', element: 'listrik', power: 54 },
  ],
  bumi: [
    { name: 'Lontar Granit', element: 'bumi', power: 24 },
    { name: 'Retak Tektonik', element: 'bumi', power: 38 },
    { name: 'Meteor Basalt', element: 'bumi', power: 54 },
  ],
  void: [
    { name: 'Iris Bayang', element: 'void', power: 24 },
    { name: 'Gema Kosong', element: 'void', power: 38 },
    { name: 'Singularitas', element: 'void', power: 54 },
  ],
};

interface FamilySpec {
  element: ElementId;
  shape: BodyShape;
  names: readonly [string, string, string];
  primary: string;
  accent: string;
}

const FAMILIES: readonly FamilySpec[] = [
  { element: 'api', shape: 'beast', names: ['Ignikid', 'Pyrofang', 'Solarex'], primary: '#F97316', accent: '#FACC15' },
  { element: 'air', shape: 'serpent', names: ['Droplet', 'Aquafin', 'Leviacore'], primary: '#0EA5E9', accent: '#7DD3FC' },
  { element: 'daun', shape: 'beast', names: ['Sproutik', 'Floravine', 'Verdalord'], primary: '#22C55E', accent: '#BBF7D0' },
  { element: 'listrik', shape: 'avian', names: ['Sparky', 'Voltowl', 'Thundrax'], primary: '#EAB308', accent: '#FEF08A' },
  { element: 'bumi', shape: 'golem', names: ['Pebblit', 'Granitox', 'Titanore'], primary: '#B45309', accent: '#FCD34D' },
  { element: 'void', shape: 'orb', names: ['Nulbit', 'Shadeorb', 'Abysstar'], primary: '#7C3AED', accent: '#C4B5FD' },
  { element: 'api', shape: 'avian', names: ['Emberling', 'Cinderwing', 'Phoenixis'], primary: '#DC2626', accent: '#FDE047' },
  { element: 'air', shape: 'orb', names: ['Mistel', 'Bubbleon', 'Typhoona'], primary: '#06B6D4', accent: '#CFFAFE' },
  { element: 'daun', shape: 'blade', names: ['Leafit', 'Thornedge', 'Sylphblade'], primary: '#15803D', accent: '#86EFAC' },
  { element: 'listrik', shape: 'blade', names: ['Zapbit', 'Arcblade', 'Railstorm'], primary: '#CA8A04', accent: '#FDE047' },
  { element: 'bumi', shape: 'beast', names: ['Sandpup', 'Dunehound', 'Canyonix'], primary: '#A16207', accent: '#FDE68A' },
  { element: 'void', shape: 'blade', names: ['Duskpin', 'Riftclaw', 'Noctivoid'], primary: '#6D28D9', accent: '#F0ABFC' },
  { element: 'api', shape: 'golem', names: ['Magmite', 'Furnacoid', 'Volcanis'], primary: '#EA580C', accent: '#FB7185' },
  { element: 'air', shape: 'avian', names: ['Dewgull', 'Stormbeak', 'Cyclonex'], primary: '#0284C7', accent: '#BAE6FD' },
  { element: 'daun', shape: 'golem', names: ['Mossbug', 'Barkguard', 'Elderoot'], primary: '#16A34A', accent: '#A3E635' },
  { element: 'listrik', shape: 'orb', names: ['Ionix', 'Teslacoil', 'Overvoltz'], primary: '#D97706', accent: '#FEF08A' },
];

export const SPECIES_LIST: readonly SpeciesDef[] = FAMILIES.flatMap((fam, familyIdx) =>
  ([1, 2, 3] as const).map((stage) => {
    const dexId = familyIdx * 3 + stage;
    const baseScale = 1 + (stage - 1) * 0.34;
    const famBoost = 1 + (familyIdx % 4) * 0.06;
    const name = fam.names[stage - 1] ?? fam.names[0];
    return {
      dexId,
      name,
      element: fam.element,
      familyIdx,
      stage,
      shape: fam.shape,
      baseHp: Math.round(48 * baseScale * famBoost),
      baseAtk: Math.round(28 * baseScale * famBoost),
      baseDef: Math.round(24 * baseScale * famBoost),
      primaryColor: fam.primary,
      accentColor: fam.accent,
      evolveAt: stage === 1 ? 8 : stage === 2 ? 16 : null,
      moves: MOVES_BY_ELEMENT[fam.element],
    };
  }),
);

export function getSpecies(dexId: number): SpeciesDef {
  const found = SPECIES_LIST.find((s) => s.dexId === dexId);
  if (found) return found;
  const first = SPECIES_LIST[0];
  if (first) return first;
  return {
    dexId: 1, name: 'Ignikid', element: 'api', familyIdx: 0, stage: 1, shape: 'beast',
    baseHp: 48, baseAtk: 28, baseDef: 24, primaryColor: '#F97316', accentColor: '#FACC15',
    evolveAt: 8, moves: [{ name: 'Percik Bara', element: 'api', power: 24 }],
  };
}
