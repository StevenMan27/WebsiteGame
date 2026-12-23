import type { DragEvent } from 'react';
import { CATEGORY_META, type AlchemyElement, type ElementCategory } from './data';

interface CategoryIconProps {
  category: ElementCategory;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-5 h-5' }: CategoryIconProps) {
  switch (category) {
    case 'alam':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 2.5C12 2.5 5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5Z" />
        </svg>
      );
    case 'energi':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M13 2 4 14h7l-1 8 10-12h-7l0-8Z" />
        </svg>
      );
    case 'makhluk':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </svg>
      );
    case 'benda':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z" />
          <path d="M3 7l9 5 9-5M12 22V12" />
        </svg>
      );
    case 'budaya':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3l2.6 5.3 5.9.8-4.2 4.1 1 5.8L12 16.2 6.7 19l1-5.8-4.2-4.1 5.9-.8L12 3Z" />
        </svg>
      );
    case 'teknologi':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
        </svg>
      );
    case 'kosmos':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-24 12 12)" />
        </svg>
      );
    case 'mistis':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 2 4 12l8 10 8-10-8-10Z" />
          <path d="M4 12h16M12 2v20" />
        </svg>
      );
  }
}

interface ElementTileProps {
  element: AlchemyElement;
  selected?: boolean;
  hinted?: boolean;
  isNew?: boolean;
  compact?: boolean;
  draggable?: boolean;
  onSelect?: (id: string) => void;
  onDragStartElement?: (id: string, event: DragEvent<HTMLButtonElement>) => void;
}

export function ElementTile({
  element,
  selected = false,
  hinted = false,
  isNew = false,
  compact = false,
  draggable = true,
  onSelect,
  onDragStartElement,
}: ElementTileProps) {
  const meta = CATEGORY_META[element.category];

  const handleDragStart = (event: DragEvent<HTMLButtonElement>): void => {
    event.dataTransfer.setData('text/plain', element.id);
    event.dataTransfer.effectAllowed = 'copy';
    onDragStartElement?.(element.id, event);
  };

  return (
    <button
      type="button"
      draggable={draggable}
      onDragStart={handleDragStart}
      onClick={() => onSelect?.(element.id)}
      aria-pressed={selected}
      title={`${element.name} (${meta.label})`}
      className={`tactile-btn-flat relative min-h-[44px] w-full flex items-center gap-2 text-left select-none touch-manipulation ${
        compact ? 'px-2.5 py-2' : 'px-3 py-2.5'
      } ${
        selected
          ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--border-strong)] shadow-[var(--shadow-sm)]'
          : hinted
            ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] border-[var(--accent)]'
            : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
      }`}
    >
      <span
        className="w-7 h-7 shrink-0 rounded-[6px] border border-[var(--border-strong)] flex items-center justify-center"
        style={{ backgroundColor: meta.bg, color: meta.color }}
      >
        <CategoryIcon category={element.category} className="w-4 h-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block font-bold leading-tight truncate ${compact ? 'text-xs' : 'text-sm'}`}>
          {element.name}
        </span>
        {!compact && (
          <span
            className={`block text-[11px] font-medium leading-tight truncate ${
              selected ? 'opacity-90' : 'text-[var(--text-secondary)]'
            }`}
          >
            {meta.label}
          </span>
        )}
      </span>
      {isNew && (
        <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide rounded-[4px] border border-[var(--border-strong)] bg-[#FACC15] text-[#0F172A]">
          Baru
        </span>
      )}
    </button>
  );
}
