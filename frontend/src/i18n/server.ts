import 'server-only';
import { cache } from 'react';
import type { ProductCategoryPreview } from '@/lib/product-categories';
import { getLocaleSettings, API_BASE_URL } from './locale-settings';

type JsonLike = string | number | boolean | null | JsonLike[] | { [key: string]: JsonLike };
type SettingRow = { value: JsonLike } | null;

type TtlEntry = { expiresAt: number; value: unknown };
const SSR_TTL_CACHE = new Map<string, TtlEntry>();
const SSR_INFLIGHT = new Map<string, Promise<unknown>>();
const MAX_SSR_CACHE_ENTRIES = 400;

async function fetchJsonCoalesced<T>(
  url: string,
  revalidateSec: number,
  fallback: T,
): Promise<T> {
  const now = Date.now();
  const cached = SSR_TTL_CACHE.get(url);
  if (cached && cached.expiresAt > now) {
    return cached.value as T;
  }

  const inflight = SSR_INFLIGHT.get(url);
  if (inflight) {
    return (await inflight) as T;
  }

  const ttlMs = Math.max(15, Math.min(revalidateSec, 300)) * 1000;
  const work = (async () => {
    try {
      const res = await fetch(url, { next: { revalidate: revalidateSec } });
      if (!res.ok) return fallback;
      const data = (await res.json()) ?? fallback;
      if (SSR_TTL_CACHE.size >= MAX_SSR_CACHE_ENTRIES) {
        const firstKey = SSR_TTL_CACHE.keys().next().value;
        if (firstKey !== undefined) SSR_TTL_CACHE.delete(firstKey);
      }
      SSR_TTL_CACHE.set(url, { expiresAt: Date.now() + ttlMs, value: data });
      return data;
    } catch {
      return fallback;
    } finally {
      SSR_INFLIGHT.delete(url);
    }
  })();

  SSR_INFLIGHT.set(url, work);
  return (await work) as T;
}

export async function fetchActiveLocales(): Promise<string[]> {
  const { activeLocales } = await getLocaleSettings();
  return activeLocales;
}

export async function getDefaultLocale(): Promise<string> {
  const { defaultLocale } = await getLocaleSettings();
  return defaultLocale;
}

const fetchSettingCached = cache(
  async (key: string, locale: string, revalidate: number): Promise<SettingRow> => {
    const url = `${API_BASE_URL}/site_settings/${encodeURIComponent(key)}?locale=${encodeURIComponent(locale)}&prefix=kompozit__`;
    return fetchJsonCoalesced<SettingRow>(url, revalidate, null);
  },
);

export async function fetchSetting(
  key: string,
  locale: string,
  options?: { revalidate?: number },
): Promise<SettingRow> {
  return fetchSettingCached(key, locale, options?.revalidate ?? 300);
}

export const fetchSliders = cache(async (locale?: string): Promise<Record<string, unknown>[]> => {
  const params = new URLSearchParams();
  if (locale) params.set('locale', locale);
  params.set('is_active', '1');
  const data = await fetchJsonCoalesced<unknown>(`${API_BASE_URL}/sliders?${params}`, 300, []);
  return Array.isArray(data) ? data : (data as any)?.items ?? [];
});

export const fetchMenuItems = cache(async (locale: string): Promise<Record<string, unknown>[]> => {
  const url = `${API_BASE_URL}/menu_items?locale=${encodeURIComponent(locale)}&is_active=1&location=header&nested=1`;
  const data = await fetchJsonCoalesced<unknown>(url, 300, []);
  return Array.isArray(data) ? data : (data as any)?.items ?? [];
});

export const fetchProductCategories = cache(async (locale: string): Promise<Record<string, unknown>[]> => {
  const url = `${API_BASE_URL}/categories?module_key=kompozit&is_active=1&locale=${encodeURIComponent(locale)}`;
  const data = await fetchJsonCoalesced<unknown>(url, 300, []);
  return Array.isArray(data) ? data : (data as any)?.items ?? [];
});

export const fetchActiveProductCategoryPreviews = cache(async (locale: string): Promise<ProductCategoryPreview[]> => {
  const params = new URLSearchParams({
    item_type: 'kompozit',
    is_active: '1',
    locale,
    limit: '200',
    sort: 'order_num',
    order: 'desc',
  });
  const data = await fetchJsonCoalesced<unknown>(`${API_BASE_URL}/products?${params}`, 300, []);
  const products: Array<{ category?: { id?: string; name?: string; slug?: string }; image_url?: string }> =
    Array.isArray(data) ? data : (data as any)?.items ?? [];
  const categories = new Map<string, ProductCategoryPreview>();
  for (const product of products) {
    const slug = String(product.category?.slug ?? '').trim();
    const id = String(product.category?.id ?? '').trim();
    const name = String(product.category?.name ?? '').trim();
    if (!id || !slug || !name) continue;
    const image = String(product.image_url ?? '').trim();
    if (!categories.has(id) || (!categories.get(id)?.image_url && image)) {
      categories.set(id, { id, name, slug, image_url: image });
    }
  }
  return [...categories.values()];
});

export const fetchFooterSections = cache(async (locale: string): Promise<Record<string, unknown>[]> => {
  const url = `${API_BASE_URL}/footer_sections?locale=${encodeURIComponent(locale)}&is_active=1`;
  const data = await fetchJsonCoalesced<unknown>(url, 300, []);
  return Array.isArray(data) ? data : (data as any)?.items ?? [];
});
