import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LanguageToggle } from '@/components/layout/LanguageToggle';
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
    <header className="border-b border-border-subtle">
      <div className="mx-auto flex max-w-[1180px] items-center gap-4 px-4 py-[18px] sm:gap-[26px] sm:px-8">
        <Link
          to={localizedPath('/')}
          className="font-logo shrink-0 text-[22px] font-semibold tracking-tight text-white no-underline hover:text-white"
        >
          <span className="text-brand-rose">{t('brand.first')}</span> {t('brand.second')}
        </Link>

        <div className="flex-1" />

        <nav aria-label={t('nav.primaryAria')} className="hidden items-center gap-[26px] md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={localizedPath(item.path)}
              className={({ isActive }) =>
                [
                  'text-[13px] no-underline transition-colors',
                  isActive ? 'font-semibold text-white' : 'text-text-nav hover:text-white',
                ].join(' ')
              }
            >
              {t(item.key)}
            </NavLink>
          ))}
        </nav>

        <LanguageToggle />

        <Button
          variant="ghost"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? t('nav.menuClose') : t('nav.menuOpen')}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="px-2.5 py-2 md:hidden"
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
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {NAV_ITEMS.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={localizedPath(item.path)}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    [
                      'block rounded-[6px] px-3 py-2 text-[14px] no-underline',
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
    </header>
  );
}
