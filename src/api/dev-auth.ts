import { gzFetch } from '@gz-fronted/gz-pc/fetch';

const OIDC_CONFIG = {
  clientId: 'admin-cli',
} as const;

export const DEV_AUTH_TOKEN_PATH = '/gztech/oauth2/token';

export interface DevLoginParams {
  orgName: string;
  username: string;
  password: string;
}

export interface DevLoginResponse {
  access_token: string;
  refresh_token?: string;
  token_type?: string;
  expires_in?: number;
  refresh_expires_in?: number;
  scope?: string;
}

const resolveDevAuthTokenUrl = (): string => {
  if (
    typeof window !== 'undefined' &&
    window.location?.origin &&
    window.location.origin !== 'null'
  ) {
    return `${window.location.origin}${DEV_AUTH_TOKEN_PATH}`;
  }

  return DEV_AUTH_TOKEN_PATH;
};

/**
 * 仅限本地开发登录页使用的 OAuth2 Token 获取接口。
 * 使用当前同源绝对路径，避免被 gzFetch 默认的 VITE_API_BASE_URL (/api) 拼接前缀。
 */
export const devLogin = (params: DevLoginParams): Promise<DevLoginResponse> => {
  const body = new URLSearchParams();
  body.set('grant_type', 'password');
  body.set('client_id', OIDC_CONFIG.clientId);
  body.set('username', params.username);
  body.set('password', params.password);

  return gzFetch<DevLoginResponse, URLSearchParams>({
    url: resolveDevAuthTokenUrl(),
    method: 'POST',
    params: body,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    skipAuth: true,
    showErrorMessage: false,
  });
};
