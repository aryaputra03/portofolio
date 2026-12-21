import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom';
import { vi } from 'vitest';
import { PublicLayout } from '@/components/layout/PublicLayout';
import * as publicApi from '@/lib/api/endpoints/public';
import { ApiError } from '@/lib/api/errors';
import { isLocale } from '@/lib/i18n/types';
import { ContactPage } from '@/pages/ContactPage';

function Guard() {
  const { locale } = useParams();
  if (!isLocale(locale)) return null;
  return <PublicLayout locale={locale} />;
}

function renderContact(initialEntry = '/en/contact') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/:locale" element={<Guard />}>
          <Route path="contact" element={<ContactPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('ContactForm (FR-04, FR-09, FR-12–FR-14)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(publicApi, 'getPublicSettings').mockResolvedValue({
      data: { cv: null, profile: null },
      meta: { request_id: 's1' },
    });
  });

  it('prefills NDA category and project slug from query string and toggles freelance budget field', async () => {
    const user = userEvent.setup();
    renderContact('/en/contact?category=nda&project=client-nda');

    expect(screen.getByLabelText('Category')).toHaveValue('nda');
    expect(screen.getByText('Requested project: client-nda')).toBeInTheDocument();
    expect(screen.queryByLabelText(/Estimated budget/)).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Category'), 'freelance');
    expect(screen.getByLabelText(/Estimated budget/)).toBeInTheDocument();
  });

  it('re-translates validation errors on language toggle without clearing active input', async () => {
    const user = userEvent.setup();
    renderContact('/en/contact');

    await user.type(screen.getByLabelText('Name'), 'Rina');
    await user.click(screen.getByRole('button', { name: 'Send message' }));

    expect(screen.getAllByText('This field is required.').length).toBeGreaterThanOrEqual(2);

    await user.click(screen.getByRole('button', { name: 'Switch language to Indonesian' }));

    expect(screen.getByLabelText('Nama')).toHaveValue('Rina');
    expect(screen.getAllByText('Kolom ini wajib diisi.').length).toBeGreaterThanOrEqual(2);
  });

  it('submits valid inquiry and shows confirmation card', async () => {
    const submitSpy = vi.spyOn(publicApi, 'submitInquiry').mockResolvedValue({
      data: { received: true },
      meta: { request_id: 'ok-1' },
    });
    const user = userEvent.setup();
    renderContact('/en/contact');

    await user.type(screen.getByLabelText('Name'), 'Rina Putri');
    await user.type(screen.getByLabelText('Email'), 'rina@example.com');
    await user.type(screen.getByLabelText('Message'), 'We would like to discuss a backend role.');
    await user.click(screen.getByRole('button', { name: 'Send message' }));

    expect(await screen.findByText('Message received')).toBeInTheDocument();
    expect(submitSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Rina Putri',
        email: 'rina@example.com',
        category: 'hiring',
        budget_range: null,
        locale: 'en',
        website: '',
      }),
      expect.any(Object),
    );
  });

  it('maps 422 server field errors and displays 429 Retry-After wait message', async () => {
    const user = userEvent.setup();
    vi.spyOn(publicApi, 'submitInquiry')
      .mockRejectedValueOnce(
        new ApiError({
          code: 'VALIDATION_ERROR',
          status: 422,
          message: 'Invalid',
          details: { email: ['The email address is blocked.'] },
        }),
      )
      .mockRejectedValueOnce(
        new ApiError({
          code: 'RATE_LIMITED',
          status: 429,
          message: 'Too many',
          retryAfterSeconds: 1800,
        }),
      );

    renderContact('/en/contact');
    await user.type(screen.getByLabelText('Name'), 'Rina Putri');
    await user.type(screen.getByLabelText('Email'), 'rina@example.com');
    await user.type(screen.getByLabelText('Message'), 'Testing validation error mapping.');
    await user.click(screen.getByRole('button', { name: 'Send message' }));

    expect(await screen.findByText('The email address is blocked.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(
      await screen.findByText('Too many requests. Please try again in 1800 seconds.'),
    ).toBeInTheDocument();
  });
});
