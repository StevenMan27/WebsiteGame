import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MAX_SEARCH_QUERY_LEN,
  type FuzzySearchResponse,
} from '../../engine/fuzzySearch';
import { sanitizeUserText } from '../../engine/security';
import { readStorageJson, writeStorageJson } from '../../engine/useStorage';
import { resolveTransition, TRANSITION_FAST } from '../../engine/motionPresets';
import { CATEGORY_LABELS, type GameRegistryEntry } from '../../registry/types';
import { useAppContext } from './AppContext';
import { CloseIcon, SearchIcon } from './Icons';
import { HighlightedTitle, SearchSuggestionsPanel, validateSearchHistory } from './fuzzySearchParts';

const HISTORY_KEY = 'pg70_search_history';
const LISTBOX_ID = 'hub-search-dropdown';
const OPTION_ID_PREFIX = 'hub-search-option-';

interface FuzzySearchBarProps {
  value: string;
  onChange: (next: string) => void;
  searchResult: FuzzySearchResponse;
  onSelectGame: (entry: GameRegistryEntry) => void;
}

export function FuzzySearchBar({ value, onChange, searchResult, onSelectGame }: FuzzySearchBarProps) {
  const { reducedMotion } = useAppContext();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [history, setHistory] = useState<string[]>(() =>
    readStorageJson<string[]>(HISTORY_KEY, [], validateSearchHistory)
  );

  const pushHistory = useCallback((rawTerm: string) => {
    const clean = sanitizeUserText(rawTerm, MAX_SEARCH_QUERY_LEN);
    if (clean.length < 2) return;
    setHistory((prev) => {
      const next = [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 3);
      writeStorageJson(HISTORY_KEY, next);
      return next;
    });
  }, []);

  const visibleEntries = useMemo<GameRegistryEntry[]>(() => {
    if (searchResult.matches.length > 0) {
      return searchResult.matches.slice(0, 6).map((m) => m.entry);
    }
    return searchResult.fallbackSuggestions.slice(0, 4);
  }, [searchResult]);

  useEffect(() => {
    setActiveIndex(visibleEntries.length > 0 && value.trim().length > 0 ? 0 : -1);
  }, [visibleEntries, value]);

  useEffect(() => {
    const onGlobalKey = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null;
      const inField =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable === true;

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
        return;
      }
      if (event.key === '/' && !inField) {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, []);

  useEffect(() => {
    const onPointerOutside = (event: PointerEvent): void => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerOutside);
    return () => document.removeEventListener('pointerdown', onPointerOutside);
  }, []);

  const handleChooseGame = useCallback(
    (entry: GameRegistryEntry) => {
      if (value.trim().length >= 2) pushHistory(value);
      setOpen(false);
      onSelectGame(entry);
    },
    [value, pushHistory, onSelectGame]
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Escape') {
      if (open) {
        setOpen(false);
      } else if (value.length > 0) {
        onChange('');
      }
      inputRef.current?.blur();
      return;
    }
    if (!open || visibleEntries.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % visibleEntries.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? visibleEntries.length - 1 : prev - 1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActiveIndex(visibleEntries.length - 1);
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      const selected = visibleEntries[activeIndex];
      if (selected) {
        event.preventDefault();
        handleChooseGame(selected);
      }
    }
  };

  const hasQuery = value.trim().length > 0;
  const hasMatches = searchResult.matches.length > 0;
  const activeOptionId =
    open && activeIndex >= 0 && visibleEntries[activeIndex]
      ? `${OPTION_ID_PREFIX}${visibleEntries[activeIndex].meta.slug}`
      : undefined;

  return (
    <div ref={containerRef} className="relative w-full">
      <label htmlFor="hub-fuzzy-search" className="sr-only">
        Cari game, kategori, atau kata kunci
      </label>
      <div className="relative flex items-center bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-[var(--radius-control)] shadow-[var(--shadow-sm)] focus-within:border-[var(--accent)] focus-within:shadow-[var(--shadow-md)]">
        <span className="pl-3.5 pr-2 text-[var(--text-secondary)] pointer-events-none">
          <SearchIcon className="w-5 h-5" />
        </span>
        <input
          id="hub-fuzzy-search"
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={LISTBOX_ID}
          aria-activedescendant={activeOptionId}
          maxLength={MAX_SEARCH_QUERY_LEN}
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(sanitizeUserText(e.target.value, MAX_SEARCH_QUERY_LEN));
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Cari 70 game, kategori, atau kata kunci..."
          className="w-full min-h-[48px] bg-transparent pr-2 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
        />
        {value.length > 0 ? (
          <button
            type="button"
            aria-label="Hapus kata kunci pencarian"
            onClick={() => {
              onChange('');
              inputRef.current?.focus();
            }}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        ) : (
          <kbd className="hidden sm:inline-flex mr-3 px-2 py-0.5 text-xs font-mono font-medium rounded border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] whitespace-nowrap">
            Ctrl+K
          </kbd>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id={LISTBOX_ID}
            role="listbox"
            aria-label="Hasil pencarian game"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={resolveTransition(TRANSITION_FAST, reducedMotion)}
            className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-[var(--radius-card)] shadow-[var(--shadow-lg)] p-3 max-h-[380px] overflow-y-auto"
          >
            {!hasQuery ? (
              <SearchSuggestionsPanel history={history} onPick={onChange} />
            ) : (
              <div className="space-y-2">
                {searchResult.didYouMean && (
                  <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] px-1 pb-1">
                    <span>Koreksi typo otomatis:</span>
                    <button
                      type="button"
                      onClick={() => onChange(searchResult.didYouMean ?? '')}
                      className="px-2 py-0.5 rounded-[var(--radius-badge)] font-semibold bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] border border-[var(--accent)]"
                    >
                      {searchResult.didYouMean}
                    </button>
                  </div>
                )}

                {!hasMatches && (
                  <p className="text-xs font-medium text-[var(--text-secondary)] px-1">
                    Tidak ada hasil persis untuk &ldquo;{value}&rdquo;. Menampilkan rekomendasi terdekat:
                  </p>
                )}

                {visibleEntries.length === 0 ? (
                  <p className="text-sm text-[var(--text-secondary)] px-2 py-3">
                    Belum ada game terdaftar yang cocok.
                  </p>
                ) : (
                  visibleEntries.map((entry, idx) => {
                    const active = idx === activeIndex;
                    return (
                      <div
                        key={entry.meta.slug}
                        id={`${OPTION_ID_PREFIX}${entry.meta.slug}`}
                        role="option"
                        aria-selected={active}
                        onPointerEnter={() => setActiveIndex(idx)}
                        onClick={() => handleChooseGame(entry)}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 min-h-[44px] text-left rounded-[var(--radius-control)] border cursor-pointer ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]'
                            : 'border-transparent text-[var(--text-primary)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold truncate">
                            <span className="font-mono text-xs opacity-70 mr-2 tabular-nums">
                              #{String(entry.meta.id).padStart(2, '0')}
                            </span>
                            <HighlightedTitle text={entry.meta.title} query={value} />
                          </div>
                          <div className="text-xs text-[var(--text-secondary)] truncate">
                            {entry.meta.tagline}
                          </div>
                        </div>
                        <span className="shrink-0 px-2 py-0.5 text-xs font-semibold rounded-[var(--radius-badge)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap">
                          {CATEGORY_LABELS[entry.meta.category]}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
