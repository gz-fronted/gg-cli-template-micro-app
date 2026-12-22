import { lazy, Suspense } from 'react';
import RouteLoading from '@/components/RouteLoading';
import { DEV_LOGIN_PATH } from '@/config/dev-login';
import type { AppRouteObject } from './types';

const DevLogin = lazy(() => import('@/pages/dev-login'));

export const devLoginRoute: AppRouteObject = {
  path: DEV_LOGIN_PATH,
  element: (
    <Suspense fallback={<RouteLoading />}>
      <DevLogin />
    </Suspense>
  ),
};
