import { defineRouting } from 'next-intl/routing';
import { AVAILABLE_LOCALES, FALLBACK_LOCALE } from './locales';

export const routing = defineRouting({
  locales: AVAILABLE_LOCALES as [string, ...string[]],
  defaultLocale: FALLBACK_LOCALE,
  localePrefix: 'always',
  // Slugs differ per language, so the router cannot know a page's translation.
  // Pages publish their own hreflang links (seo/inventory.ts).
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
