import type { DevLoginResponse } from '@/api/dev-auth';
import { defineMock } from '@/mock/runtime';

export default defineMock({
  '/gztech/oauth2/token.post': async ({ raw }) => {
    const formData = new URLSearchParams(await raw.clone().text());
    const grantType = formData.get('grant_type');
    const username = formData.get('username')?.trim();
    const password = formData.get('password')?.trim();

    if (grantType !== 'password' || !username || !password) {
      return {
        status: 400,
        res: {
          error: 'invalid_grant',
          error_description: 'Invalid user credentials',
        },
      };
    }

    const tokenResponse = {
      access_token: 'mock-dev-access-token',
      refresh_token: 'mock-dev-refresh-token',
      token_type: 'Bearer',
      expires_in: 3600,
      refresh_expires_in: 7200,
      scope: 'profile email',
    } satisfies DevLoginResponse;

    return {
      res: tokenResponse,
    };
  },
});
