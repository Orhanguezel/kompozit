import { FALLBACK_LOCALE } from '@/i18n/locales';

/** Adds x-default: the default language when that translation exists, otherwise the one that does. */
export function withDefaultAlternate(languages: Record<string, string>): Record<string, string> {
  const fallback = languages[FALLBACK_LOCALE] ?? Object.values(languages)[0];
  return fallback ? { ...languages, 'x-default': fallback } : languages;
}
