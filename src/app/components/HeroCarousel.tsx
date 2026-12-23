import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CATEGORY_LABELS,
  DURATION_LABELS,
  type GameRegistryEntry,
} from '../../registry/types';

interface HeroCarouselProps {
  games: readonly GameRegistryEntry[];
  reducedMotion: boolean;
}

const SHELF_SIZE = 8;
const ROTATE_MS = 5000;

function pickRandomShelf(games: readonly GameRegistryEntry[]): GameRegistryEntry[] {
  const upgraded = games.filter((entry) => entry.bannerUrl.startsWith('./images/'));
  const pool = [...(upgraded.length >= SHELF_SIZE ? upgraded : games)];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = pool[i];
    const b = pool[j];
    if (a && b) {
      pool[i] = b;
      pool[j] = a;
    }
  }
  return pool.slice(0, Math.min(SHELF_SIZE, pool.length));
}

export function HeroCarousel({ games, reducedMotion }: HeroCarouselProps) {
  const navigate = useNavigate();
  const shelf = useMemo(() => pickRandomShelf(games), [games]);
  const [selected, setSelected] = useState(0);
  const [hovering, setHovering] = useState(false);

  const dragStartXRef = useRef<number | null>(null);
  const didSwipeRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const shelfRef = useRef<HTMLDivElement | null>(null);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const shelfDragRef = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const stopTimer = useCallback((): void => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback((): void => {
    stopTimer();
    if (reducedMotion || shelf.length <= 1) return;
    timerRef.current = window.setInterval(() => {
      if (!hovering) {
        setSelected((prev) => (prev + 1) % shelf.length);
      }
    }, ROTATE_MS);
  }, [hovering, reducedMotion, shelf.length, stopTimer]);

  useEffect(() => {
    startTimer();
    return stopTimer;
  }, [startTimer, stopTimer]);

  useEffect(() => {
    const activeTile = tileRefs.current[selected];
    const container = shelfRef.current;
    if (!activeTile || !container) return;
    const targetLeft =
      activeTile.offsetLeft - container.clientWidth / 2 + activeTile.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [reducedMotion, selected]);

  const goTo = useCallback((idx: number): void => {
    if (shelf.length === 0) return;
    const next = (idx + shelf.length) % shelf.length;
    setSelected(next);
    startTimer();
  }, [shelf.length, startTimer]);

  const handleOpenActive = useCallback((): void => {
    const active = shelf[selected];
    if (active) navigate(`/play/${active.meta.slug}`);
  }, [navigate, selected, shelf]);

  if (shelf.length === 0) return null;

  return (
    <section aria-label="Sorotan game" className="space-y-3.5">
      <div
        role="button"
        tabIndex={0}
        aria-label={`Mainkan ${shelf[selected]?.meta.title ?? 'game'}`}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        onPointerDown={(e) => {
          dragStartXRef.current = e.clientX;
          didSwipeRef.current = false;
        }}
        onPointerUp={(e) => {
          if (dragStartXRef.current === null) return;
          const dx = e.clientX - dragStartXRef.current;
          dragStartXRef.current = null;
          if (Math.abs(dx) > 45) {
            didSwipeRef.current = true;
            goTo(selected + (dx < 0 ? 1 : -1));
          }
        }}
        onClick={() => {
          if (didSwipeRef.current) {
            didSwipeRef.current = false;
            return;
          }
          handleOpenActive();
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            goTo(selected + 1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goTo(selected - 1);
          } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpenActive();
          }
        }}
        className="relative rounded-[24px] overflow-hidden min-h-[240px] sm:min-h-[300px] shadow-[var(--shadow-lg)] border border-[var(--border-strong)] bg-[#0B1120] cursor-pointer select-none touch-pan-y"
      >
        <div
          className="flex h-full min-h-[240px] sm:min-h-[300px]"
          style={{
            transform: `translateX(-${selected * 100}%)`,
            transition: reducedMotion ? 'none' : 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {shelf.map((entry, idx) => (
            <div
              key={entry.meta.slug}
              className="w-full shrink-0 relative min-h-[240px] sm:min-h-[300px] flex flex-col justify-end p-6 sm:p-8 text-white"
            >
              <img
                src={entry.bannerUrl}
                alt={entry.meta.title}
                width={960}
                height={540}
                loading={idx === 0 ? 'eager' : 'lazy'}
                fetchPriority={idx === 0 ? 'high' : 'auto'}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/28 to-transparent pointer-events-none" />
              <div className="relative z-10 max-w-lg space-y-1.5 pointer-events-none">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/18 backdrop-blur-sm text-xs font-semibold text-white">
                  {CATEGORY_LABELS[entry.meta.category]} · {DURATION_LABELS[entry.meta.duration]}
                </span>
                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight leading-tight text-white">
                  {entry.meta.title}
                </h1>
                <p className="text-sm text-white/85 line-clamp-1">
                  {entry.meta.tagline}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        ref={shelfRef}
        onWheel={(e) => {
          const el = shelfRef.current;
          if (!el || el.scrollWidth <= el.clientWidth) return;
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            el.scrollLeft += e.deltaY;
            e.preventDefault();
          }
        }}
        onPointerDown={(e) => {
          const el = shelfRef.current;
          if (!el) return;
          shelfDragRef.current = {
            active: true,
            startX: e.clientX,
            scrollLeft: el.scrollLeft,
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          const el = shelfRef.current;
          const d = shelfDragRef.current;
          if (!el || !d.active) return;
          const dx = e.clientX - d.startX;
          if (Math.abs(dx) > 6) d.moved = true;
          el.scrollLeft = d.scrollLeft - dx;
        }}
        onPointerUp={() => { shelfDragRef.current.active = false; }}
        onPointerLeave={() => { shelfDragRef.current.active = false; }}
        onPointerCancel={() => { shelfDragRef.current.active = false; }}
        className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1 pt-0.5 px-0.5 cursor-grab active:cursor-grabbing select-none"
      >
        {shelf.map((entry, idx) => {
          const isActive = idx === selected;
          return (
            <button
              key={entry.meta.slug}
              ref={(el) => { tileRefs.current[idx] = el; }}
              type="button"
              onClick={() => {
                if (shelfDragRef.current.moved) {
                  shelfDragRef.current.moved = false;
                  return;
                }
                goTo(idx);
              }}
              aria-label={`Tampilkan ${entry.meta.title}`}
              aria-pressed={isActive}
              className={`shrink-0 w-36 sm:w-44 aspect-[16/10] rounded-[14px] overflow-hidden relative cursor-pointer transition-all duration-200 ${
                isActive
                  ? 'ring-2 ring-[var(--accent)] shadow-[var(--shadow-lg)] scale-[1.03] opacity-100'
                  : 'opacity-78 hover:opacity-100 border border-[var(--border-strong)]'
              }`}
            >
              <img
                src={entry.bannerUrl}
                alt=""
                aria-hidden="true"
                width={200}
                height={125}
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-[#0F172A]/88 to-transparent text-left">
                <div className="text-xs font-bold text-white truncate">
                  {entry.meta.title}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
