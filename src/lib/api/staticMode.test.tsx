import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PublicLayout } from '@/components/layout/PublicLayout';
import * as publicApi from '@/lib/api/endpoints/public';
import { getStaticProjectBySlug } from '@/lib/api/snapshot';
import { isLocale } from '@/lib/i18n/types';
import { ContactPage } from '@/pages/ContactPage';
import { NoteDetailPage } from '@/pages/NoteDetailPage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { ProjectsPage } from '@/pages/ProjectsPage';

function Guard() {
  const { locale } = useParams();
  if (!isLocale(locale)) return null;
  return <PublicLayout locale={locale} />;
}

describe('Static Mode (D9)', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('builds full public detail from static-details.json for real projects', () => {
    const publicProject = getStaticProjectBySlug('docker-churn-classifier');
    expect(publicProject).not.toBeNull();
    expect(publicProject?.status).toBe('public');
    if (publicProject?.status === 'public') {
      expect(publicProject.repo_url).toBe('https://github.com/aryaputra03/Docker_Churn_Classifier');
      expect(publicProject.translations.en?.context).toContain('customer churn prediction');
      expect(publicProject.translations.en?.architecture).toContain('DVC');
    }

    expect(getStaticProjectBySlug('non-existent-slug')).toBeNull();
  });

  it('renders ProjectsPage without calling API when VITE_STATIC_MODE=true', () => {
    vi.stubEnv('VITE_STATIC_MODE', 'true');
    const spy = vi.spyOn(publicApi, 'getProjects');

    render(
      <MemoryRouter initialEntries={['/en/projects']}>
        <Routes>
          <Route path="/:locale" element={<Guard />}>
            <Route path="projects" element={<ProjectsPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(spy).not.toHaveBeenCalled();
    expect(screen.getByText('SILAT-GLASSES — Real-Time BISINDO Smart Glasses')).toBeInTheDocument();
  });

  it('renders ProjectDetailPage from static snapshot without API call', () => {
    vi.stubEnv('VITE_STATIC_MODE', 'true');
    const spy = vi.spyOn(publicApi, 'getProjectBySlug');

    render(
      <MemoryRouter initialEntries={['/en/projects/github-analytics-dashboard']}>
        <Routes>
          <Route path="/:locale" element={<Guard />}>
            <Route path="projects/:slug" element={<ProjectDetailPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(spy).not.toHaveBeenCalled();
    expect(
      screen.getByRole('heading', { level: 1, name: 'GitHub Analytics Dashboard' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Context & Problem' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Live Demo' })).toHaveAttribute(
      'href',
      'https://github-analytics-dashboard-iota.vercel.app/',
    );
  });

  it('renders 404 on NoteDetailPage for missing static slug without API call', () => {
    vi.stubEnv('VITE_STATIC_MODE', 'true');
    const spy = vi.spyOn(publicApi, 'getNoteBySlug');

    render(
      <MemoryRouter initialEntries={['/en/notes/does-not-exist']}>
        <Routes>
          <Route path="/:locale" element={<Guard />}>
            <Route path="notes/:slug" element={<NoteDetailPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(spy).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('shows direct contact panel with mailto link instead of API form on ContactPage in static mode', () => {
    vi.stubEnv('VITE_STATIC_MODE', 'true');
    const spy = vi.spyOn(publicApi, 'submitInquiry');

    render(
      <MemoryRouter initialEntries={['/en/contact?category=nda&project=silat-glasses']}>
        <Routes>
          <Route path="/:locale" element={<Guard />}>
            <Route path="contact" element={<ContactPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(spy).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Direct contact only' })).toBeInTheDocument();
    expect(screen.getByText('Requested NDA walkthrough for: silat-glasses')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Send email' })).toHaveAttribute(
      'href',
      'mailto:aryaganendra16@gmail.com?subject=NDA%20walkthrough%20request%3A%20silat-glasses',
    );
    expect(screen.queryByRole('button', { name: 'Send message' })).not.toBeInTheDocument();
  });
});
