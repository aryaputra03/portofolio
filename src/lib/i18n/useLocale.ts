import { useContext } from 'react';
import { LocaleContext, type LocaleContextValue } from '@/lib/i18n/context';

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used inside LocaleProvider');
  }

  return ctx;
}
