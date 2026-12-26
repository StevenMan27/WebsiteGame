import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts';
import { readStorageRaw } from './engine/storage';
import { App } from './app/App';

const container = document.getElementById('root');
if (!container) throw new Error('Elemen #root tidak ditemukan');

// Theme is applied before first paint to avoid a flash of the wrong palette.
function initialTheme(): 'light' | 'dark' {
  const stored = readStorageRaw('theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

document.documentElement.dataset.theme = initialTheme();

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
