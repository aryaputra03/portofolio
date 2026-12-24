import { useContext } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { Tag } from '@/components/ui/Tag';
import { LocaleContext } from '@/lib/i18n/context';
import en from '@/lib/i18n/locales/en.json';
import id from '@/lib/i18n/locales/id.json';
import { resolveInitialLocale } from '@/lib/i18n/storage';
import { useSeoMeta } from '@/lib/seo/useSeoMeta';

export function NotFoundPage() {
  const ctx = useContext(LocaleContext);
  const fallbackLocale = resolveInitialLocale();
  const activeLocale = ctx?.locale ?? fallbackLocale;
  const dict = ctx?.dictionary ?? (fallbackLocale === 'id' ? id : en);
  const homeHref = ctx ? ctx.localizedPath('/') : `/${fallbackLocale}`;

  useSeoMeta({
    title: dict.seo.notFoundTitle,
    description: dict.pages.notFound.description,
    locale: activeLocale,
    path: '/404',
    noindex: true,
  });

  return (
    <section className="py-12">
      <SpotlightCard
        interactive={false}
        className="mx-auto flex max-w-2xl flex-col items-center gap-5 px-6 py-16 text-center"
      >
        <div
          aria-hidden="true"
          className="bg-swiss-grid pointer-events-none absolute inset-0 opacity-65 mask-[radial-gradient(ellipse_75%_85%_at_50%_50%,#000_25%,transparent_100%)]"
        />
        <div className="relative flex flex-col items-center gap-4">
          <Tag>{dict.pages.notFound.eyebrow}</Tag>
          <span
            aria-hidden="true"
            className="font-mono text-[56px] font-semibold leading-none tracking-[-0.04em] text-text-muted/35 sm:text-[72px]"
          >
            404
          </span>
          <h1 className="font-heading m-0 text-[30px] font-bold tracking-[-0.025em] text-text-primary sm:text-[36px]">
            {dict.pages.notFound.title}
          </h1>
          <p className="m-0 max-w-md text-[15px] leading-[1.6] text-text-muted">
            {dict.pages.notFound.description}
          </p>
          <div className="pt-2">
            <ButtonLink to={homeHref} variant="primary">
              {dict.common.backHome}
            </ButtonLink>
          </div>
        </div>
      </SpotlightCard>
    </section>
  );
}
