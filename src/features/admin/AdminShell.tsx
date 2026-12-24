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
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-bg-page/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-4 px-4 py-3.5 sm:px-6">
          <Link
            to="/admin/projects"
            className="font-heading group inline-flex shrink-0 items-center gap-2 text-[17px] font-bold tracking-[-0.02em] text-white no-underline hover:text-white"
          >
            <svg
              aria-hidden="true"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              className="shrink-0"
            >
              <rect
                x="2"
                y="2"
                width="20"
                height="20"
                rx="5"
                className="fill-bg-surface stroke-border-control transition-colors group-hover:stroke-brand-cobalt"
                strokeWidth="1.5"
              />
              <path
                d="M8 9.5L11 12L8 14.5M12.5 14.5H16"
                stroke="#93C5FD"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="17" cy="7" r="2" fill="#34D399" />
            </svg>
            <span>
              Admin<span className="text-brand-signal">.</span>
              <span className="font-medium text-text-nav">Panel</span>
            </span>
          </Link>

          <nav aria-label={t('admin.nav.aria')} className="flex flex-wrap items-center gap-1.5">
            {ADMIN_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    'rounded-[8px] px-3 py-1.5 text-[13px] font-medium no-underline transition-colors',
                    isActive
                      ? 'bg-bg-surface-alt text-white shadow-[0_0_0_1px_var(--color-border-control)_inset]'
                      : 'text-text-nav hover:bg-bg-surface hover:text-white',
                  ].join(' ')
                }
              >
                {t(item.key)}
              </NavLink>
            ))}
          </nav>

          <div className="flex-1" />

          <div className="flex flex-wrap items-center gap-2.5">
            {user ? (
              <span className="font-mono text-[12px] text-text-muted">{user.email}</span>
            ) : null}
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
              className="min-h-[34px] px-3 py-1.5 font-mono text-[11.5px]"
            >
              {locale.toUpperCase()}
            </Button>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="min-h-[34px] px-3 py-1.5 text-[12.5px]"
            >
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
