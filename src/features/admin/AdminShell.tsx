import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { useAdminSession } from '@/features/admin/auth/sessionContext';
import { useLocale } from '@/lib/i18n/useLocale';

const ADMIN_NAV = [
  { key: 'admin.nav.projects', to: '/admin/projects' },
  { key: 'admin.nav.notes', to: '/admin/notes' },
  { key: 'admin.nav.inquiries', to: '/admin/inquiries' },
  { key: 'admin.nav.settings', to: '/admin/settings' },
] as const;

export function AdminShell() {
  const { user, logout } = useAdminSession();
  const { locale, switchLocale, localizedPath, t } = useLocale();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border-subtle bg-bg-surface">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-4 px-4 py-3.5 sm:px-6">
          <Link
            to="/admin/projects"
            className="font-logo shrink-0 text-[20px] font-semibold text-white no-underline hover:text-white"
          >
            <span className="text-brand-rose">Admin</span> Panel
          </Link>

          <nav aria-label={t('admin.nav.aria')} className="flex flex-wrap items-center gap-2">
            {ADMIN_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    'rounded-[6px] px-3 py-1.5 text-[13px] font-medium no-underline transition-colors',
                    isActive
                      ? 'bg-bg-tag text-white'
                      : 'text-text-nav hover:bg-bg-surface-alt hover:text-white',
                  ].join(' ')
                }
              >
                {t(item.key)}
              </NavLink>
            ))}
          </nav>

          <div className="flex-1" />

          <div className="flex flex-wrap items-center gap-2.5">
            {user ? <span className="text-[12px] text-text-muted">{user.email}</span> : null}
            <Link
              to={localizedPath('/')}
              className="text-[13px] text-text-accent no-underline hover:underline"
            >
              {t('admin.nav.viewSite')}
            </Link>
            <Button
              variant="secondary"
              aria-label={t('nav.toggleAria')}
              onClick={() => switchLocale(locale === 'en' ? 'id' : 'en')}
              className="px-3 py-1.5 text-[12px]"
            >
              {locale.toUpperCase()}
            </Button>
            <Button variant="ghost" onClick={handleLogout} className="px-3 py-1.5 text-[12px]">
              {t('admin.nav.logout')}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
