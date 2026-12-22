import { configureGzFetch } from '@gz-fronted/gz-pc/fetch';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { configureRequest } from './configure-request';

vi.mock('@gz-fronted/gz-pc/fetch', () => ({
  configureGzFetch: vi.fn(),
}));

describe('configureRequest', () => {
  beforeEach(() => {
    vi.mocked(configureGzFetch).mockClear();
  });

  it('默认开启统一 HTTP 401 反馈', () => {
    configureRequest();

    expect(configureGzFetch).toHaveBeenCalledWith(
      expect.objectContaining({
        unauthorized: {
          enabled: true,
        },
      }),
    );
  });

  it('本地开发模式支持指定 401 登录页地址', () => {
    configureRequest({ unauthorizedLoginUrl: '/dev-login' });

    expect(configureGzFetch).toHaveBeenCalledWith(
      expect.objectContaining({
        unauthorized: {
          enabled: true,
          loginUrl: '/dev-login',
        },
      }),
    );
  });
});
