import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { resolveInitialLocale } from '@/lib/i18n/storage';
import { isLocale } from '@/lib/i18n/types';
import { ContactPage } from '@/pages/ContactPage';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { NoteDetailPage } from '@/pages/NoteDetailPage';
import { NotesPage } from '@/pages/NotesPage';
import { PrivacyPage } from '@/pages/PrivacyPage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { useLocale } from '@/lib/i18n/useLocale';

// Lazy-loaded heavy modules kept out of the initial home bundle (NFR-02).
const LabPage = lazy(() => import('@/pages/LabPage'));
const AdminApp = lazy(() => import('@/pages/admin/AdminApp'));

function RootRedirect() {
  return <Navigate to={`/${resolveInitialLocale()}`} replace />;
}

function LegacyPathRedirect() {
  const location = useLocation();
  const locale = resolveInitialLocale();
  return (
    <Navigate to={`/${locale}${location.pathname}${location.search}${location.hash}`} replace />
  );
}

function RouteFallback() {
  const { t } = useLocale();
  return (
    <p role="status" className="py-10 text-text-muted">
      {t('common.loading')}
    </p>
  );
}

function LocaleRouteGuard() {
  const { locale } = useParams();

  if (!isLocale(locale)) {
    return <NotFoundPage />;
  }

  return <PublicLayout locale={locale} />;
}

export function AppRoutes() {
  const location = useLocation();

  // Route /admin/* before /:locale so React Router never ranks /:locale/projects ahead of /admin/*.
  if (location.pathname === '/admin' || location.pathname.startsWith('/admin/')) {
    return (
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={null}>
              <AdminApp />
            </Suspense>
          }
        />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      {/* Redirect unprefixed known public paths to the user's preferred locale (D2). */}
      <Route path="/projects" element={<LegacyPathRedirect />} />
      <Route path="/projects/:slug" element={<LegacyPathRedirect />} />
      <Route path="/notes" element={<LegacyPathRedirect />} />
      <Route path="/notes/:slug" element={<LegacyPathRedirect />} />
      <Route path="/lab" element={<LegacyPathRedirect />} />
      <Route path="/contact" element={<LegacyPathRedirect />} />
      <Route path="/privacy" element={<LegacyPathRedirect />} />

      <Route path="/:locale" element={<LocaleRouteGuard />}>
        <Route index element={<HomePage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:slug" element={<ProjectDetailPage />} />
        <Route path="notes" element={<NotesPage />} />
        <Route path="notes/:slug" element={<NoteDetailPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route
          path="lab"
          element={
            <Suspense fallback={<RouteFallback />}>
              <LabPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
