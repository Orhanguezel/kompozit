import { APP_NAME } from '@/lib/brand-name';
import { withRouteMetadata, requireLocalizedSlug } from '@/seo/inventory';
import 'server-only';

import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, MessagesSquare, Shield, Zap, Settings, Truck, Phone, MessageCircle } from 'lucide-react';
import { API_BASE_URL, resolvePublicAssetUrl } from '@/lib/utils';
import { JsonLd, buildOrganizationSchemaItems, buildPageMetadata, jsonld, localizedPath, localizedUrl } from '@/seo';
import { BrandCtaPanel } from '@/components/patterns/BrandCtaPanel';
import { TechnicalSpecs } from '@/components/patterns/TechnicalSpecs';
import { ProductGallery } from '@/components/products/ProductGallery';
import { visibleFaqEntries } from '@/features/products/faq';
import { productGallery } from '@/features/products/gallery';
import { fetchRelatedContent } from '@/lib/related-content';
import { fetchParsedContactInfo } from '@/lib/contact-info';
import { whatsappLink } from '@/lib/whatsapp';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { ProductDescription } from '@/components/products/ProductDescription';
import { FaqAccordion } from '@/components/ui/FaqAccordion';
import { RelatedLinks } from '@/components/seo/RelatedLinks';
import { buildMediaAlt } from '@/lib/media-seo';
import { Reveal } from '@/components/motion/Reveal';
import { fetchProductsB2bContent } from '@/features/site-settings/products-b2b';
import { productFaqData } from '@/seo/faq-data';
import { QuickQuoteForm } from '@/components/products/QuickQuoteForm';

