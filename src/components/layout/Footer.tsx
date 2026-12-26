import { Link } from 'react-router-dom';
import { FragmenMark } from '../icons/FragmenMark';

const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <FragmenMark size={22} />
          <p className="footer-line">Fragmen, {YEAR}. Tanpa iklan, tanpa akun, tanpa unduhan.</p>
        </div>
        <nav className="footer-links" aria-label="Navigasi footer">
          <Link to="/tentang">Tentang</Link>
          <Link to="/tentang/kredit">Kredit</Link>
          <Link to="/arsip">Arsip</Link>
        </nav>
      </div>
    </footer>
  );
}
