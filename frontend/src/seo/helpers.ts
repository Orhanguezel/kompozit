import { BRAND_ASSET_ROOT } from '@/lib/brand-assets';
import { measuredMedia } from '@/lib/measured-media';
import { APP_NAME } from '@/lib/brand-name';
import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/utils';
import { AVAILABLE_LOCALES, FALLBACK_LOCALE } from '@/i18n/locales';

const DEFAULT_SITE_NAME = APP_NAME;
const DEFAULT_TITLE_SUFFIX = APP_NAME;
const DEFAULT_AUTHOR_NAME = APP_NAME;
const DEFAULT_PUBLISHER_NAME = APP_NAME;
const TITLE_SEPARATOR = ' - ';
const TITLE_PIXEL_LIMIT = 560;
const TITLE_LENGTH_LIMIT = 64;

export function stripTrailingSlash(s: string): string {
  return s.endsWith('/') ? s.slice(0, -1) : s;
}

export function normLocaleShort(raw: string | undefined | null): string {
  if (raw == null || typeof raw !== 'string') return '';
  return raw.split(/[_-]/)[0]?.toLowerCase() ?? '';
}

export function siteUrlBase(): string {
  return stripTrailingSlash(
    process.env.NEXT_PUBLIC_SITE_URL || SITE_URL,
  );
}

