export type BotId = 'agresif' | 'konservatif' | 'penggertak';

export interface BotProfile {
  id: BotId;
  name: string;
  tag: string;
  accent: string;
  noiseRange: number;
  bluffChance: number;
  maxFactor: number;
}

export const BOT_PROFILES: readonly BotProfile[] = [
  {
    id: 'agresif',
    name: 'Vito',
    tag: 'Agresif',
    accent: '#DC2626',
    noiseRange: 0.22,
    bluffChance: 0.28,
    maxFactor: 1.18,
  },
  {
    id: 'konservatif',
    name: 'Nadia',
    tag: 'Konservatif',
    accent: '#059669',
    noiseRange: 0.14,
    bluffChance: 0.08,
    maxFactor: 0.92,
  },
  {
    id: 'penggertak',
    name: 'Raka',
    tag: 'Penggertak',
    accent: '#D97706',
    noiseRange: 0.30,
    bluffChance: 0.42,
    maxFactor: 1.12,
  },
];

export interface BotBidResult {
  botId: BotId;
  name: string;
  bid: number;
  line: string;
}

export function computeBotBids(trueValue: number, botCash: Record<BotId, number>): BotBidResult[] {
  return BOT_PROFILES.map((bot) => {
    const cash = Math.max(0, botCash[bot.id]);
    if (cash < 1000) {
      return { botId: bot.id, name: bot.name, bid: 0, line: 'Lewat dulu, kas tipis.' };
    }
    const noise = (Math.random() * 2 - 1) * bot.noiseRange;
    const bluff = Math.random() < bot.bluffChance;
    const multiplier = bluff ? bot.maxFactor : Math.max(0.45, Math.min(bot.maxFactor, 0.9 + noise));
    const rawBid = Math.round((trueValue * multiplier) / 500) * 500;
    const capped = Math.max(1000, Math.min(cash, rawBid));
    const line = bluff
      ? 'Saya yakin ini mahakarya!'
      : multiplier < 0.75
        ? 'Harga aman saja dulu.'
        : 'Tawaran saya serius.';
    return { botId: bot.id, name: bot.name, bid: capped, line };
  });
}

export function collectorTitle(wealth: number, initial: number): string {
  const ratio = wealth / Math.max(1, initial);
  if (ratio >= 1.6) return 'Kurator Legendaris';
  if (ratio >= 1.25) return 'Kolektor Tajam';
  if (ratio >= 1.0) return 'Pedagang Cermat';
  if (ratio >= 0.7) return 'Penawar Pemula';
  return 'Korban Gertakan';
}
