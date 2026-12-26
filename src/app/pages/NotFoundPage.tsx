import { Link } from 'react-router-dom';
import { GAMES } from '../../registry/gamesRegistry';

export function NotFoundPage() {
  return (
    <main id="main-content" className="page not-found" tabIndex={-1}>
      <p className="eyebrow">404</p>
      <h1 className="hero-title">Potongan ini hilang dari meja.</h1>
      <p className="hero-lede">
        Alamat yang kamu buka tidak ada. Mungkin salah ketik, atau game sudah berpindah nama. Semua {GAMES.length}{' '}
        potongan yang tersedia ada di Meja.
      </p>
      <Link to="/" className="btn btn-primary">
        Kembali ke Meja
      </Link>
    </main>
  );
}
