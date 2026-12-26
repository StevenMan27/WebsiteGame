import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getGame } from '../../registry/gamesRegistry';
import { useVisit } from '../../lib/useVisit';
import { useSave } from '../providers/SaveProvider';
import { StudioShell } from '../shells/StudioShell';
import { ImmersiveShell } from '../shells/ImmersiveShell';
import { ReaderShell } from '../shells/ReaderShell';
import { GameHero } from '../../components/game/GameHero';
import type { GameMeta } from '../../registry/types';
import { NotFoundPage } from './NotFoundPage';

interface ShellProps {
  meta: GameMeta;
  paused: boolean;
  onTogglePause: () => void;
  children: ReactNode;
}

function pickShell(meta: GameMeta): (props: ShellProps) => ReactNode {
  if (meta.shell === 'immersive') return ImmersiveShell;
  if (meta.shell === 'reader') return ReaderShell;
  return StudioShell;
}

function GameComing({ meta }: { meta: GameMeta }) {
  return (
    <div className="game-coming" role="status">
      <h2 className="game-coming-title">{meta.name} sedang dipindahkan ke meja baru.</h2>
      <p className="game-coming-desc">{meta.tagline}</p>
      <p className="game-coming-meta">
        Kategori {meta.category}, batch {meta.batch}. Game ini akan tersedia pada tahap penulisan ulang.
      </p>
      <Link to="/" className="btn btn-secondary">
        <ArrowLeft size={20} aria-hidden="true" />
        Kembali ke Meja
      </Link>
    </div>
  );
}

export function GamePage() {
  const { slug = '' } = useParams();
  const game = getGame(slug);
  const [paused, setPaused] = useState(false);
  const { markPlayed } = useSave();
  useVisit(slug ? `g/${slug}` : 'home');

  useEffect(() => {
    if (slug) markPlayed(slug);
  }, [slug, markPlayed]);

  useEffect(() => {
    if (game) document.title = `${game.meta.name} - Fragmen`;
    return () => {
      document.title = 'Fragmen: Potongan kecil, rasa besar';
    };
  }, [game]);

  if (!game) return <NotFoundPage />;

  const { meta, Component, load } = game;
  const Shell = pickShell(meta);
  const showHero = meta.shell === 'studio';

  return (
    <Shell meta={meta} paused={paused} onTogglePause={() => setPaused((value) => !value)}>
      {showHero ? <GameHero meta={meta} /> : null}
      {load ? (
        <Suspense
          fallback={
            <div className="game-loading" role="status" aria-live="polite">
              Memuat {meta.name}...
            </div>
          }
        >
          <div className="game-canvas-host" data-paused={paused ? 'true' : 'false'}>
            <Component />
          </div>
        </Suspense>
      ) : (
        <GameComing meta={meta} />
      )}
    </Shell>
  );
}
