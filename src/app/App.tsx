import { Suspense } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './providers/AppProvider';
import { SaveProvider } from './providers/SaveProvider';
import { ToastProvider } from './providers/ToastProvider';
import { SmoothScroll } from './providers/SmoothScroll';
import { AppLayout } from './AppLayout';
import { AppRoutes } from './router';

function basename(): string {
  const base = import.meta.env.BASE_URL ?? '/';
  return base === '/' ? '/' : base.replace(/\/$/, '');
}

function PageFallback() {
  return (
    <div className="page game-loading" role="status" aria-live="polite">
      Memuat...
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter basename={basename()}>
      <AppProvider>
        <SaveProvider>
          <ToastProvider>
            <SmoothScroll />
            <AppLayout>
              <Suspense fallback={<PageFallback />}>
                <AppRoutes />
              </Suspense>
            </AppLayout>
          </ToastProvider>
        </SaveProvider>
      </AppProvider>
    </BrowserRouter>
  );
}
