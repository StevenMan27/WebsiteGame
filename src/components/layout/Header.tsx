import { Link } from 'react-router-dom';
import { Monitor, Moon, Sun, Volume2, VolumeX, Zap, ZapOff } from 'lucide-react';
import { useApp } from '../../app/providers/AppProvider';
import { Button } from '../ui/Button';
import { FragmenMark } from '../icons/FragmenMark';

const LINKS = [
  { to: '/', label: 'Meja' },
  { to: '/arsip', label: 'Arsip' },
  { to: '/koleksi', label: 'Koleksi' },
  { to: '/papan', label: 'Papan' },
  { to: '/kamu', label: 'Kamu' },
] as const;

const THEME_ICON = { light: Sun, dark: Moon, system: Monitor } as const;
const THEME_LABEL = { light: 'Terang', dark: 'Gelap', system: 'Ikuti sistem' } as const;

export function Header() {
  const { theme, cycleTheme, muted, toggleMute, reducedMotion, setReducedMotion } = useApp();
  const ThemeIcon = THEME_ICON[theme];

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="brand" aria-label="Fragmen, ke beranda">
          <FragmenMark size={26} />
          <span className="brand-word">fragmen</span>
        </Link>

        <nav className="site-nav" aria-label="Navigasi utama">
          {LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="nav-link">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <Button
            variant="icon"
            className="btn-ghost"
            onClick={cycleTheme}
            aria-label={`Tema: ${THEME_LABEL[theme]}. Ganti tema`}
            title={`Tema: ${THEME_LABEL[theme]}`}
          >
            <ThemeIcon size={20} aria-hidden="true" />
          </Button>
          <Button
            variant="icon"
            className="btn-ghost"
            onClick={toggleMute}
            aria-pressed={muted}
            aria-label={muted ? 'Suara mati. Nyalakan suara' : 'Suara nyala. Matikan suara'}
            title={muted ? 'Suara mati' : 'Suara nyala'}
          >
            {muted ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
          </Button>
          <Button
            variant="icon"
            className="btn-ghost header-motion"
            onClick={() => setReducedMotion(!reducedMotion)}
            aria-pressed={reducedMotion}
            aria-label={reducedMotion ? 'Animasi dikurangi. Nyalakan animasi' : 'Animasi nyala. Kurangi animasi'}
            title={reducedMotion ? 'Animasi dikurangi' : 'Animasi penuh'}
          >
            {reducedMotion ? <ZapOff size={20} aria-hidden="true" /> : <Zap size={20} aria-hidden="true" />}
          </Button>
        </div>
      </div>
    </header>
  );
}
