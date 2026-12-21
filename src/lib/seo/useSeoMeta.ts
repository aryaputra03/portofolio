import { useEffect } from 'react';
import { applySeoMeta, buildSeoTags, type SeoInput } from '@/lib/seo/meta';

export function useSeoMeta(input: SeoInput): void {
  const { title, description, locale, path, ogType, ogImage, noindex, siteUrl } = input;

  useEffect(() => {
    applySeoMeta(
      buildSeoTags({
        title,
        description,
        locale,
        path,
        ogType,
        ogImage,
        noindex,
        siteUrl,
      }),
    );
  }, [title, description, locale, path, ogType, ogImage, noindex, siteUrl]);
}
