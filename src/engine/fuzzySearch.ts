import {
  CATEGORY_LABELS,
  DURATION_LABELS,
  type GameRegistryEntry,
} from '../registry/types';
import { sanitizeUserText } from './security';

export const MAX_SEARCH_QUERY_LEN = 80;
const MAX_DISTANCE_TOKEN_LEN = 40;
const STRONG_MATCH_THRESHOLD = 220;

export interface HighlightSegment {
  text: string;
  matched: boolean;
}

export interface FuzzyMatchResult {
  entry: GameRegistryEntry;
  score: number;
  usedTypoFallback: boolean;
}

export interface FuzzySearchResponse {
  query: string;
  matches: FuzzyMatchResult[];
  didYouMean: string | null;
  fallbackSuggestions: GameRegistryEntry[];
}

interface IndexedGame {
  entry: GameRegistryEntry;
  titleNorm: string;
  slugNorm: string;
  taglineNorm: string;
  categoryNorm: string;
  durationNorm: string;
  keywordsNorm: string[];
  tokens: string[];
  acronym: string;
}

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim();
}

function maxEditDistance(length: number): number {
  if (length < 3) return 0;
  if (length <= 4) return 1;
  if (length <= 8) return 2;
  return 3;
}

// Optimal string alignment distance handles single-character transpositions like "spcae" -> "space".
export function damerauLevenshtein(source: string, target: string): number {
  const a = source.slice(0, MAX_DISTANCE_TOKEN_LEN);
  const b = target.slice(0, MAX_DISTANCE_TOKEN_LEN);
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const width = n + 1;
  const matrix = new Int32Array((m + 1) * width);
  for (let i = 0; i <= m; i += 1) matrix[i * width] = i;
  for (let j = 0; j <= n; j += 1) matrix[j] = j;

  for (let i = 1; i <= m; i += 1) {
    const chA = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j += 1) {
      const chB = b.charCodeAt(j - 1);
      const cost = chA === chB ? 0 : 1;
      const deletion = (matrix[(i - 1) * width + j] ?? 0) + 1;
      const insertion = (matrix[i * width + (j - 1)] ?? 0) + 1;
      const substitution = (matrix[(i - 1) * width + (j - 1)] ?? 0) + cost;
      let best = Math.min(deletion, insertion, substitution);

      if (
        i > 1 &&
        j > 1 &&
        chA === b.charCodeAt(j - 2) &&
        a.charCodeAt(i - 2) === chB
      ) {
        const transpose = (matrix[(i - 2) * width + (j - 2)] ?? 0) + cost;
        if (transpose < best) best = transpose;
      }
      matrix[i * width + j] = best;
    }
  }

  return matrix[m * width + n] ?? Math.max(m, n);
}

function isOrderedSubsequence(query: string, target: string): boolean {
  if (query.length < 2) return false;
  let qIdx = 0;
  for (let tIdx = 0; tIdx < target.length && qIdx < query.length; tIdx += 1) {
    if (query.charCodeAt(qIdx) === target.charCodeAt(tIdx)) {
      qIdx += 1;
    }
  }
  return qIdx === query.length;
}

function buildIndex(entry: GameRegistryEntry): IndexedGame {
  const titleNorm = normalizeText(entry.meta.title);
  const slugNorm = entry.meta.slug.toLowerCase().replace(/-/g, ' ');
  const taglineNorm = normalizeText(entry.meta.tagline);
  const categoryNorm = `${entry.meta.category} ${CATEGORY_LABELS[entry.meta.category].toLowerCase()}`;
  const durationNorm = `${entry.meta.duration} ${DURATION_LABELS[entry.meta.duration].toLowerCase()}`;
  const keywordsNorm = entry.meta.keywords.map(normalizeText).filter(Boolean);
  const tokenSet = new Set<string>();
  for (const part of `${titleNorm} ${slugNorm} ${keywordsNorm.join(' ')}`.split(' ')) {
    if (part.length >= 2) tokenSet.add(part);
  }
  const acronym = titleNorm.split(' ').filter(Boolean).map((w) => w[0] ?? '').join('');
  return { entry, titleNorm, slugNorm, taglineNorm, categoryNorm, durationNorm, keywordsNorm, tokens: Array.from(tokenSet), acronym };
}

function scoreSingleToken(token: string, item: IndexedGame): { score: number; typo: boolean } {
  if (item.titleNorm === token || item.slugNorm === token) {
    return { score: 1000, typo: false };
  }
  if (
    item.titleNorm.startsWith(token) ||
    item.slugNorm.startsWith(token) ||
    item.keywordsNorm.some((kw) => kw.startsWith(token))
  ) {
    return { score: 800, typo: false };
  }
  if (item.titleNorm.includes(token) || item.slugNorm.includes(token)) {
    return { score: 620, typo: false };
  }
  if (item.keywordsNorm.some((kw) => kw.includes(token))) {
    return { score: 560, typo: false };
  }
  if (item.taglineNorm.includes(token)) {
    return { score: 420, typo: false };
  }

  let bestTypo = 0;
  const maxDist = maxEditDistance(token.length);
  if (maxDist > 0) {
    for (const candidate of item.tokens) {
      if (Math.abs(candidate.length - token.length) > maxDist) continue;
      const dist = damerauLevenshtein(token, candidate);
      if (dist > 0 && dist <= maxDist) {
        const candidateScore = 520 - dist * 90;
        if (candidateScore > bestTypo) {
          bestTypo = candidateScore;
        }
      }
    }
  }
  if (bestTypo > 0) {
    return { score: bestTypo, typo: true };
  }

  if (
    (token.length >= 2 && item.acronym.startsWith(token)) ||
    isOrderedSubsequence(token, item.titleNorm.replace(/\s+/g, ''))
  ) {
    return { score: 380, typo: false };
  }
  if (item.categoryNorm.includes(token) || item.durationNorm.includes(token)) {
    return { score: 250, typo: false };
  }
  return { score: 0, typo: false };
}

