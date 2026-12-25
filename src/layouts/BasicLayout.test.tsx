import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import BasicLayout from './BasicLayout';

describe('BasicLayout 外层间距', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it.each([
    { mode: '无壳独立运行', framework: false, garfish: false, iframe: false, padding: '8px' },
    { mode: '本地壳子', framework: true, garfish: false, iframe: false, padding: '0px' },
    { mode: 'Garfish', framework: false, garfish: true, iframe: false, padding: '0px' },
    { mode: 'iframe', framework: false, garfish: false, iframe: true, padding: '0px' },
  ])('$mode 时布局内边距为 $padding', ({ framework, garfish, iframe, padding }) => {
    vi.stubEnv('VITE_FRAMEWORK', String(framework));
    vi.stubGlobal('__GARFISH__', garfish);
    if (iframe) vi.stubGlobal('self', {});

    const { container } = render(<BasicLayout />);
    expect(container.firstElementChild).toHaveStyle({ padding });
  });
});
