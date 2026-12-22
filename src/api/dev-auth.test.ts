import { gzFetch } from '@gz-fronted/gz-pc/fetch';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEV_AUTH_TOKEN_PATH, devLogin, type DevLoginResponse } from './dev-auth';

vi.mock('@gz-fronted/gz-pc/fetch', () => ({
  gzFetch: vi.fn(),
}));

describe('devLogin', () => {
  beforeEach(() => {
    vi.mocked(gzFetch).mockReset();
  });

  it('以表单编码 POST /gztech/oauth2/token 并跳过鉴权与全局错误提示', async () => {
    const mockResponse: DevLoginResponse = {
      access_token: 'mock-token',
      token_type: 'Bearer',
      expires_in: 3600,
    };
    vi.mocked(gzFetch).mockResolvedValue(mockResponse);

    const result = await devLogin({
      orgName: '国泰海通证券',
      username: 'allop',
      password: 'encoded-password',
    });

    expect(result).toEqual(mockResponse);
    expect(gzFetch).toHaveBeenCalledTimes(1);

    const callConfig = vi.mocked(gzFetch).mock.calls[0]?.[0];
    expect(callConfig?.url).toBe(`${window.location.origin}${DEV_AUTH_TOKEN_PATH}`);
    expect(callConfig?.method).toBe('POST');
    expect(callConfig?.headers).toEqual({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    expect(callConfig?.skipAuth).toBe(true);
    expect(callConfig?.showErrorMessage).toBe(false);

    const body = callConfig?.params as URLSearchParams;
    expect(body).toBeInstanceOf(URLSearchParams);
    expect(body.get('grant_type')).toBe('password');
    expect(body.get('client_id')).toBe('admin-cli');
    expect(body.get('username')).toBe('allop');
    expect(body.get('password')).toBe('encoded-password');
  });
});
