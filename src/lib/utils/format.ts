import type { Locale } from '@/lib/api/types';

export interface LocalizedResult<T> {
  value: T;
  isFallback: boolean;
}

/**
 * Resolve a translated object with automatic EN fallback (FR-06).
 */
export function pickTranslation<T>(
  translations: Partial<Record<Locale, T>>,
  locale: Locale,
): LocalizedResult<T> | null {
  const active = translations[locale];
  if (active) {
    return { value: active, isFallback: false };
  }

  const en = translations.en;
  if (en) {
    return { value: en, isFallback: locale !== 'en' };
  }

  const firstAvailable = Object.values(translations)[0];
  return firstAvailable ? { value: firstAvailable, isFallback: true } : null;
}

/**
 * Validate URLs strictly before rendering in href/src to block javascript:/data: injection.
 */
export function safeHttpUrl(url: string | null | undefined): string | null {
  if (!url) {
    return null;
  }

  const trimmed = url.trim();
  if (trimmed === '' || trimmed.includes('TODO-owner')) {
    return null;
  }

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }

  return null;
}

export function formatPublishedDate(iso: string | null, locale: Locale): string {
  if (!iso) {
    return '';
  }

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}
