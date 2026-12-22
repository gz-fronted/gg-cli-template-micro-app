/// <reference types="vitest" />
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ENV: string;
  readonly VITE_BASENAME_PATH: string;
  readonly VITE_API_BASE_URL: string;
  readonly VITE_APP_TITLE: string;
  readonly VITE_FRAMEWORK?: string;
  readonly VITE_USE_MOCK?: string;
  readonly VITE_DEV_AUTH_PROXY_TARGET?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  __GARFISH__?: boolean;
}

interface AppBuildVersion {
  name: string;
  buildId: string;
  buildTime: string;
}

declare const __GARFISH_EXPORTS__: {
  appBuildVersion?: AppBuildVersion;
  registerProvider?: (provider: typeof import('./main').provider) => void;
  provider?: typeof import('./main').provider;
};
