/// <reference types="vite/client" />

interface ViteTypeOptions {
  strictImportMetaEnv: unknown;
}

interface ImportMetaEnv {
  readonly VITE_ABACUS_NS?: string;
  readonly VITE_ABACUS_HOST?: string;
}