async function fetchProduct(slug: string, locale: string) {
  try {
    const res = await fetch(
      `${API_BASE_URL}/products/by-slug/${encodeURIComponent(slug)}?locale=${locale}&item_type=kompozit&include_image_alts=1`,
      { next: { revalidate: 300 } },
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function buildMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  await requireLocalizedSlug('products', slug, locale);
  const product = await fetchProduct(slug, locale);
  if (!product) return {};
  const ogImg =
    product.image_url != null && String(product.image_url).trim()
      ? (resolvePublicAssetUrl(product.image_url) ?? product.image_url)
      : undefined;
  return buildPageMetadata({
    locale,
    pathname: `/products/${slug}`,
    title:
      product.meta_title ||
      (locale.startsWith('en')
        ? `${product.title} - Composite Part Details and Quote`
        : `${product.title} - Kompozit Parça Detayı ve Teklif`),
    description:
      product.meta_description ||
      (locale.startsWith('en')
        ? `Review ${product.title} for composite applications, including technical scope, production fit and project-specific quotation details.`
        : `${product.title} için teknik kapsam, üretim uygunluğu ve proje bazlı teklif detaylarını inceleyin.`),
    ogImage: ogImg,
    includeLocaleAlternates: false,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  await requireLocalizedSlug('products', slug, locale);
  const t = await getTranslations({ locale });
  const tProd = await getTranslations({ locale, namespace: 'products' });
  const product = await fetchProduct(slug, locale);
  if (!product) notFound();
  const [related, b2bContent, contactInfo] = await Promise.all([
    fetchRelatedContent(product, slug, locale),
    fetchProductsB2bContent(locale),
    fetchParsedContactInfo(locale),
  ]);
  const localeKey = locale.startsWith('en') ? 'en' : 'tr';
  const phoneDigits = String(contactInfo?.phone ?? '').replace(/[^\d+]/g, '');
  const phoneHref = phoneDigits ? `tel:${phoneDigits}` : null;
  const whatsappHref = whatsappLink({
    phone: contactInfo.whatsapp,
    enabled: contactInfo.whatsappEnabled,
    message: `${product.title} — ${contactInfo.whatsappMessage.trim() || tProd('quickQuote.whatsappMessage')}`,
  });
  const faqEntries = visibleFaqEntries(productFaqData[slug]?.[localeKey] ?? [], product.description);
  const breadcrumbs = [
    { label: t('nav.home'), href: localizedPath(locale, '/') },
    { label: t('nav.products'), href: localizedPath(locale, '/products') },
    { label: product.title },
  ];
  const heroImage =
    product.image_url != null && String(product.image_url).trim()
      ? (resolvePublicAssetUrl(product.image_url) ?? product.image_url)
      : undefined;
  const mediaAlt = buildMediaAlt({
    locale,
    kind: 'product',
    title: product.title,
    alt: product.alt,
    caption: product.caption,
    description: product.description,
  });
  const galleryImages = productGallery(product, mediaAlt).map(({ src, alt }) => ({
    src: resolvePublicAssetUrl(src) ?? src,
    alt,
  }));
  const schemaItems = [
    ...buildOrganizationSchemaItems(locale, {
      description: typeof product.description === 'string' ? product.description : undefined,
      contact: contactInfo,
      pagePath: `/products/${slug}`,
    }),
    jsonld.product({
      name: product.title,
      description: product.description,
      image: heroImage,
      url: localizedUrl(locale, `/products/${slug}`),
      brand: APP_NAME,
      manufacturer: APP_NAME,
      category: product.category?.name || (localeKey === 'en' ? 'Composite parts' : 'Kompozit parçalar'),
      sku: product.product_code || product.sku,
    }),
    jsonld.breadcrumb(
      breadcrumbs.map((item) => ({
        name: item.label,
        url: item.href ? localizedUrl(locale, item.href.replace(`/${locale}`, '') || '/') : localizedUrl(locale, `/products/${slug}`),
      })),
    ),
    ...(faqEntries.length > 0
      ? [
          jsonld.faqPage({
            url: localizedUrl(locale, `/products/${slug}`),
            mainEntity: faqEntries,
          }),
        ]
      : []),
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--color-bg)] text-[var(--color-text-primary)]">
      <div className="gold-grid-bg pointer-events-none absolute inset-0 opacity-[0.18] dark:opacity-[0.35]" aria-hidden />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,var(--color-bg)_0%,color-mix(in_srgb,var(--color-bg-secondary)_55%,var(--color-bg))_45%,var(--color-bg)_100%)] opacity-90" aria-hidden />

      <div className="section-py relative z-10">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <JsonLd
            data={jsonld.graph(schemaItems)}
          />
          <Breadcrumbs
            items={breadcrumbs}
            className="mb-8"
            olClassName="text-[var(--color-text-secondary)] [&_a:hover]:text-[var(--color-gold)] [&_span.font-medium]:text-[var(--color-text-primary)]"
          />

          <div className="grid gap-8 lg:grid-cols-[1fr_minmax(0,34rem)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-10 xl:gap-x-20">
            {/* One heading for every width. On phones it comes first, with the ways to ask for a quote. */}
            <header className="space-y-4 lg:col-start-2 lg:row-start-1 lg:space-y-6">
              <div className="hidden items-center gap-3 lg:flex">
                <div className="h-[2px] w-8 rounded-full bg-[var(--color-gold)]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-[var(--color-gold)]">
                  {tProd('detailEyebrow')}
                </span>
              </div>
              <h1 className="text-balance font-[var(--font-display)] text-3xl font-normal tracking-tight text-[var(--color-text-primary)] lg:text-6xl">
                {product.title}
              </h1>
              <div className="space-y-4 lg:hidden">
                <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">{tProd('quickQuote.valueLine')}</p>
                <div className="grid grid-cols-3 gap-2">
                  <a href="#hizli-teklif" className="btn-primary col-span-3 inline-flex items-center justify-center gap-2 rounded-sm px-4 py-3.5 text-sm font-bold">
                    {tProd('quickQuote.cta')}
                    <ArrowRight className="size-4" />
                  </a>
                  {whatsappHref ? (
                    <a href={whatsappHref} className="col-span-2 inline-flex items-center justify-center gap-2 rounded-sm border border-[var(--color-border)] px-3 py-3 text-sm font-semibold text-[var(--color-text-primary)]">
                      <MessageCircle className="size-4 text-[var(--color-gold)]" />
                      {tProd('quickQuote.whatsapp')}
                    </a>
                  ) : null}
                  {phoneHref ? (
                    <a href={phoneHref} className={`${whatsappHref ? '' : 'col-span-3 '}inline-flex items-center justify-center gap-2 rounded-sm border border-[var(--color-border)] px-3 py-3 text-sm font-semibold text-[var(--color-text-primary)]`}>
                      <Phone className="size-4 text-[var(--color-gold)]" />
                      {tProd('quickQuote.call')}
                    </a>
                  ) : null}
                </div>
              </div>
              {product.tags?.length > 0 && (
                <div className="hidden flex-wrap gap-2 pt-2 lg:flex">
                  {product.tags.map((tag: string) => (
                    <span
                      key={tag}
                      className="border border-[color-mix(in_srgb,var(--color-gold)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-gold)_6%,transparent)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[var(--color-gold)] backdrop-blur-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </header>

            {/* Product Image Stage */}
            <div className="relative lg:col-start-1 lg:row-span-2 lg:row-start-1">
              <div className="sticky top-28">
                <ProductGallery images={galleryImages} />
              </div>
            </div>

            {/* Product Info */}
            <div className="mt-4 space-y-10 lg:col-start-2 lg:row-start-2 lg:mt-0">
              {product.specs_json && (
                <div className="border-t border-[color-mix(in_srgb,var(--color-gold)_10%,transparent)] pt-10">
                  <TechnicalSpecs
                    title={tProd('specs')}
                    specs={
                      typeof product.specs_json === 'string'
                        ? JSON.parse(product.specs_json)
                        : product.specs_json
                    }
                  />
                </div>
              )}

              <div className="rounded-sm border border-[color-mix(in_srgb,var(--color-gold)_12%,transparent)] bg-[color-mix(in_srgb,var(--color-bg-secondary)_85%,transparent)] p-6">
                <div className="max-w-xl space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--color-gold)]">
                    {b2bContent.detailEyebrow}
                  </p>
                  <p className="text-base font-bold tracking-tight text-[var(--color-text-primary)]">
                    {b2bContent.detailTitle}
                  </p>
                  <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {b2bContent.detailBody}
                  </p>
                </div>
                <Link
                  href={`${localizedPath(locale, '/contact')}?product=${encodeURIComponent(product.title)}`}
                  className="mt-5 inline-flex flex-shrink-0 items-center gap-2 rounded-sm border border-[color-mix(in_srgb,var(--color-gold)_25%,transparent)] bg-[color-mix(in_srgb,var(--color-gold)_8%,transparent)] px-5 py-3 text-sm font-bold text-[var(--color-text-primary)] transition-all hover:border-[var(--color-gold)] hover:bg-[color-mix(in_srgb,var(--color-gold)_14%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)]"
                >
                  <MessagesSquare className="size-4 text-[var(--color-gold)]" />
                  {b2bContent.talkToEngineering}
                  <ArrowRight className="size-4 opacity-60" />
                </Link>
              </div>

              <div className="border-t border-[color-mix(in_srgb,var(--color-gold)_10%,transparent)] pt-10">
                 <BrandCtaPanel
                  title={b2bContent.requestQuote}
                  description={t('common.offerCtaDescription')}
                  action={(
                    <Link
                      href="#hizli-teklif"
                      className="btn-primary shimmer-btn glow-hover inline-flex items-center gap-3 rounded-sm px-10 py-5 text-sm font-bold shadow-xl shadow-black/10 transition-all active:scale-95 dark:shadow-black/30"
                    >
                      {t('nav.offer')}
                      <ArrowRight className="size-5" />
                    </Link>
                  )}
                />
              </div>
            </div>
          </div>

          <div className="mt-12 lg:mt-16">
            <QuickQuoteForm
              locale={locale}
              productTitle={product.title}
              productSlug={slug}
              labels={{
                title: tProd('quickQuote.title'),
                description: tProd('quickQuote.description'),
                name: tProd('quickQuote.name'),
                phone: tProd('quickQuote.phone'),
                email: tProd('quickQuote.email'),
                message: tProd('quickQuote.message'),
                messagePlaceholder: tProd('quickQuote.messagePlaceholder'),
                consent: tProd('quickQuote.consent'),
                privacy: tProd('quickQuote.privacy'),
                submit: tProd('quickQuote.submit'),
                sending: tProd('quickQuote.sending'),
                success: tProd('quickQuote.success'),
                error: tProd('quickQuote.error'),
                response: tProd('quickQuote.response'),
              }}
            />
          </div>

          {product.description && (
            <section className="mt-16 border-t border-(--color-border) pt-12 lg:mt-20" aria-labelledby="product-technical-scope">
              <h2 id="product-technical-scope" className="mb-10 text-xs font-bold uppercase tracking-[0.25em] text-(--color-gold)">
                {tProd('technicalScope')}
              </h2>
              <ProductDescription html={product.description} />
            </section>
          )}

          {faqEntries.length > 0 && (
            <section className="mt-16 border-t border-(--color-border) pt-12 lg:mt-20" aria-labelledby="product-faq">
              <h2 id="product-faq" className="mb-8 text-2xl font-semibold sm:text-3xl">
                {tProd('faqTitle')}
              </h2>
              <FaqAccordion items={faqEntries} />
            </section>
          )}

          {/* B2B Trust Grid */}
          <div className="mt-24 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
             {[
               { icon: <Shield className="size-6 text-[var(--color-gold)]" />, key: 'reliability', content: b2bContent.reliability },
               { icon: <Settings className="size-6 text-[var(--color-gold)]" />, key: 'engineering', content: b2bContent.engineering },
               { icon: <Zap className="size-6 text-[var(--color-gold)]" />, key: 'speed', content: b2bContent.speed },
               { icon: <Truck className="size-6 text-[var(--color-gold)]" />, key: 'logistics', content: b2bContent.logistics }
             ].map((feature, index) => (
               <Reveal key={feature.key} delay={index * 100}>
                 <div className="flex h-full flex-col items-center border border-[color-mix(in_srgb,var(--color-gold)_10%,transparent)] bg-[var(--color-bg-secondary)] p-8 text-center transition-all group hover:border-[color-mix(in_srgb,var(--color-gold)_22%,transparent)]">
                    <div className="mb-6 flex size-14 items-center justify-center rounded-sm border border-[color-mix(in_srgb,var(--color-gold)_15%,transparent)] bg-[color-mix(in_srgb,var(--color-gold)_6%,transparent)] transition-all duration-500 group-hover:bg-[color-mix(in_srgb,var(--color-gold)_14%,transparent)]">
                       {feature.icon}
                    </div>
                    <h4 className="mb-3 text-sm font-bold uppercase tracking-widest text-[var(--color-text-primary)]">
                       {feature.content.title}
                    </h4>
                    <p className="text-xs leading-relaxed text-[var(--color-text-secondary)] opacity-80">
                       {feature.content.desc}
                    </p>
                 </div>
               </Reveal>
             ))}
          </div>

          <div className="mt-24 grid gap-8 lg:grid-cols-3">
             <Reveal delay={100}>
               <div className="h-full border border-[color-mix(in_srgb,var(--color-gold)_10%,transparent)] bg-[var(--color-bg-secondary)] p-8">
                  <RelatedLinks
                    title={t('common.relatedProducts')}
                    hrefBase={localizedPath(locale, '/products')}
                    items={related.products}
                  />
               </div>
             </Reveal>
             <Reveal delay={200}>
               <div className="h-full border border-[color-mix(in_srgb,var(--color-gold)_10%,transparent)] bg-[var(--color-bg-secondary)] p-8">
                  <RelatedLinks
                    title={t('common.relatedGallery')}
                    hrefBase={localizedPath(locale, '/gallery')}
                    items={related.galleries}
                  />
               </div>
             </Reveal>
             <Reveal delay={300}>
               <div className="h-full border border-[color-mix(in_srgb,var(--color-gold)_10%,transparent)] bg-[var(--color-bg-secondary)] p-8">
                  <RelatedLinks
                    title={t('common.relatedArticles')}
                    hrefBase={localizedPath(locale, '/blog')}
                    items={related.blogPosts}
                  />
               </div>
             </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  return withRouteMetadata(await buildMetadata({ params }), locale, `/products/${slug}`);
}
