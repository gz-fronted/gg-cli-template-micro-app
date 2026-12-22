import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { devLogin, type DevLoginResponse } from '@/api/dev-auth';
import { DEV_LOGIN_PATH, readStoredToken } from '@/config/dev-login';
import { resetGlobalState, useGlobalStore } from '@/store/useGlobalStore';
import DevLogin from '.';
import { encodePassword } from './password';

vi.mock('@/api/dev-auth', () => ({
  devLogin: vi.fn(),
}));

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

const renderDevLogin = (
  initialEntry: string | { pathname: string; state?: unknown } = DEV_LOGIN_PATH,
) => {
  const router = createMemoryRouter(
    [
      { path: DEV_LOGIN_PATH, element: <DevLogin /> },
      { path: '/', element: <div>子应用首页</div> },
      { path: '/tasks', element: <div>任务列表页</div> },
    ],
    { initialEntries: [initialEntry] },
  );

  render(<RouterProvider router={router} />);
  return { router };
};

describe('DevLogin', () => {
  beforeEach(() => {
    vi.mocked(devLogin).mockReset();
    resetGlobalState();
    window.localStorage.clear();
  });

  afterEach(() => {
    resetGlobalState();
    window.localStorage.clear();
  });

  it('渲染登录卡片默认机构且禁用输入，并校验账号与密码规则', async () => {
    renderDevLogin();

    expect(screen.getByText('欢迎登录智道')).toBeInTheDocument();
    expect(screen.getByText('Welcome to login')).toBeInTheDocument();

    const orgInput = screen.getByPlaceholderText('请输入机构全称');
    expect(orgInput).toHaveValue('国泰海通证券');
    expect(orgInput).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: '登录' }));

    expect(await screen.findByText('请输入用户账号')).toBeInTheDocument();
    expect(await screen.findByText('请输入登录密码')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('用户账号'), {
      target: { value: '非法账号!' },
    });

    expect(
      await screen.findByText('请输入1-20位，可输入字母、数字、下划线及中划线'),
    ).toBeInTheDocument();
    expect(devLogin).not.toHaveBeenCalled();
  });

  it('登录成功后编码密码请求接口、持久化 Token、写入全局 Store 并回跳来源页', async () => {
    vi.mocked(devLogin).mockResolvedValue({
      access_token: 'access-token-xyz',
      token_type: 'Bearer',
    });
    useGlobalStore.getState().setThemeMode('gold-light');

    const { router } = renderDevLogin({
      pathname: DEV_LOGIN_PATH,
      state: { from: { pathname: '/tasks', search: '?tab=open', hash: '#top' } },
    });

    fireEvent.change(screen.getByPlaceholderText('用户账号'), { target: { value: 'allop' } });
    fireEvent.change(screen.getByPlaceholderText('登录密码'), { target: { value: 'Secret123' } });
    fireEvent.click(screen.getByRole('button', { name: '登录' }));

    await waitFor(() => {
      expect(devLogin).toHaveBeenCalledWith({
        orgName: '国泰海通证券',
        username: 'allop',
        password: encodePassword('Secret123'),
      });
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/tasks');
      expect(router.state.location.search).toBe('?tab=open');
      expect(router.state.location.hash).toBe('#top');
    });

    expect(readStoredToken()).toBe('access-token-xyz');
    expect(useGlobalStore.getState().token).toBe('access-token-xyz');
    expect(useGlobalStore.getState().user).toEqual({
      name: 'allop',
      dept: '国泰海通证券',
      role: '',
    });
    // 不污染用户已选全局主题
    expect(useGlobalStore.getState().themeMode).toBe('gold-light');
  });

  it('请求进行中阻止重复提交，并在失败时展示统一错误提示', async () => {
    let rejectLogin: ((reason?: unknown) => void) | undefined;
    vi.mocked(devLogin).mockImplementation(
      () =>
        new Promise<DevLoginResponse>((_resolve, reject) => {
          rejectLogin = reject;
        }),
    );

    renderDevLogin();

    fireEvent.change(screen.getByPlaceholderText('用户账号'), { target: { value: 'allop' } });
    fireEvent.change(screen.getByPlaceholderText('登录密码'), { target: { value: 'WrongPass' } });

    const submitButton = screen.getByRole('button', { name: '登录' });
    fireEvent.click(submitButton);
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(devLogin).toHaveBeenCalledTimes(1);
      expect(submitButton).toBeDisabled();
    });

    rejectLogin?.(new Error('400 Bad Request'));

    expect(await screen.findByText('登录失败，请稍后重试')).toBeInTheDocument();
    expect(readStoredToken()).toBeNull();
    expect(useGlobalStore.getState().token).toBeNull();
    await waitFor(() => {
      expect(submitButton).not.toBeDisabled();
    });
  });
});
