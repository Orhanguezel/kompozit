import { APP_NAME } from '@/lib/brand-name';
import type { MetadataRoute } from 'next';
import { fetchBrandIcons } from '@/lib/brand-icons';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { favicon } = await fetchBrandIcons("tr");
  return {
    name: APP_NAME,
    short_name: APP_NAME,
    description: 'Industrial solutions in carbon fiber, FRP and fiberglass composite manufacturing.',
    start_url: '/tr',
    display: 'standalone',
    background_color: '#111820',
    theme_color: '#111820',
    icons: [{ src: favicon, sizes: "any" }],
  };
}
