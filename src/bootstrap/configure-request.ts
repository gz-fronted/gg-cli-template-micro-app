import { configureGzFetch } from '@gz-fronted/gz-pc/fetch';
import { useGlobalStore } from '@/store/useGlobalStore';
import { createRequestLifetime } from './request-lifetime';

const getRuntimeToken = (): string | undefined => useGlobalStore.getState().token ?? undefined;

export interface ConfigureRequestOptions {
  unauthorizedLoginUrl?: string;
}

export const configureRequest = (options?: ConfigureRequestOptions): (() => void) => {
  const lifetime = createRequestLifetime();
  configureGzFetch({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 10_000,
    getToken: getRuntimeToken,
    middlewares: [lifetime.middleware],
    showErrorMessage: true,
    unauthorized: options?.unauthorizedLoginUrl
      ? {
          enabled: true,
          loginUrl: options.unauthorizedLoginUrl,
        }
      : {
          enabled: true,
        },
  });
  return lifetime.dispose;
};
