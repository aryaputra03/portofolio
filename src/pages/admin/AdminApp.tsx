import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLocaleProvider } from '@/features/admin/AdminLocaleProvider';
import { AdminShell } from '@/features/admin/AdminShell';
import { AdminSessionProvider } from '@/features/admin/auth/AdminSessionContext';
import { RequireSession } from '@/features/admin/auth/RequireSession';
import { InquiriesPage } from '@/pages/admin/InquiriesPage';
import { LoginPage } from '@/pages/admin/LoginPage';
import { NoteEditorPage } from '@/pages/admin/NoteEditorPage';
import { NotesAdminPage } from '@/pages/admin/NotesAdminPage';
import { ProjectEditorPage } from '@/pages/admin/ProjectEditorPage';
import { ProjectsAdminPage } from '@/pages/admin/ProjectsAdminPage';
import { SettingsPage } from '@/pages/admin/SettingsPage';

/**
 * Single lazy-loaded entry point for the entire `/admin/*` panel (NFR-02).
 */
export default function AdminApp() {
  return (
    <AdminLocaleProvider>
      <AdminSessionProvider>
        <Routes>
          <Route path="login" element={<LoginPage />} />
          <Route element={<RequireSession />}>
            <Route element={<AdminShell />}>
              <Route index element={<Navigate to="/admin/projects" replace />} />
              <Route path="projects" element={<ProjectsAdminPage />} />
              <Route path="projects/new" element={<ProjectEditorPage />} />
              <Route path="projects/:id" element={<ProjectEditorPage />} />
              <Route path="notes" element={<NotesAdminPage />} />
              <Route path="notes/new" element={<NoteEditorPage />} />
              <Route path="notes/:id" element={<NoteEditorPage />} />
              <Route path="inquiries" element={<InquiriesPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/admin/projects" replace />} />
            </Route>
          </Route>
        </Routes>
      </AdminSessionProvider>
    </AdminLocaleProvider>
  );
}
