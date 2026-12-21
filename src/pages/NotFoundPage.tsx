import { useContext } from 'react';
import { ButtonLink } from '@/components/ui/Button';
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
    <section className="flex flex-col gap-5 py-12">
      <Tag>{dict.pages.notFound.eyebrow}</Tag>
      <h1 className="m-0 text-[34px] font-semibold text-text-primary">
        {dict.pages.notFound.title}
      </h1>
      <p className="m-0 max-w-xl text-text-muted">{dict.pages.notFound.description}</p>
      <div>
        <ButtonLink to={homeHref} variant="primary">
          {dict.common.backHome}
        </ButtonLink>
      </div>
    </section>
  );
}
