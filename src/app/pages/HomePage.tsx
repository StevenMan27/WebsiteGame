import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shuffle } from 'lucide-react';
import { GAMES, GAME_COUNT } from '../../registry/gamesRegistry';
import { CATEGORIES } from '../../registry/categories';
import type { Category } from '../../registry/types';
import { GameCard } from '../../components/game/GameCard';
import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { useVisit } from '../../lib/useVisit';

type Filter = Category | 'semua';

export function HomePage() {
  const [filter, setFilter] = useState<Filter>('semua');
  const visits = useVisit('home');
  const navigate = useNavigate();

  const visible = useMemo(
    () => (filter === 'semua' ? GAMES : GAMES.filter((game) => game.meta.category === filter)),
    [filter],
  );

  const surprise = () => {
    const pool = visible.length > 0 ? visible : GAMES;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) navigate(`/g/${pick.meta.slug}`);
  };

  return (
    <main id="main-content" className="page home" tabIndex={-1}>
      <section className="home-hero" aria-labelledby="home-title">
        <p className="eyebrow">Fragmen, {GAME_COUNT} eksperimen web</p>
        <h1 id="home-title" className="hero-title">
          Potongan kecil, rasa besar.
        </h1>
        <p className="hero-lede">
          Koleksi kecil permainan dan eksperimen web. Tidak ada iklan, tidak ada akun, tidak ada yang perlu diunduh.
          Pilih satu, mainkan sebentar, tutup kalau sudah.
        </p>
        <div className="hero-actions">
          <Button variant="primary" onClick={surprise}>
            <Shuffle size={20} aria-hidden="true" />
            Kejutkan saya
          </Button>
          {visits !== null ? (
            <p className="hero-visits num" aria-live="polite">
              {visits.toLocaleString('id-ID')} kunjungan
            </p>
          ) : null}
        </div>
      </section>

      <section className="home-grid" aria-labelledby="grid-title">
        <div className="grid-head">
          <h2 id="grid-title" className="section-title">
            Semua potongan
          </h2>
          <div className="chip-row" role="group" aria-label="Saring kategori">
            <Chip pressed={filter === 'semua'} onClick={() => setFilter('semua')}>
              Semua
            </Chip>
            {CATEGORIES.map((category) => (
              <Chip
                key={category.id}
                pressed={filter === category.id}
                onClick={() => setFilter(category.id)}
              >
                {category.label}
              </Chip>
            ))}
          </div>
        </div>
        <div className="grid-games">
          {visible.map((game, index) => (
            <GameCard key={game.meta.slug} game={game} eager={index < 6} />
          ))}
        </div>
      </section>
    </main>
  );
}
