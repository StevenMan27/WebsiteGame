import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';

const ArchivePage = lazy(async () => ({ default: (await import('./pages/ArchivePage')).ArchivePage }));
const CollectionPage = lazy(async () => ({ default: (await import('./pages/CollectionPage')).CollectionPage }));
const GamePage = lazy(async () => ({ default: (await import('./pages/GamePage')).GamePage }));
const YouPage = lazy(async () => ({ default: (await import('./pages/YouPage')).YouPage }));
const BoardPage = lazy(async () => ({ default: (await import('./pages/BoardPage')).BoardPage }));
const AboutPage = lazy(async () => ({ default: (await import('./pages/AboutPage')).AboutPage }));
const CreditsPage = lazy(async () => ({ default: (await import('./pages/CreditsPage')).CreditsPage }));
const NotFoundPage = lazy(async () => ({ default: (await import('./pages/NotFoundPage')).NotFoundPage }));

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/arsip" element={<ArchivePage />} />
      <Route path="/koleksi" element={<CollectionPage />} />
      <Route path="/koleksi/:tag" element={<CollectionPage />} />
      <Route path="/g/:slug" element={<GamePage />} />
      <Route path="/kamu" element={<YouPage />} />
      <Route path="/papan" element={<BoardPage />} />
      <Route path="/tentang" element={<AboutPage />} />
      <Route path="/tentang/kredit" element={<CreditsPage />} />
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
