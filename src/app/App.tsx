import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './components/AppContext';
import { HubPage } from './HubPage';
import { PlayPage } from './PlayPage';

interface RootErrorState {
  hasError: boolean;
}

class RootErrorBoundary extends Component<{ children: ReactNode }, RootErrorState> {
  state: RootErrorState = { hasError: false };

  static getDerivedStateFromError(): RootErrorState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Keep failure contained with a clean recovery action.
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] flex items-center justify-center p-4 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
          <div className="w-full max-w-md rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-6 space-y-4">
            <h1 className="text-2xl font-bold">Aplikasi mengalami gangguan</h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Muat ulang halaman untuk memulihkan tampilan. Progres lokal yang telah disimpan tetap aman.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="tactile-btn min-h-[44px] touch-manipulation px-4 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
              >
                Muat Ulang Halaman
              </button>
              <a
                href="./"
                className="tactile-btn-flat inline-flex items-center min-h-[44px] touch-manipulation px-4 text-sm font-semibold bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              >
                Kembali ke Beranda
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  return (
    <RootErrorBoundary>
      <AppProvider>
        <Routes>
          <Route path="/" element={<HubPage />} />
          <Route path="/play/:slug" element={<PlayPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppProvider>
    </RootErrorBoundary>
  );
}

export default App;
