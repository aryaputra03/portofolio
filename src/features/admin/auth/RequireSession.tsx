import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAdminSession } from '@/features/admin/auth/sessionContext';
import { useLocale } from '@/lib/i18n/useLocale';

export function RequireSession() {
  const { user, checking } = useAdminSession();
  const { t } = useLocale();
  const location = useLocation();

  if (checking) {
    return (
      <main className="mx-auto flex min-h-screen max-w-[1180px] items-center justify-center px-4 py-12">
        <p role="status" className="text-text-muted">
          {t('admin.checkingSession')}
        </p>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
}
