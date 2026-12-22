export const DEV_LOGIN_PATH = '/dev-login';
export const TOKEN_STORAGE_KEY = '{{ projectName }}.token';

/**
 * 仅在本地独立开发模式启用 /dev-login，Garfish 嵌入和所有构建产物均不启用。
 */
export const shouldEnableDevLogin = (isDevelopment: boolean, isGarfish: boolean): boolean =>
  isDevelopment && !isGarfish;

const normalizePathname = (pathname: string): string => {
  const normalized = `/${pathname}`.replace(/\/{2,}/g, '/');
  return normalized.length > 1 ? normalized.replace(/\/+$/, '') : normalized;
};

export const resolveDevLoginUrl = (basename = '/'): string => {
  const cleanBase = normalizePathname(basename);
  return cleanBase === '/' ? DEV_LOGIN_PATH : `${cleanBase}${DEV_LOGIN_PATH}`;
};

export const isDevLoginPathname = (pathname: string, basename = '/'): boolean => {
  const normalizedPath = normalizePathname(pathname);
  return normalizedPath === DEV_LOGIN_PATH || normalizedPath === resolveDevLoginUrl(basename);
};

export const readStoredToken = (): string | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
};

export const persistStoredToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  }
};

export const clearStoredToken = (): void => {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
};
