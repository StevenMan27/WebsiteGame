import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { BottomNav } from '../components/layout/BottomNav';
import { Footer } from '../components/layout/Footer';
import { SkipLink } from '../components/layout/SkipLink';

// Reading pages get header, footer, and bottom nav; game routes render their own shell.
export function AppLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const isGame = pathname.startsWith('/g/');

  if (isGame) {
    return <>{children}</>;
  }

  return (
    <>
      <SkipLink />
      <Header />
      <div className="site-main">{children}</div>
      <Footer />
      <BottomNav />
    </>
  );
}
