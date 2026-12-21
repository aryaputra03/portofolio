import { createContext } from 'react';
import type en from '@/lib/i18n/locales/en.json';
import type { Locale } from '@/lib/i18n/types';

export type Dictionary = typeof en;

export type TranslationVars = Record<string, string | number>;

export interface LocaleContextValue {
  locale: Locale;
  dictionary: Dictionary;
  t: (key: string, vars?: TranslationVars) => string;
  switchLocale: (next: Locale) => void;
  localizedPath: (path: string) => string;
}

export const LocaleContext = createContext<LocaleContextValue | null>(null);
