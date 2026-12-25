import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ScrollProgress } from '@/components/layout/ScrollProgress';
import { Button } from '@/components/ui/Button';
import { useAdminSession } from '@/features/admin/auth/sessionContext';
import { useLocale } from '@/lib/i18n/useLocale';

const ADMIN_NAV = [
  { key: 'admin.nav.projects', to: '/admin/projects', icon: 'projects' },
  { key: 'admin.nav.notes', to: '/admin/notes', icon: 'notes' },
  { key: 'admin.nav.inquiries', to: '/admin/inquiries', icon: 'inquiries' },
  { key: 'admin.nav.settings', to: '/admin/settings', icon: 'settings' },
] as const;

type NavIconName = (typeof ADMIN_NAV)[number]['icon'];

function NavIcon({ name }: { name: NavIconName }) {
  const shared = {
    width: 14,
    height: 14,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className: 'shrink-0',
  };

  if (name === 'projects') {
    return (
      <svg {...shared}>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (name === 'notes') {
    return (
      <svg {...shared}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8M8 17h5" />
      </svg>
    );
  }
  if (name === 'inquiries') {
    return (
      <svg {...shared}>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    );
  }
  return (
    <svg {...shared}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

export function AdminShell() {
  const { user, logout } = useAdminSession();
  const { locale, switchLocale, localizedPath, t } = useLocale();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-bg-page/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6">
          <Link
            to="/admin/projects"
            className="font-heading group inline-flex shrink-0 items-center gap-2.5 text-[17px] font-bold tracking-[-0.02em] text-white no-underline hover:text-white"
          >
            <svg
              aria-hidden="true"
              width="24"
              height="24"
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
                className="fill-bg-surface stroke-border-control transition-colors duration-200 group-hover:stroke-brand-cobalt"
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
            <span className="inline-flex items-center gap-2">
              <span>
                Admin<span className="text-brand-signal">.</span>
                <span className="font-medium text-text-nav">Panel</span>
              </span>
              <span className="relative inline-flex h-2 w-2" aria-hidden="true">
                <span className="status-sonar absolute inset-0 rounded-full bg-brand-signal" />
                <span className="relative h-2 w-2 rounded-full bg-brand-signal" />
              </span>
            </span>
          </Link>

          <nav
            aria-label={t('admin.nav.aria')}
            className="flex flex-wrap items-center gap-1 rounded-[10px] border border-border-subtle bg-bg-surface/80 p-1"
          >
            {ADMIN_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    'inline-flex items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium no-underline transition-all duration-150',
                    isActive
                      ? 'bg-bg-surface-alt text-white shadow-[0_0_0_1px_var(--color-border-control)_inset]'
                      : 'text-text-nav hover:bg-bg-surface-alt/50 hover:text-white',
                  ].join(' ')
                }
              >
                <NavIcon name={item.icon} />
                <span>{t(item.key)}</span>
              </NavLink>
            ))}
          </nav>

          <div className="hidden flex-1 sm:block" />

          <div className="flex flex-wrap items-center gap-2">
            {user ? (
              <span className="hidden rounded-[6px] border border-border-subtle bg-bg-surface px-2.5 py-1 font-mono text-[11px] text-text-muted md:inline-block">
                {user.email}
              </span>
            ) : null}
            <Link
              to={localizedPath('/')}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-[8px] border border-border-subtle bg-bg-surface px-3 py-1 text-[12.5px] font-medium text-text-accent no-underline transition-colors hover:border-border-secondary-btn/60 hover:text-white"
            >
              <span>{t('admin.nav.viewSite')}</span>
              <span aria-hidden="true" className="text-[11px]">
                ↗
              </span>
            </Link>
            <Button
              variant="secondary"
              aria-label={t('nav.toggleAria')}
              onClick={() => switchLocale(locale === 'en' ? 'id' : 'en')}
              className="min-h-[34px] px-3 py-1 font-mono text-[11.5px]"
            >
              {locale.toUpperCase()}
            </Button>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="min-h-[34px] px-3 py-1 text-[12.5px]"
            >
              {t('admin.nav.logout')}
            </Button>
          </div>
        </div>
        <ScrollProgress />
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div key={location.pathname} className="page-enter">
          <Outlet />
        </div>
      </main>

      <footer className="border-t border-border-subtle bg-bg-page/80">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 py-4 font-mono text-[11.5px] text-text-muted sm:px-6">
          <span>{t('admin.footer.hint')}</span>
          <Link to={localizedPath('/')} className="text-text-muted no-underline hover:text-white">
            {t('admin.nav.viewSite')} ↗
          </Link>
        </div>
      </footer>
    </div>
  );
}
