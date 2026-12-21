import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom';
import { vi } from 'vitest';
import { PublicLayout } from '@/components/layout/PublicLayout';
import * as publicApi from '@/lib/api/endpoints/public';
import { isLocale } from '@/lib/i18n/types';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';

function Guard() {
  const { locale } = useParams();
  if (!isLocale(locale)) return null;
  return <PublicLayout locale={locale} />;
}

describe('ProjectDetailPage (FR-08, FR-09)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders 4 FR-08 sections, metrics, and repo/demo links for public project', async () => {
    vi.spyOn(publicApi, 'getProjectBySlug').mockResolvedValue({
      data: {
        id: 1,
        slug: 'public-api',
        domain: 'software-engineering',
        status: 'public',
        is_featured: true,
        year: 2026,
        tech_stack: ['Laravel'],
        cover_image_url: null,
        published_at: '2026-12-20T00:00:00Z',
        repo_url: 'https://github.com/example/public-api',
        demo_url: 'https://demo.example.com',
        translations: {
          en: {
            title: 'Public API Case Study',
            summary: 'Summary',
            context: 'Problem context text',
            architecture: 'Architecture decision text',
            tradeoffs: 'Tradeoff analysis text',
            results: 'Outcome narrative text',
            metrics: [{ label: 'Latency p95', value: '95 ms' }],
          },
        },
      },
      meta: { request_id: 'r1' },
    });

    render(
      <MemoryRouter initialEntries={['/en/projects/public-api']}>
        <Routes>
          <Route path="/:locale" element={<Guard />}>
            <Route path="projects/:slug" element={<ProjectDetailPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Public API Case Study' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Problem context text')).toBeInTheDocument();
    expect(screen.getByText('Architecture decision text')).toBeInTheDocument();
    expect(screen.getByText('Tradeoff analysis text')).toBeInTheDocument();
    expect(screen.getByText('Outcome narrative text')).toBeInTheDocument();
    expect(screen.getByText('95 ms')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'GitHub Repo' })).toHaveAttribute(
      'href',
      'https://github.com/example/public-api',
    );
    expect(screen.getByRole('link', { name: 'Live Demo' })).toHaveAttribute(
      'href',
      'https://demo.example.com/',
    );
  });

  it('renders only anonymous NDA summary and walkthrough CTA for restricted project', async () => {
    vi.spyOn(publicApi, 'getProjectBySlug').mockResolvedValue({
      data: {
        id: 2,
        slug: 'client-nda',
        domain: 'control-systems',
        status: 'restricted',
        is_featured: false,
        year: 2025,
        tech_stack: ['MATLAB'],
        cover_image_url: null,
        published_at: '2026-12-20T00:00:00Z',
        translations: {
          en: {
            title: 'Control Optimization (NDA)',
            summary: 'Short summary',
            restricted_summary: 'Anonymous NDA overview text.',
          },
        },
      },
      meta: { request_id: 'r2' },
    });

    render(
      <MemoryRouter initialEntries={['/en/projects/client-nda']}>
        <Routes>
          <Route path="/:locale" element={<Guard />}>
            <Route path="projects/:slug" element={<ProjectDetailPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Anonymous NDA overview text.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Request NDA walkthrough' })).toHaveAttribute(
      'href',
      '/en/contact?category=nda&project=client-nda',
    );
    expect(screen.queryByRole('link', { name: 'GitHub Repo' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Context & Problem' })).not.toBeInTheDocument();
  });
});
