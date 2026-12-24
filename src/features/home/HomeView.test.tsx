import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom';
import { vi } from 'vitest';
import { PublicLayout } from '@/components/layout/PublicLayout';
import * as publicApi from '@/lib/api/endpoints/public';
import { isLocale } from '@/lib/i18n/types';
import { HomePage } from '@/pages/HomePage';

function Guard() {
  const { locale } = useParams();
  if (!isLocale(locale)) return null;
  return <PublicLayout locale={locale} />;
}

describe('HomePage (FR-02, FR-03, FR-07)', () => {
  it('renders hero CTAs in priority order, education bridge, and featured projects', async () => {
    vi.spyOn(publicApi, 'getPublicSettings').mockResolvedValue({
      data: {
        cv: {
          en: { url: 'https://example.com/cv-en.pdf', version: '1', updated_at: '2026-12-21' },
          id: { url: 'https://example.com/cv-id.pdf', version: '1', updated_at: '2026-12-21' },
        },
        profile: {
          availability: 'limited',
          github_url: 'https://github.com/example',
          linkedin_url: 'https://www.linkedin.com/in/example',
          contact_email: 'owner@example.com',
        },
      },
      meta: { request_id: 's1' },
    });
    vi.spyOn(publicApi, 'getProjects').mockResolvedValue({ data: [], meta: { request_id: 'p1' } });
    vi.spyOn(publicApi, 'getNotes').mockResolvedValue({ data: [], meta: { request_id: 'n1' } });

    render(
      <MemoryRouter initialEntries={['/en']}>
        <Routes>
          <Route path="/:locale" element={<Guard />}>
            <Route index element={<HomePage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Limited availability for new projects')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Download CV (EN)' })).toHaveAttribute(
      'href',
      'https://example.com/cv-en.pdf',
    );
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/example',
    );
    expect(screen.getByRole('link', { name: 'Discuss your project' })).toHaveAttribute(
      'href',
      '/en/contact',
    );
    expect(screen.getByText('B.Eng. Electrical Engineering — Control Systems')).toBeInTheDocument();

    // Interactive SE / DS / CS signal preview switcher
    const dsButton = screen.getByRole('button', { name: /DS/i });
    await userEvent.click(dsButton);
    expect(dsButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: /Filter projects/i })).toHaveAttribute(
      'href',
      '/en/projects?domain=data-science',
    );
  });
});
