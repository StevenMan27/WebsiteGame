import { Link, useParams } from 'react-router-dom';
import { GAMES } from '../../registry/gamesRegistry';
import { CATEGORIES } from '../../registry/categories';
import { categoryLabel } from '../../registry/categories';
import { SoonPage } from '../../components/layout/SoonPage';
import { isGameReady } from '../../registry/gamesRegistry';

export function CollectionPage() {
  const { tag } = useParams();
  if (!tag) {
    return (
      <SoonPage title="Koleksi">
        Delapan kategori, {GAMES.length} permainan. Halaman daftar kategori akan hadir di tahap integrasi.
      </SoonPage>
    );
  }
  const category = CATEGORIES.find((item) => item.id === tag);
  if (!category) {
    return (
      <SoonPage title="Kategori tidak dikenal">
        Tidak ada kategori bernama itu. Kembali ke <Link to="/koleksi">daftar koleksi</Link>.
      </SoonPage>
    );
  }
  const games = GAMES.filter((game) => game.meta.category === category.id);
  const ready = games.filter((game) => isGameReady(game.meta.slug)).length;
  return (
    <SoonPage title={categoryLabel(category.id)}>
      {category.blurb} Ada {games.length} permainan di kategori ini, {ready} di antaranya sudah tersedia di Meja.
    </SoonPage>
  );
}
