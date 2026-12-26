const RAW_HOST = import.meta.env.VITE_ABACUS_HOST ?? 'https://abacus.jasoncameron.dev';
const RAW_NS = import.meta.env.VITE_ABACUS_NS ?? 'fragmen';

function safeHost(value: string): string {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.origin : 'https://abacus.jasoncameron.dev';
  } catch {
    return 'https://abacus.jasoncameron.dev';
  }
}

export const ENV = {
  abacusHost: safeHost(RAW_HOST),
  abacusNs: RAW_NS.replace(/[^a-z0-9_-]/gi, '').slice(0, 32) || 'fragmen',
  isDev: import.meta.env.DEV === true,
} as const;
