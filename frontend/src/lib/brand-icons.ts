import 'server-only';

import { fetchSetting } from '@/i18n/server';
import { selectBrandIcons } from '@/lib/brand-assets';

export async function fetchBrandIcons(locale: string): Promise<{ favicon: string; apple: string }> {
  const [favicon, appleTouchIcon, siteLogo, logo] = await Promise.all([
    fetchSetting('site_favicon', locale),
    fetchSetting('site_apple_touch_icon', locale),
    fetchSetting('site_logo', locale),
    fetchSetting('logo', locale),
  ]);
  return selectBrandIcons({
    favicon: favicon?.value,
    appleTouchIcon: appleTouchIcon?.value,
    siteLogo: siteLogo?.value,
    logo: logo?.value,
  });
}
