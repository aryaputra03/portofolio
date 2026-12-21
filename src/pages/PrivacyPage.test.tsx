import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { LocaleProvider } from '@/lib/i18n/LocaleContext';
import { PrivacyPage } from '@/pages/PrivacyPage';

describe('PrivacyPage (P8-T07, NFR-06, NFR-11)', () => {
  it('renders English retention and HMAC-SHA256 hash disclosures', () => {
    render(
      <MemoryRouter initialEntries={['/en/privacy']}>
        <LocaleProvider locale="en">
          <PrivacyPage />
        </LocaleProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Privacy Policy' })).toBeInTheDocument();
    expect(screen.getByText(/HMAC-SHA256/)).toBeInTheDocument();
    expect(screen.getByText(/not your raw IP address/i)).toBeInTheDocument();
    expect(screen.getByText(/12 months/)).toBeInTheDocument();
  });

  it('renders Indonesian retention and privacy disclosures', () => {
    render(
      <MemoryRouter initialEntries={['/id/privacy']}>
        <LocaleProvider locale="id">
          <PrivacyPage />
        </LocaleProvider>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Kebijakan Privasi' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/HMAC-SHA256/)).toBeInTheDocument();
    expect(screen.getByText(/bukan alamat IP mentah/i)).toBeInTheDocument();
    expect(screen.getByText(/12 bulan/)).toBeInTheDocument();
  });
});
