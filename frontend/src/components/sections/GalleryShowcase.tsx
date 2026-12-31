import 'server-only';
import Link from 'next/link';
import Image from '@/components/ui/MeasuredImage';
import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/motion/Reveal';
import type { ShowcaseTile } from '@/features/gallery/product-catalog';
import { resolvePublicAssetUrl } from '@/lib/utils';
import { localizedPath } from '@/seo';

/** Izgara kare sayısına göre kurulur; kaydı olmayan boş hücre çizilmez. */
const GRID_BY_COUNT: Record<number, string> = {
  1: '',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
  5: 'sm:grid-cols-2 lg:grid-cols-3',
  6: 'sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2',
};

function tileClass(index: number, count: number): string {
  if (count === 6) return index === 0 || index === 3 ? 'h-[320px] lg:row-span-2 lg:h-[802px]' : 'h-[320px] lg:h-[400px]';
  if (count === 5) return index === 0 ? 'h-[320px] sm:col-span-2 lg:h-[400px]' : 'h-[320px] lg:h-[400px]';
  return 'h-[320px] lg:h-[480px]';
}

export async function GalleryShowcase({ locale, tiles }: { locale: string; tiles: ShowcaseTile[] }) {
  if (tiles.length === 0) return null;
  const t = await getTranslations({ locale, namespace: 'home.gallery' });

  return (
    <section className="section-py bg-[var(--color-bg)] text-[var(--color-text-primary)]" id="gallery">
      <div className="mx-auto mb-16 max-w-[1300px] px-6 text-center lg:px-12">
        <Reveal>
          <span className="section-label-cc">{t('sectionLabel')}</span>
          <h2 className="section-title-cc">{t('title')}</h2>
        </Reveal>
      </div>

      <div className={`industrial-grid-cc ${GRID_BY_COUNT[tiles.length] ?? ''}`}>
        {tiles.map((tile, index) => (
          <Reveal key={tile.key} delay={index * 100} className={`grid-item-cc overflow-hidden ${tileClass(index, tiles.length)}`}>
            <Link href={localizedPath(locale, tile.path)} className="group relative block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-gold)]">
              <Image
                src={resolvePublicAssetUrl(tile.src) ?? tile.src}
                alt={tile.alt}
                fill
                sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                className="object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/90 via-black/65 to-transparent px-6 pb-6 pt-20">
                {tile.category ? (
                  <span className="font-display text-[0.68rem] uppercase tracking-[2px] text-[var(--color-gold)]">{tile.category}</span>
                ) : null}
                <h3 className="mt-1 font-display text-[1.2rem] font-normal uppercase leading-tight tracking-[1px] text-white">{tile.title}</h3>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
