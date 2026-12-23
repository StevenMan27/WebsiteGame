import { Component, lazy, Suspense, useEffect, useMemo } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getGameBySlug } from '../registry/gamesRegistry';
import { GameShell } from './components/GameShell';
import { ImmersiveShell } from './components/ImmersiveShell';
import { ArrowLeftIcon } from './components/Icons';

interface GameErrorBoundaryState {
  hasError: boolean;
}

class GameErrorBoundary extends Component<{ children: ReactNode }, GameErrorBoundaryState> {
  state: GameErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): GameErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error is surfaced through the safe recovery UI instead of crashing the shell.
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-lg mx-auto mt-12 rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-6 space-y-4">
          <h2 className="text-xl font-bold">Game mengalami gangguan tak terduga</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Progres lokal yang sudah tersimpan tetap aman. Muat ulang game atau kembali ke katalog Hub.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="tactile-btn min-h-[44px] px-4 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
            >
              Coba Lagi
            </button>
            <Link
              to="/"
              className="tactile-btn-flat inline-flex items-center gap-1.5 min-h-[44px] px-4 text-sm font-semibold bg-[var(--bg-subtle)] text-[var(--text-primary)]"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              <span>Kembali ke Hub</span>
            </Link>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function LoadingFallback({ immersive }: { immersive: boolean }) {
  const cardCls = immersive
    ? 'border-white/15 bg-white/5 text-[#F8FAFC]'
    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]';
  const barCls = immersive ? 'bg-white/12' : 'bg-[var(--bg-subtle)]';
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center p-4 sm:p-8 ${
        immersive ? 'min-h-[100dvh] bg-[#05070E]' : 'min-h-[55dvh]'
      }`}
    >
      <div className={`w-full max-w-2xl rounded-2xl border p-6 space-y-4 shadow-[var(--shadow-sm)] ${cardCls}`}>
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-display font-bold text-lg">Memuat game...</p>
            <p className="font-mono text-xs opacity-75">Menyiapkan modul lokal</p>
          </div>
          <div className={`h-9 w-24 rounded-xl ${barCls}`} aria-hidden="true" />
        </div>
        <div className={`aspect-video w-full rounded-xl ${barCls}`} aria-hidden="true" />
      </div>
    </div>
  );
}

/** Games that already render their own GameShell / ImmersiveShell wrapper. */
const SELF_SHELLED_SLUGS: ReadonlySet<string> = new Set([
  'abyssal-rogue-crawler',
  'arcane-deckbuilder-spire',
  'bastion-tower-defense',
  'galactic-merchant-odyssey',
  'im-not-a-robot',
  'kingdom-chronicles-rpg',
  'micro-civilization-era',
  'netrunner-cyber-campaign',
  'orbital-factory-idle',
  'pixel-valley-sim',
  'size-of-space',
  'static-alchemy-lab',
  'synthmon-league',
  'the-password-game',
]);

export function PlayPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const entry = useMemo(() => getGameBySlug(slug), [slug]);

  useEffect(() => {
    if (entry) {
      document.title = `${entry.meta.title} | WebsiteGame Playground`;
    } else {
      document.title = 'Game Tidak Ditemukan | WebsiteGame Playground';
    }
    return () => {
      document.title = 'Playground 70: Koleksi Game & Eksperimen Web';
    };
  }, [entry]);

  const LazyGame = useMemo(() => {
    if (!entry) return null;
    return lazy(entry.load);
  }, [entry]);

  if (!entry || !LazyGame) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center p-4 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <div className="w-full max-w-md rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-6 space-y-4">
          <h1 className="text-2xl font-bold">Game tidak ditemukan</h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Game dengan alamat <code className="font-mono text-xs">{slug || '-'}</code> belum
            tersedia atau sudah dipindahkan.
          </p>
          <Link
            to="/"
            className="tactile-btn inline-flex items-center gap-2 min-h-[44px] px-4 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span>Kembali ke Katalog Hub</span>
          </Link>
        </div>
      </div>
    );
  }

  const content = (
    <GameErrorBoundary key={entry.meta.slug}>
      <Suspense fallback={<LoadingFallback immersive={entry.meta.immersive} />}>
        <LazyGame />
      </Suspense>
    </GameErrorBoundary>
  );

  if (entry.meta.immersive) {
    return <ImmersiveShell meta={entry.meta}>{content}</ImmersiveShell>;
  }

  if (SELF_SHELLED_SLUGS.has(entry.meta.slug)) {
    return content;
  }

  return <GameShell meta={entry.meta}>{content}</GameShell>;
}
