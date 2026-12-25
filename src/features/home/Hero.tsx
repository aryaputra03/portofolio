import { useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { Tag } from '@/components/ui/Tag';
import type { PublicSettings } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';
import { safeHttpUrl } from '@/lib/utils/format';

export interface HeroProps {
  settings: PublicSettings;
}

type DisciplineKey = 'software' | 'data' | 'control';

const DISCIPLINES: ReadonlyArray<{
  key: DisciplineKey;
  code: string;
  domain: 'software-engineering' | 'data-science' | 'control-systems';
  path: string;
}> = [
  {
    key: 'software',
    code: 'SE',
    domain: 'software-engineering',
    path: 'M4 34 H28 L34 22 L42 34 H66 L72 14 L80 34 H104 L110 20 L118 34 H146 L152 10 L160 34 H188 L194 24 L202 34 H236',
  },
  {
    key: 'data',
    code: 'DS',
    domain: 'data-science',
    path: 'M4 36 C32 36, 48 34, 68 20 C84 9, 98 8, 114 20 C130 32, 148 35, 174 36 C198 36, 218 36, 236 36',
  },
  {
    key: 'control',
    code: 'CS',
    domain: 'control-systems',
    path: 'M4 38 L22 38 C34 38, 42 6, 58 8 C72 10, 82 28, 98 22 C112 17, 124 23, 142 20 C164 19, 198 20, 236 20',
  },
];

export function Hero({ settings }: HeroProps) {
  const { dictionary, t, localizedPath } = useLocale();
  const [activeKey, setActiveKey] = useState<DisciplineKey>('control');

  const availabilityKey = settings.profile?.availability ?? 'open';
  const statusDotClass =
    availabilityKey === 'open'
      ? 'bg-brand-signal'
      : availabilityKey === 'limited'
        ? 'bg-amber-400'
        : 'bg-text-muted';
  const cvEnUrl = safeHttpUrl(settings.cv?.en?.url) ?? '/cv/cv-en-v1.pdf';
  const cvIdUrl = safeHttpUrl(settings.cv?.id?.url) ?? '/cv/cv-id-v1.pdf';
  const githubUrl = safeHttpUrl(settings.profile?.github_url);
  const linkedinUrl = safeHttpUrl(settings.profile?.linkedin_url);

  const activeDiscipline = DISCIPLINES.find((d) => d.key === activeKey) ?? DISCIPLINES[0];
  const activeCopy = dictionary.home.disciplinePreview[activeKey];

  return (
    <section className="relative -mx-4 border-b border-border-subtle px-4 pb-12 sm:-mx-8 sm:px-8 sm:pb-16">
      {/* Subtle architectural Swiss grid background with calm vertical drift */}
      <div
        aria-hidden="true"
        className="bg-swiss-grid hero-grid-ambient pointer-events-none absolute inset-0 -top-8 mask-[radial-gradient(ellipse_75%_80%_at_50%_20%,#000_40%,transparent_100%)]"
      />

      <div className="relative grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
          <div
            className="hero-stagger flex flex-wrap items-center gap-2.5"
            style={{ animationDelay: '0ms' }}
          >
            <Tag>{t('home.heroEyebrow')}</Tag>
            <span className="inline-flex items-center gap-2 rounded-[6px] border border-border-control bg-bg-surface px-2.5 py-1 font-mono text-[11.5px] font-medium text-text-nav">
              <span className="relative inline-flex h-2 w-2 items-center justify-center">
                {availabilityKey === 'open' ? (
                  <span
                    aria-hidden="true"
                    className="status-sonar absolute inset-0 rounded-full bg-brand-signal"
                  />
                ) : null}
                <span
                  aria-hidden="true"
                  className={`relative h-2 w-2 rounded-full ${statusDotClass}`}
                />
              </span>
              <span>{t(`availability.${availabilityKey}`)}</span>
            </span>
          </div>

          <h1
            className="hero-stagger font-heading m-0 text-[34px] font-bold leading-[1.08] tracking-[-0.03em] text-text-primary sm:text-[46px] lg:text-[52px]"
            style={{ animationDelay: '60ms' }}
          >
            {t('home.heroTitlePrefix')}
            <span className="text-gradient-highlight">{t('home.heroTitleHighlight')}</span>
          </h1>

          <p
            className="hero-stagger m-0 max-w-[58ch] text-[15.5px] leading-[1.65] text-text-muted sm:text-[16px]"
            style={{ animationDelay: '120ms' }}
          >
            {t('home.heroSubtitle')}
          </p>

          {/* CTA priority order per FR-02: CV (Primary) -> GitHub/LinkedIn (Secondary) -> Brief (Tertiary) */}
          <div
            className="hero-stagger flex flex-wrap items-center gap-2.5 pt-2"
            style={{ animationDelay: '180ms' }}
          >
            <a
              href={cvEnUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses('primary')}
            >
              <span>{t('home.downloadCvEn')}</span>
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 4v12m0 0l-4-4m4 4l4-4M4 20h16" />
              </svg>
            </a>
            <a
              href={cvIdUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses('secondary')}
            >
              {t('home.downloadCvId')}
            </a>
            {githubUrl ? (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses('secondary')}
              >
                {t('home.github')}
              </a>
            ) : (
              <span aria-disabled="true" className={buttonClasses('secondary', 'opacity-50')}>
                {t('home.github')}
              </span>
            )}
            {linkedinUrl ? (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses('secondary')}
              >
                {t('home.linkedin')}
              </a>
            ) : (
              <span aria-disabled="true" className={buttonClasses('secondary', 'opacity-50')}>
                {t('home.linkedin')}
              </span>
            )}
          </div>

          <div className="hero-stagger pt-1" style={{ animationDelay: '240ms' }}>
            <Link
              to={localizedPath('/contact')}
              className="group inline-flex items-center gap-1.5 font-medium text-text-accent underline decoration-border-secondary-btn/50 underline-offset-4 hover:text-white hover:decoration-white"
            >
              <span>{t('home.discussProject')}</span>
              <svg
                aria-hidden="true"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-transform duration-150 group-hover:translate-x-1"
              >
                <path d="M5 12h14m-6-6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Right Bento module: Portrait frame + interactive SE/DS/CS signal preview */}
        <div
          className="hero-stagger flex flex-col gap-3 lg:col-span-5"
          style={{ animationDelay: '160ms' }}
        >
          <div
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
              e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
            }}
            className="spotlight-surface relative flex flex-col overflow-hidden rounded-[12px] border border-border-card bg-bg-surface"
          >
            {/* Portrait frame — seamless cutout portrait over Swiss Grid + ambient cobalt backlight */}
            <div className="relative flex h-[300px] w-full items-end justify-center overflow-hidden border-b border-border-subtle bg-bg-surface px-4 pt-5 sm:h-[330px]">
              <div
                aria-hidden="true"
                className="bg-swiss-grid pointer-events-none absolute inset-0 opacity-60 mask-[radial-gradient(ellipse_75%_85%_at_50%_55%,#000_25%,transparent_100%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-1/2 h-[240px] w-[280px] -translate-x-1/2 rounded-full bg-brand-cobalt/22 blur-[64px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-6 bottom-6 h-24 w-24 rounded-full bg-brand-signal/10 blur-[44px]"
              />

              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3 left-3 z-10 h-3 w-3 border-t border-l border-brand-cobalt/70"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3 right-3 z-10 h-3 w-3 border-t border-r border-brand-cobalt/70"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-3 z-10 h-3 w-3 border-b border-l border-brand-cobalt/70"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 bottom-3 z-10 h-3 w-3 border-r border-b border-brand-cobalt/70"
              />

              <img
                src="/images/profile.webp"
                alt={t('home.photoPlaceholder')}
                width={760}
                height={1100}
                decoding="async"
                className="relative z-[1] h-full w-auto max-w-full select-none object-contain object-bottom drop-shadow-[0_12px_28px_rgba(2,6,23,0.65)] transition-transform duration-300 ease-out hover:scale-[1.015]"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 left-0 z-[2] h-12 bg-gradient-to-t from-bg-input/90 via-bg-surface/40 to-transparent"
              />
            </div>

            {/* Interactive signal trace panel */}
            <div className="flex flex-col gap-2.5 bg-bg-input/60 p-4">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="text-brand-signal">{activeCopy.metric}</span>
                <Link
                  to={localizedPath(`/projects?domain=${activeDiscipline.domain}`)}
                  className="group inline-flex items-center gap-1 text-text-accent no-underline hover:text-white"
                >
                  <span>{dictionary.home.disciplinePreview.exploreLink}</span>
                  <svg
                    aria-hidden="true"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-transform duration-150 group-hover:translate-x-0.5"
                  >
                    <path d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </Link>
              </div>

              <svg
                key={activeDiscipline.key}
                aria-hidden="true"
                viewBox="0 0 240 44"
                className="h-11 w-full"
                fill="none"
              >
                <line
                  x1="4"
                  y1="20"
                  x2="236"
                  y2="20"
                  stroke="rgba(148,163,184,0.18)"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                {activeDiscipline.key === 'data' ? (
                  <line
                    x1="112"
                    y1="4"
                    x2="112"
                    y2="40"
                    stroke="rgba(52,211,153,0.65)"
                    strokeWidth="1.25"
                    strokeDasharray="2 2"
                  />
                ) : null}
                <path
                  d={activeDiscipline.path}
                  pathLength={1}
                  className="trace-path"
                  stroke={activeDiscipline.key === 'control' ? '#34D399' : '#60A5FA'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <p aria-live="polite" className="m-0 text-[12.5px] leading-snug text-text-muted">
                {activeCopy.caption}
              </p>
            </div>
          </div>

          <div role="group" aria-label={t('home.heroEyebrow')} className="grid grid-cols-3 gap-2.5">
            {DISCIPLINES.map((item) => {
              const isSelected = item.key === activeKey;
              return (
                <button
                  key={item.code}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveKey(item.key)}
                  className={[
                    'flex min-w-0 cursor-pointer flex-col gap-1 rounded-[10px] border px-3 py-2.5 text-left transition-[border-color,background-color,transform] duration-150 touch-manipulation active:scale-[0.97]',
                    isSelected
                      ? 'border-brand-cobalt bg-bg-surface-alt shadow-[0_0_0_1px_rgba(37,99,235,0.35)_inset]'
                      : 'border-border-card bg-bg-surface hover:border-border-placeholder hover:bg-bg-surface-alt/60',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'font-mono text-[11px] font-semibold tracking-[0.06em]',
                      isSelected ? 'text-brand-signal' : 'text-text-muted',
                    ].join(' ')}
                  >
                    {item.code}
                  </span>
                  <span
                    className={[
                      'truncate text-[11.5px] font-medium',
                      isSelected ? 'text-white' : 'text-text-nav',
                    ].join(' ')}
                  >
                    {t(`domains.${item.domain}`)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
