import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import * as adminApi from '@/lib/api/endpoints/admin';
import { ApiError } from '@/lib/api/errors';
import { LOCALE_STORAGE_KEY } from '@/lib/i18n/types';
import { AppRoutes } from '@/router';

describe('AppRoutes (P4-T03, D2, NFR-02)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('redirects / to stored locale preference', async () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, 'id');

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /software, data, dan sistem kontrol/i,
      }),
    ).toBeInTheDocument();
  });

  it('renders 404 page for invalid locale prefix and unknown routes', () => {
    render(
      <MemoryRouter initialEntries={['/fr/projects']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
  });

  it('lazy-loads /en/lab and /admin routes', async () => {
    vi.spyOn(adminApi, 'getAdminMe').mockRejectedValue(
      new ApiError({ code: 'UNAUTHENTICATED', status: 401, message: 'Unauthenticated.' }),
    );

    const { unmount } = render(
      <MemoryRouter initialEntries={['/en/lab']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { level: 1, name: 'Lab' })).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Admin Login' }),
    ).toBeInTheDocument();
  });
});
