export const SUPPORTED_LOCALES = ['en', 'id'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_STORAGE_KEY = 'portfolio_locale_v1';

export function isLocale(value: string | undefined | null): value is Locale {
  return value === 'en' || value === 'id';
}
