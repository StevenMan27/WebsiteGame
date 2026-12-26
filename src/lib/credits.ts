// Typed view over src/data/credits.json, loaded on demand so the home bundle stays small.
interface UnsplashCreditInfo {
  name: string;
  username: string;
  profile: string;
  photo: string;
  downloadLocation: string;
}

interface UnsplashImage {
  slot: string;
  title: string;
  alt: string;
  credit: UnsplashCreditInfo;
  url: string;
  id: string;
}

interface UnsplashGame {
  slug: string;
  name: string;
  category: string;
  images: UnsplashImage[];
}

interface CommonsFile {
  slot: string;
  file: string;
  title: string;
  artist: string;
  license: string;
  source: string;
  page: string | null;
  alt: string;
  width: number;
  height: number;
}

interface CommonsGame {
  slug: string;
  name: string;
  category: string;
  files: CommonsFile[];
}

interface CreditsSummary {
  unsplashImages: number;
  unsplashPhotographers: number;
  commonsFiles: number;
  commonsLicenses: Record<string, number>;
}

export interface CreditsData {
  generatedAt: string;
  license: Record<string, string>;
  summary: CreditsSummary;
  photographers: string[];
  unsplashGames: UnsplashGame[];
  commonsGames: CommonsGame[];
}

let pending: Promise<CreditsData | null> | null = null;

function isCredits(value: unknown): value is CreditsData {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return Array.isArray(candidate.unsplashGames) && Array.isArray(candidate.commonsGames);
}

export function loadCredits(): Promise<CreditsData | null> {
  if (!pending) {
    pending = import('../data/credits.json')
      .then((module) => {
        const data: unknown = module.default;
        return isCredits(data) ? data : null;
      })
      .catch(() => null);
  }
  return pending;
}

// Folds the Commons license tally into a sorted, readable list.
export function licenseRows(summary: CreditsSummary | undefined): { license: string; count: number }[] {
  if (!summary) return [];
  return Object.entries(summary.commonsLicenses)
    .map(([license, count]) => ({ license, count }))
    .sort((a, b) => b.count - a.count || a.license.localeCompare(b.license, 'id'));
}