export function absoluteUrl(path: string): string {
  const base = siteUrlBase();
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${base}${p}`;
}

export function localizedPath(
  locale: string,
  pathname: string,
): string {
  const shortLocale = normLocaleShort(locale);
  const p = pathname.startsWith('/') ? pathname : `/${pathname}`;

  // Prevent double localization if the path already starts with a valid locale
  const isAlreadyLocalized = AVAILABLE_LOCALES.some(l => p.startsWith(`/${l}/`) || p === `/${l}`);
  if (isAlreadyLocalized) return p;

  const localePrefix = shortLocale || FALLBACK_LOCALE;
  if (p === '/') return `/${localePrefix}`;
  return `/${localePrefix}${p}`;
}

export function localizedUrl(locale: string, pathname: string): string {
  return absoluteUrl(localizedPath(locale, pathname));
}

export function localeAlternates(
  pathname: string,
  locales = AVAILABLE_LOCALES,
  defaultLocale = FALLBACK_LOCALE,
): Record<string, string> {
  const alternates = Object.fromEntries(
    locales.map((locale) => [locale, localizedUrl(locale, pathname)]),
  ) as Record<string, string>;

  alternates['x-default'] = localizedUrl(defaultLocale, pathname);
  return alternates;
}

function absoluteMediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  return absoluteUrl(url);
}

function stripHtml(input: string): string {
  return input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function clipText(input: string, max: number): string {
  if (input.length <= max) return input;
  return `${input.slice(0, max - 3).trimEnd()}...`;
}

function sanitizeSeoTitle(input: string): string {
  return stripHtml(input)
    .replace(/[|<>[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function estimateTitlePixelWidth(input: string): number {
  return Array.from(input).reduce((total, char) => {
    if (char === ' ') return total + 4;
    if (/[A-ZÇĞİÖŞÜ]/.test(char)) return total + 8.5;
    if (/[mwMW]/.test(char)) return total + 9;
    if (/[ilıI1.,:;!]/.test(char)) return total + 3.8;
    return total + 7;
  }, 0);
}

function clipTitleByPixelWidth(input: string, maxPixels = TITLE_PIXEL_LIMIT): string {
  if (estimateTitlePixelWidth(input) <= maxPixels) return input;

  let output = input;
  while (output.length > 12 && estimateTitlePixelWidth(`${output}...`) > maxPixels) {
    output = output.slice(0, -1).trimEnd();
  }

  return `${output}...`;
}

function fitsTitle(input: string): boolean {
  return input.length <= TITLE_LENGTH_LIMIT && estimateTitlePixelWidth(input) <= TITLE_PIXEL_LIMIT;
}

export function buildSeoTitle(title: string, suffix = DEFAULT_TITLE_SUFFIX): string {
  const clean = sanitizeSeoTitle(title);
  if (!clean) return suffix;
  const parts = title.split('|').map(sanitizeSeoTitle).filter(Boolean);
  const brandWord = suffix.split(' ')[0]!.toLowerCase();
  const last = parts.at(-1)!;
  const hasBrand = parts.length > 1 && last.toLowerCase().split(' ')[0] === brandWord;
  const subject = hasBrand ? parts.slice(0, -1) : parts;
  const full = subject.join(TITLE_SEPARATOR);
  const candidates = [
    clean.includes(suffix) ? clean : `${hasBrand ? full : clean}${TITLE_SEPARATOR}${suffix}`,
    full,
    `${subject[0]}${TITLE_SEPARATOR}${suffix}`,
    subject[0]!,
  ];
  // Whole parts are dropped before any word is cut; the brand goes before the subject.
  return candidates.find(fitsTitle) ?? clipTitleByPixelWidth(clipText(subject[0]!, TITLE_LENGTH_LIMIT));
}

export function buildSeoDescription(...parts: Array<string | null | undefined>): string {
  const combined = parts
    .map((part) => (part ? stripHtml(part) : ''))
    .filter(Boolean)
    .join(' ');

  return clipText(combined || DEFAULT_SITE_NAME, 155);
}

export function organizationJsonLd(locale: string, input?: {
  description?: string;
  email?: string;
  telephone?: string;
  address?: string;
  logo?: string;
  sameAs?: string[];
}) {
  return {
    name: DEFAULT_SITE_NAME,
    url: localizedUrl(locale, '/'),
    description: input?.description,
    email: input?.email,
    telephone: input?.telephone,
    address: input?.address,
    logo: input?.logo ? absoluteMediaUrl(input.logo) : absoluteUrl(`${BRAND_ASSET_ROOT}/logo-1-${locale.startsWith('en') ? 'en' : 'tr'}-light-600.webp`),
    sameAs: input?.sameAs,
  };
}

export function buildPageMetadata(input: {
  locale: string;
  pathname: string;
  title: string;
  description: string;
  siteName?: string;
  ogImage?: string | null;
  noIndex?: boolean;
  openGraphType?: 'website' | 'article';
  includeLocaleAlternates?: boolean;
  authorName?: string;
  publisherName?: string;
}): Metadata {
  const siteName = input.siteName || DEFAULT_SITE_NAME;
  const url = localizedUrl(input.locale, input.pathname);
  const imagePath = input.ogImage || `/share-image?${new URLSearchParams({ title: input.title, description: input.description, locale: input.locale })}`;
  const image = absoluteMediaUrl(imagePath);
  const generatedImage = new URL(image!, siteUrlBase()).pathname === '/share-image';
  const dimensions = generatedImage ? { width: 1200, height: 630 } : measuredMedia(image);
  const images = image ? [{ url: image, alt: input.title, ...dimensions }] : undefined;
  const title = buildSeoTitle(input.title);
  const description = buildSeoDescription(input.description);
  const includeLocaleAlternates = input.includeLocaleAlternates ?? true;
  const authorName = input.authorName || DEFAULT_AUTHOR_NAME;
  const publisherName = input.publisherName || DEFAULT_PUBLISHER_NAME;

  return {
    title: { absolute: title },
    description,
    authors: [{ name: authorName }],
    creator: authorName,
    publisher: publisherName,
    alternates: {
      canonical: url,
      ...(includeLocaleAlternates ? { languages: localeAlternates(input.pathname) } : {}),
    },
    openGraph: {
      title,
      description,
      url,
      siteName,
      locale: input.locale,
      type: input.openGraphType || 'website',
      ...(images ? { images } : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(image ? { images: [{ url: image, alt: input.title }] } : {}),
    },
    robots: input.noIndex ? { index: false, follow: true } : { index: true, follow: true, 'max-image-preview': 'large' },
  };
}

export function asStr(v: unknown): string {
  if (typeof v === 'string') return v;
  if (v === null || v === undefined) return '';
  return String(v);
}

export function asObj(v: unknown): Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : {};
}

export function compact<T>(arr: (T | null | undefined | false)[]): T[] {
  return arr.filter(Boolean) as T[];
}
