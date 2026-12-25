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

  it('routes /admin/projects and /admin/notes to AdminApp instead of /:locale 404', async () => {
    vi.spyOn(adminApi, 'getAdminMe').mockResolvedValue({
      data: { id: 1, name: 'Owner', email: 'owner@example.com' },
      meta: { request_id: 'me1' },
    });
    vi.spyOn(adminApi, 'listAdminProjects').mockResolvedValue({
      data: [],
      meta: { request_id: 'p1', page: 1, per_page: 50, total: 0, last_page: 1 },
    });
    vi.spyOn(adminApi, 'listAdminNotes').mockResolvedValue({
      data: [],
      meta: { request_id: 'n1', page: 1, per_page: 50, total: 0, last_page: 1 },
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/projects']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Projects CMS' }),
    ).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter initialEntries={['/admin/notes']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { level: 1, name: 'Notes CMS' })).toBeInTheDocument();
  });
});
