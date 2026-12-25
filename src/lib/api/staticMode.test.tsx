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

  it('builds public fallback detail and keeps restricted project strictly anonymous', () => {
    const publicProject = getStaticProjectBySlug('placeholder-software-platform');
    expect(publicProject).not.toBeNull();
    expect(publicProject?.status).toBe('public');
    if (publicProject?.status === 'public') {
      expect(publicProject.translations.en?.context).toContain('Placeholder snapshot item');
      expect(publicProject.translations.en?.metrics).toEqual([]);
      expect(publicProject.repo_url).toBeNull();
      expect(publicProject.demo_url).toBeNull();
    }

    const restrictedProject = getStaticProjectBySlug('placeholder-control-system-nda');
    expect(restrictedProject).not.toBeNull();
    expect(restrictedProject?.status).toBe('restricted');
    expect(restrictedProject?.cover_image_url).toBeNull();
    expect('repo_url' in (restrictedProject ?? {})).toBe(false);
    expect('demo_url' in (restrictedProject ?? {})).toBe(false);
    if (restrictedProject?.status === 'restricted') {
      expect('context' in (restrictedProject.translations.en ?? {})).toBe(false);
      expect('metrics' in (restrictedProject.translations.en ?? {})).toBe(false);
    }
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
    expect(
      screen.getByText('[PLACEHOLDER] Sample Software Engineering Platform'),
    ).toBeInTheDocument();
  });

  it('renders ProjectDetailPage from static snapshot without API call', () => {
    vi.stubEnv('VITE_STATIC_MODE', 'true');
    const spy = vi.spyOn(publicApi, 'getProjectBySlug');

    render(
      <MemoryRouter initialEntries={['/en/projects/placeholder-software-platform']}>
        <Routes>
          <Route path="/:locale" element={<Guard />}>
            <Route path="projects/:slug" element={<ProjectDetailPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(spy).not.toHaveBeenCalled();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: '[PLACEHOLDER] Sample Software Engineering Platform',
      }),
    ).toBeInTheDocument();
    // Only non-empty Context section is shown for snapshot fallback.
    expect(screen.getByRole('heading', { name: 'Context & Problem' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Trade-offs' })).not.toBeInTheDocument();
  });

  it('renders restricted NDA notice on ProjectDetailPage without leaking fields', () => {
    vi.stubEnv('VITE_STATIC_MODE', 'true');
    const spy = vi.spyOn(publicApi, 'getProjectBySlug');

    render(
      <MemoryRouter initialEntries={['/en/projects/placeholder-control-system-nda']}>
        <Routes>
          <Route path="/:locale" element={<Guard />}>
            <Route path="projects/:slug" element={<ProjectDetailPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(spy).not.toHaveBeenCalled();
    expect(screen.getByText('Anonymous project summary')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Request NDA walkthrough' })).toHaveAttribute(
      'href',
      '/en/contact?category=nda&project=placeholder-control-system-nda',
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

  it('shows direct contact panel instead of API form on ContactPage in static mode', () => {
    vi.stubEnv('VITE_STATIC_MODE', 'true');
    const spy = vi.spyOn(publicApi, 'submitInquiry');

    render(
      <MemoryRouter
        initialEntries={['/en/contact?category=nda&project=placeholder-control-system-nda']}
      >
        <Routes>
          <Route path="/:locale" element={<Guard />}>
            <Route path="contact" element={<ContactPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(spy).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Direct contact only' })).toBeInTheDocument();
    expect(
      screen.getByText('Requested NDA walkthrough for: placeholder-control-system-nda'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Send message' })).not.toBeInTheDocument();
  });
});
