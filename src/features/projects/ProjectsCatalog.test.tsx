import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { vi } from 'vitest';
import { PublicLayout } from '@/components/layout/PublicLayout';
import * as publicApi from '@/lib/api/endpoints/public';
import type { ProjectListItem } from '@/lib/api/types';
import { isLocale } from '@/lib/i18n/types';
import { ProjectsPage } from '@/pages/ProjectsPage';

const MOCK_PROJECTS: ProjectListItem[] = [
  {
    id: 1,
    slug: 'api-platform',
    domain: 'software-engineering',
    status: 'public',
    is_featured: true,
    year: 2026,
    tech_stack: ['PHP', 'Laravel'],
    cover_image_url: null,
    translations: {
      en: { title: 'API Platform', summary: 'Public SWE summary.' },
      id: { title: 'Platform API', summary: 'Ringkasan SWE publik.' },
    },
  },
  {
    id: 2,
    slug: 'ml-pipeline',
    domain: 'data-science',
    status: 'public',
    is_featured: true,
    year: 2026,
    tech_stack: ['Python'],
    cover_image_url: null,
    translations: {
      en: { title: 'ML Pipeline', summary: 'EN-only summary.' },
    },
  },
  {
    id: 3,
    slug: 'client-nda',
    domain: 'control-systems',
    status: 'restricted',
    is_featured: false,
    year: 2025,
    tech_stack: ['MATLAB'],
    cover_image_url: null,
    translations: {
      en: { title: 'Client NDA Control', summary: 'Anonymous summary.' },
      id: { title: 'Kontrol NDA Klien', summary: 'Ringkasan anonim.' },
    },
  },
];

function LocationEcho() {
  const loc = useLocation();
  return <span data-testid="loc-search">{loc.search}</span>;
}

function Guard() {
  const { locale } = useParams();
  if (!isLocale(locale)) return null;
  return <PublicLayout locale={locale} />;
}

describe('Projects catalog (FR-06, FR-07, FR-09)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('syncs domain filter with ?domain=, shows EN fallback badge, and renders NDA CTA', async () => {
    vi.spyOn(publicApi, 'getProjects').mockImplementation(async (query) => {
      const filtered = query?.domain
        ? MOCK_PROJECTS.filter((p) => p.domain === query.domain)
        : MOCK_PROJECTS;
      return { data: filtered, meta: { request_id: 'r1' } };
    });

    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/id/projects']}>
        <Routes>
          <Route path="/:locale" element={<Guard />}>
            <Route
              path="projects"
              element={
                <>
                  <LocationEcho />
                  <ProjectsPage />
                </>
              }
            />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Platform API')).toBeInTheDocument();
    expect(screen.getByText('ML Pipeline')).toBeInTheDocument();
    // EN fallback badge shown for EN-only project on /id/
    expect(screen.getByText('EN', { selector: 'span[title]' })).toBeInTheDocument();
    // NDA walkthrough button links to contact with category=nda and project slug
    expect(screen.getByRole('link', { name: 'Request NDA walkthrough' })).toHaveAttribute(
      'href',
      '/id/contact?category=nda&project=client-nda',
    );

    await user.click(screen.getByRole('button', { name: 'Data Science' }));

    expect(screen.getByTestId('loc-search')).toHaveTextContent('?domain=data-science');
    expect(await screen.findByText('ML Pipeline')).toBeInTheDocument();
    expect(screen.queryByText('Platform API')).not.toBeInTheDocument();
  });

  it('falls back to snapshot and shows notice when API rejects', async () => {
    vi.spyOn(publicApi, 'getProjects').mockRejectedValue(new Error('offline'));

    render(
      <MemoryRouter initialEntries={['/id/projects']}>
        <Routes>
          <Route path="/:locale" element={<Guard />}>
            <Route path="projects" element={<ProjectsPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Menampilkan snapshot bawaan saat server API sedang bangun.',
    );
    expect(
      screen.getAllByText(/SILAT-GLASSES|Docker_Churn_Classifier/).length,
    ).toBeGreaterThanOrEqual(1);
  });
});
