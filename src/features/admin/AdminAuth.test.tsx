import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import * as adminApi from '@/lib/api/endpoints/admin';
import { ApiError } from '@/lib/api/errors';
import AdminApp from '@/pages/admin/AdminApp';

describe('Admin auth & session guard (FR-15, NFR-04, NFR-05)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('redirects unauthenticated visitors to /admin/login and signs in after CSRF cookie', async () => {
    vi.spyOn(adminApi, 'getAdminMe').mockRejectedValue(
      new ApiError({ code: 'UNAUTHENTICATED', status: 401, message: 'Unauthenticated.' }),
    );
    const csrfSpy = vi.spyOn(adminApi, 'fetchCsrfCookie').mockResolvedValue();
    const loginSpy = vi.spyOn(adminApi, 'loginAdmin').mockResolvedValue({
      data: { id: 1, name: 'Owner', email: 'owner@example.com' },
      meta: { request_id: 'l1' },
    });
    vi.spyOn(adminApi, 'listAdminProjects').mockResolvedValue({
      data: [],
      meta: { request_id: 'p1', page: 1, per_page: 50, total: 0, last_page: 1 },
    });
    vi.spyOn(adminApi, 'logoutAdmin').mockResolvedValue({
      data: undefined,
      meta: { request_id: 'out1' },
    });

    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/admin/projects']}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Admin Login' }),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email'), 'owner@example.com');
    await user.type(screen.getByLabelText('Password'), 'correct-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Projects CMS' }),
    ).toBeInTheDocument();
    expect(csrfSpy).toHaveBeenCalledTimes(1);
    expect(loginSpy).toHaveBeenCalledWith(
      'owner@example.com',
      'correct-password',
      expect.any(Object),
    );

    await user.click(screen.getByRole('button', { name: 'Log out' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Admin Login' }),
    ).toBeInTheDocument();
  });

  it('shows generic 401 and Retry-After 429 messages on login failure', async () => {
    vi.spyOn(adminApi, 'getAdminMe').mockRejectedValue(
      new ApiError({ code: 'UNAUTHENTICATED', status: 401, message: 'Unauthenticated.' }),
    );
    vi.spyOn(adminApi, 'fetchCsrfCookie').mockResolvedValue();
    vi.spyOn(adminApi, 'loginAdmin')
      .mockRejectedValueOnce(
        new ApiError({ code: 'UNAUTHENTICATED', status: 401, message: 'Invalid credentials.' }),
      )
      .mockRejectedValueOnce(
        new ApiError({
          code: 'RATE_LIMITED',
          status: 429,
          message: 'Too many requests.',
          retryAfterSeconds: 900,
        }),
      );

    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('Email'), 'owner@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials.');

    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('900 seconds');
  });
});
