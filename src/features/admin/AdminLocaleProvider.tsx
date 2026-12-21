import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  LocaleContext,
  type Dictionary,
  type LocaleContextValue,
  type TranslationVars,
} from '@/lib/i18n/context';
import en from '@/lib/i18n/locales/en.json';
import id from '@/lib/i18n/locales/id.json';
import { resolveInitialLocale, writeStoredLocale } from '@/lib/i18n/storage';
import type { Locale } from '@/lib/i18n/types';

const DICTIONARIES: Record<Locale, Dictionary> = { en, id };

function lookupKey(dictionary: Dictionary, key: string): string {
  const parts = key.split('.');
  let current: unknown = dictionary;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return key;
    }
  }
  return typeof current === 'string' ? current : key;
}

function interpolate(template: string, vars?: TranslationVars): string {
  if (!vars) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  );
}

/**
 * State-backed locale provider for `/admin/*` (which intentionally has no URL locale prefix).
 */
export function AdminLocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(resolveInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    writeStoredLocale(locale);
  }, [locale]);

  const dictionary = DICTIONARIES[locale];

  const t = useCallback(
    (key: string, vars?: TranslationVars): string => interpolate(lookupKey(dictionary, key), vars),
    [dictionary],
  );

  const switchLocale = useCallback((next: Locale) => {
    setLocale(next);
    writeStoredLocale(next);
  }, []);

  const localizedPath = useCallback(
    (path: string): string => {
      const normalized = path.startsWith('/') ? path : `/${path}`;
      return normalized === '/' ? `/${locale}` : `/${locale}${normalized}`;
    },
    [locale],
  );

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, dictionary, t, switchLocale, localizedPath }),
    [locale, dictionary, t, switchLocale, localizedPath],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
