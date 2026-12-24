import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LanguageToggle } from '@/components/layout/LanguageToggle';
import { ScrollProgress } from '@/components/layout/ScrollProgress';
import { Button } from '@/components/ui/Button';
import { useLocale } from '@/lib/i18n/useLocale';

const NAV_ITEMS = [
  { key: 'nav.projects', path: '/projects' },
  { key: 'nav.lab', path: '/lab' },
  { key: 'nav.notes', path: '/notes' },
  { key: 'nav.contact', path: '/contact' },
] as const;

export function Header() {
  const { t, localizedPath } = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-bg-page/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center gap-4 px-4 py-3.5 sm:gap-6 sm:px-8">
        <Link
          to={localizedPath('/')}
          className="font-heading group inline-flex shrink-0 items-center gap-2.5 text-[18px] font-bold tracking-[-0.03em] text-white no-underline hover:text-white"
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
            <span className="text-white">{t('brand.first')}</span>
            <span className="text-text-muted">.</span>
            <span className="font-medium text-text-nav">{t('brand.second')}</span>
          </span>
        </Link>

        <div className="flex-1" />

        <nav aria-label={t('nav.primaryAria')} className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={localizedPath(item.path)}
              className={({ isActive }) =>
                [
                  'rounded-[8px] px-3 py-2 text-[13.5px] font-medium no-underline transition-colors duration-150',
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

        <div className="hidden h-5 w-px bg-border-subtle md:block" aria-hidden="true" />

        <LanguageToggle />

        <Button
          variant="ghost"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? t('nav.menuClose') : t('nav.menuOpen')}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="min-h-[40px] min-w-[40px] border-border-control px-2.5 py-2 md:hidden"
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </Button>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-nav"
          aria-label={t('nav.primaryAria')}
          className="border-t border-border-subtle bg-bg-surface px-4 py-3 md:hidden"
        >
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {NAV_ITEMS.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={localizedPath(item.path)}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    [
                      'flex min-h-[44px] items-center rounded-[8px] px-3 py-2 text-[15px] no-underline transition-colors',
                      isActive
                        ? 'bg-bg-surface-alt font-semibold text-white'
                        : 'text-text-nav hover:bg-bg-surface-alt hover:text-white',
                    ].join(' ')
                  }
                >
                  {t(item.key)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      <ScrollProgress />
    </header>
  );
}
