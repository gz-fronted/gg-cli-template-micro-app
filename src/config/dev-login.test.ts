import { afterEach, describe, expect, it } from 'vitest';
import {
  clearStoredToken,
  DEV_LOGIN_PATH,
  isDevLoginPathname,
  persistStoredToken,
  readStoredToken,
  resolveDevLoginUrl,
  shouldEnableDevLogin,
  TOKEN_STORAGE_KEY,
} from './dev-login';

describe('dev-login config', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('仅在本地独立开发模式启用开发登录页', () => {
    expect(shouldEnableDevLogin(true, false)).toBe(true);
    expect(shouldEnableDevLogin(true, true)).toBe(false);
    expect(shouldEnableDevLogin(false, false)).toBe(false);
    expect(shouldEnableDevLogin(false, true)).toBe(false);
  });

  it('按部署前缀正确解析和识别 /dev-login 路径', () => {
    expect(resolveDevLoginUrl('/')).toBe(DEV_LOGIN_PATH);
    expect(resolveDevLoginUrl('/micro-app/')).toBe('/micro-app/dev-login');
    expect(isDevLoginPathname('/dev-login')).toBe(true);
    expect(isDevLoginPathname('/dev-login/')).toBe(true);
    expect(isDevLoginPathname('/micro-app/dev-login', '/micro-app/')).toBe(true);
    expect(isDevLoginPathname('/login')).toBe(false);
    expect(isDevLoginPathname('/')).toBe(false);
  });

  it('使用项目级 localStorage 键读写和清理 Token', () => {
    expect(readStoredToken()).toBeNull();
    persistStoredToken('dev-token-123');
    expect(window.localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('dev-token-123');
    expect(readStoredToken()).toBe('dev-token-123');

    clearStoredToken();
    expect(readStoredToken()).toBeNull();
  });
});
