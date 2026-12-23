import {
  getHighlightSegments,
  MAX_SEARCH_QUERY_LEN,
} from '../../engine/fuzzySearch';
import { sanitizeUserText } from '../../engine/security';

export function validateSearchHistory(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null;
  const items: string[] = [];
  for (const entry of raw) {
    if (typeof entry === 'string') {
      const safe = sanitizeUserText(entry, MAX_SEARCH_QUERY_LEN);
      if (safe.length > 0 && !items.includes(safe)) items.push(safe);
    }
    if (items.length >= 3) break;
  }
  return items;
}

import { ClockIcon } from './Icons';

const POPULAR_CHIPS = ['Space', 'Marathon', 'Puzzle', 'Password', 'Alchemy'] as const;

export function SearchSuggestionsPanel({
  history,
  onPick,
}: {
  history: readonly string[];
  onPick: (term: string) => void;
}) {
  return (
    <div className="space-y-3">
      {history.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-[var(--text-secondary)] mb-2">Pencarian terakhir</p>
          <div className="flex flex-wrap gap-2">
            {history.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onPick(term)}
                className="tactile-btn-flat inline-flex items-center gap-1.5 min-h-[44px] px-3 text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              >
                <ClockIcon className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                <span>{term}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div>
        <p className="text-xs font-semibold text-[var(--text-secondary)] mb-2">Kata kunci populer</p>
        <div className="flex flex-wrap gap-2">
          {POPULAR_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => onPick(chip)}
              className="tactile-btn-flat min-h-[44px] px-3 text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HighlightedTitle({ text, query }: { text: string; query: string }) {
  const segments = getHighlightSegments(text, query);
  return (
    <>
      {segments.map((seg, idx) =>
        seg.matched ? (
          <mark
            key={idx}
            className="rounded px-0.5 bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]"
          >
            {seg.text}
          </mark>
        ) : (
          <span key={idx}>{seg.text}</span>
        )
      )}
    </>
  );
}
