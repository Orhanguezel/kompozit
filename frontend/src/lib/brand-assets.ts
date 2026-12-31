/** Versioned public assets: only the shipped legacy artwork is upgraded.
 * Custom media selected in site_settings continues to take precedence.
 */
export const BRAND_ASSET_ROOT = '/brand/moe-2026-09-09';
/** Shown when no icon is configured; carries no customer brand. */
const NEUTRAL_ICON = '/neutral-icon.svg';

const legacyLogos = new Set([
  '/uploads/kompozit/brand/logo.png',
  '/uploads/kompozit/brand/moe_logo_refined_v2.png',
  '/uploads/kompozit/brand/logo-dark.png',
  '/uploads/kompozit/brand/logo-light.png',
  '/uploads/kompozit/brand/kompozit_logo.jpeg',
  '/uploads/kompozit/brand/kompozit_logo.png',
  '/media/logo.png',
  '/media/logo-dark.png',
  '/media/logo-light.png',
]);

function localPath(value: string): string {
  if (value.startsWith('/')) return value.split(/[?#]/)[0] || value;
  try {
    const url = new URL(value);
    return ['karbonkompozit.com.tr', 'www.karbonkompozit.com.tr'].includes(url.hostname)
      ? url.pathname
      : value;
  } catch {
    return value;
  }
}

export function resolveBrandLogo(value: string, locale: string, mode: 'light' | 'dark'): string {
  if (!value) return "";
  if (!legacyLogos.has(localPath(value))) return value;
  const language = locale.toLowerCase().startsWith('tr') ? 'tr' : 'en';
  return `${BRAND_ASSET_ROOT}/logo-1-${language}-${mode}-600.webp`;
}

const legacyIcons = new Set([
  '/uploads/kompozit/brand/favicon-32.png',
  '/uploads/kompozit/brand/apple-touch-icon.png',
  '/media/favicon.ico',
  '/favicon.ico',
  '/icon',
  '/apple-icon',
]);

export function resolveBrandIcon(value: string): string {
  if (!value) return NEUTRAL_ICON;
  if (!legacyIcons.has(localPath(value))) return value;
  return `${BRAND_ASSET_ROOT}/icons/apple-touch-icon.png`;
}

type IconSettings = { favicon?: unknown; appleTouchIcon?: unknown; siteLogo?: unknown; logo?: unknown };

/** Icons come from their own settings; the icon fields of the logo settings are the older place.
 * An icon that is not chosen follows the other one before the neutral icon is used.
 */
export function selectBrandIcons(settings: IconSettings): { favicon: string; apple: string } {
  const pick = (source: unknown, ...keys: string[]): string => {
    if (typeof source === 'string') return source.trim();
    if (!source || typeof source !== 'object') return '';
    const record = source as Record<string, unknown>;
    for (const key of keys) {
      const value = record[key];
      if (typeof value === 'string' && value.trim()) return value.trim();
    }
    return '';
  };
  const favicon =
    pick(settings.favicon, 'url') ||
    pick(settings.siteLogo, 'favicon_url', 'favicon', 'icon_url') ||
    pick(settings.logo, 'favicon_url', 'favicon', 'icon_url');
  const apple =
    pick(settings.appleTouchIcon, 'url') ||
    pick(settings.siteLogo, 'apple_touch_icon_url', 'apple_touch_icon') ||
    pick(settings.logo, 'apple_touch_icon_url', 'apple_touch_icon');
  return { favicon: resolveBrandIcon(favicon || apple), apple: resolveBrandIcon(apple || favicon) };
}
