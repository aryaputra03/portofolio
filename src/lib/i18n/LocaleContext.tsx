import { useCallback, useEffect, useMemo, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LocaleContext,
  type Dictionary,
  type LocaleContextValue,
  type TranslationVars,
} from '@/lib/i18n/context';
import en from '@/lib/i18n/locales/en.json';
import id from '@/lib/i18n/locales/id.json';
import { writeStoredLocale } from '@/lib/i18n/storage';
import { isLocale, type Locale } from '@/lib/i18n/types';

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

function replacePathLocale(pathname: string, nextLocale: Locale): string {
  const segments = pathname.split('/');
  if (isLocale(segments[1])) {
    segments[1] = nextLocale;
    return segments.join('/') || `/${nextLocale}`;
  }

  return `/${nextLocale}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
}

export interface LocaleProviderProps {
  locale: Locale;
  children: ReactNode;
}

export function LocaleProvider({ locale, children }: LocaleProviderProps) {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.lang = locale;
    writeStoredLocale(locale);
  }, [locale]);

  const dictionary = DICTIONARIES[locale];

  const t = useCallback(
    (key: string, vars?: TranslationVars): string => interpolate(lookupKey(dictionary, key), vars),
    [dictionary],
  );

  // Swap only the URL locale prefix, keeping query string, hash, and active component state intact (FR-04, D2).
  const switchLocale = useCallback(
    (next: Locale): void => {
      if (next === locale) {
        return;
      }

      writeStoredLocale(next);
      const nextPathname = replacePathLocale(location.pathname, next);
      navigate(`${nextPathname}${location.search}${location.hash}`, { replace: true });
    },
    [locale, location.hash, location.pathname, location.search, navigate],
  );

  const localizedPath = useCallback(
    (path: string): string => {
      const normalized = path.startsWith('/') ? path : `/${path}`;
      return normalized === '/' ? `/${locale}` : `/${locale}${normalized}`;
    },
    [locale],
  );

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dictionary,
      t,
      switchLocale,
      localizedPath,
    }),
    [locale, dictionary, t, switchLocale, localizedPath],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