function scoreEntry(queryNorm: string, queryTokens: string[], item: IndexedGame): FuzzyMatchResult {
  if (item.titleNorm === queryNorm || item.slugNorm === queryNorm) {
    return { entry: item.entry, score: 1000, usedTypoFallback: false };
  }
  if (item.titleNorm.startsWith(queryNorm) || item.slugNorm.startsWith(queryNorm)) {
    return { entry: item.entry, score: 840, usedTypoFallback: false };
  }
  if (item.titleNorm.includes(queryNorm) || item.slugNorm.includes(queryNorm)) {
    return { entry: item.entry, score: 660, usedTypoFallback: false };
  }

  let total = 0;
  let anyTypo = false;
  let matchedCount = 0;

  for (const token of queryTokens) {
    const result = scoreSingleToken(token, item);
    if (result.score > 0) {
      total += result.score;
      matchedCount += 1;
      if (result.typo) anyTypo = true;
    }
  }

  if (matchedCount === 0) {
    const maxDist = maxEditDistance(queryNorm.length);
    if (maxDist > 0) {
      const dist = damerauLevenshtein(queryNorm, item.titleNorm);
      if (dist > 0 && dist <= maxDist) {
        return { entry: item.entry, score: 520 - dist * 90, usedTypoFallback: true };
      }
    }
    return { entry: item.entry, score: 0, usedTypoFallback: false };
  }

  const avgScore = total / queryTokens.length;
  const coverageBonus = matchedCount === queryTokens.length ? 80 : 0;
  return {
    entry: item.entry,
    score: Math.round(avgScore + coverageBonus),
    usedTypoFallback: anyTypo,
  };
}

export function searchGames(
  games: readonly GameRegistryEntry[],
  rawQuery: string,
): FuzzySearchResponse {
  const sanitized = sanitizeUserText(rawQuery, MAX_SEARCH_QUERY_LEN);
  const queryNorm = normalizeText(sanitized);
  if (queryNorm.length === 0) {
    return {
      query: '',
      matches: games.map((entry) => ({ entry, score: 0, usedTypoFallback: false })),
      didYouMean: null,
      fallbackSuggestions: [],
    };
  }

  const queryTokens = queryNorm.split(' ').filter((part) => part.length > 0).slice(0, 8);
  const scored = games.map((entry) => scoreEntry(queryNorm, queryTokens, buildIndex(entry)));

  const sorted = scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const orderA = a.entry.meta.featuredOrder ?? Number.MAX_SAFE_INTEGER;
    const orderB = b.entry.meta.featuredOrder ?? Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) return orderA - orderB;
    return a.entry.meta.id - b.entry.meta.id;
  });

  const matches = sorted.filter((item) => item.score >= STRONG_MATCH_THRESHOLD);
  const top = matches[0];
  const didYouMean = top && top.usedTypoFallback ? top.entry.meta.title : null;
  const fallbackSuggestions =
    matches.length === 0
      ? sorted.slice(0, 4).map((item) => item.entry)
      : [];

  return {
    query: sanitized,
    matches,
    didYouMean,
    fallbackSuggestions,
  };
}

function sliceHighlight(text: string, idx: number, len: number): HighlightSegment[] {
  const segments: HighlightSegment[] = [];
  if (idx > 0) segments.push({ text: text.slice(0, idx), matched: false });
  segments.push({ text: text.slice(idx, idx + len), matched: true });
  if (idx + len < text.length) segments.push({ text: text.slice(idx + len), matched: false });
  return segments;
}

export function getHighlightSegments(text: string, rawQuery: string): HighlightSegment[] {
  const cleanQuery = sanitizeUserText(rawQuery, MAX_SEARCH_QUERY_LEN).toLowerCase();
  if (cleanQuery.length === 0 || text.length === 0) return [{ text, matched: false }];

  const lowerText = text.toLowerCase();
  const directIdx = lowerText.indexOf(cleanQuery);
  if (directIdx !== -1) return sliceHighlight(text, directIdx, cleanQuery.length);

  const firstToken = cleanQuery.split(/\s+/)[0] ?? '';
  if (firstToken.length >= 2) {
    const tokenIdx = lowerText.indexOf(firstToken);
    if (tokenIdx !== -1) return sliceHighlight(text, tokenIdx, firstToken.length);
  }
  return [{ text, matched: false }];
}
