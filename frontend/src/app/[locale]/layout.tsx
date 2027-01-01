import { APP_NAME, resolveBrandName } from '@/lib/brand-name';
import 'server-only';

import type { CSSProperties, ReactNode } from 'react';
import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';

import { notFound } from 'next/navigation';
import { hasLocale } from '@/i18n/locales';
import { siteVerification } from '@/seo/verification';
import { getLocaleSettings } from '@/i18n/locale-settings';
import {
  fetchActiveProductCategoryPreviews,
  fetchSetting,
  fetchMenuItems,
  fetchFooterSections,
  fetchProductCategories,
} from '@/i18n/server';
import { getTranslations } from 'next-intl/server';
import { siteUrlBase, asStr, asObj, localeAlternates, localizedUrl } from '@/seo';
import { resolvePublicAssetUrl } from '@/lib/utils';
import { resolveBrandLogo } from '@/lib/brand-assets';
import { fetchBrandIcons } from '@/lib/brand-icons';
import { ensureFooterSections, ensureMenuItems } from '@/lib/navigation-fallback';
import { buildFooterSocialNavFromSetting } from '@/lib/footer-social';
import { fetchParsedContactInfo } from '@/lib/contact-info';
import { resolvePopulatedProductCategories } from '@/lib/product-categories';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ClientShell } from '@/components/layout/ClientShell';
import { THEME_INTENT, THEME_TEMPLATE } from '@/theme/templates';
import { ThemeBootScript } from '@/scripts/theme-boot';
import { DeferredToaster } from '@/components/layout/DeferredToaster';
import { JsonLd, jsonld } from '@/seo';
import { fetchSoleGallerySlug, pointGalleryLinks } from '@/features/gallery/sole-gallery';

function readSettingValue(input: unknown): Record<string, unknown> {
  const raw = (input as { value?: unknown } | null)?.value;
  return asObj(raw);
}

function pickFirstString(...values: unknown[]): string {
  for (const value of values) {
    const normalized = asStr(value).trim();
    if (normalized) return normalized;
  }

  return '';
}

function pickSettingUrl(input: unknown): string {
  const value = readSettingValue(input);
  return pickFirstString(value.url, value.image_url, value.logo_url, value.logo_light_url, value.logo_dark_url);
}

const bebasNeue = { variable: 'font-display' };
const cormorant = { variable: 'font-serif' };
const dmSans = { variable: 'font-sans' };

export async function generateStaticParams() {
  const { activeLocales } = await getLocaleSettings();
  return activeLocales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const siteUrl = siteUrlBase();

  const [seo, siteMetaDefault, siteLogo, legacyLogo, siteOgDefaultImage, brandIcons] = await Promise.all([
    fetchSetting('seo', locale),
    fetchSetting('site_meta_default', locale),
    fetchSetting('site_logo', locale),
    fetchSetting('logo', locale),
    fetchSetting('site_og_default_image', locale),
    fetchBrandIcons(locale),
  ]);

  const t = await getTranslations({ locale, namespace: 'seo' });
  const val = readSettingValue(seo);
  const metaVal = readSettingValue(siteMetaDefault);
  const logoValue = { ...readSettingValue(legacyLogo), ...readSettingValue(siteLogo) };
  const ogValue = readSettingValue(siteOgDefaultImage);
  const openGraphValue = asObj(val.open_graph);
  const twitterValue = asObj(val.twitter);
  const robotsValue = asObj(val.robots);
  const ogImages = Array.isArray(openGraphValue.images)
    ? openGraphValue.images.map((item) => asStr(item).trim()).filter(Boolean)
    : [];

  const siteName = pickFirstString(val.site_name, logoValue.logo_alt, APP_NAME);
  const title = pickFirstString(metaVal.title, val.site_title, val.title_default, t('defaultTitle'));
  const description = pickFirstString(
    metaVal.description,
    val.site_description,
    val.description,
    t('defaultDescription'),
  );
  const titleTemplate = pickFirstString(val.title_template) || `%s | ${siteName}`;
  const ogImageRaw = pickFirstString(ogImages[0], val.og_image, ogValue.url, ogValue.image_url);
  const ogImage = ogImageRaw
    ? (resolvePublicAssetUrl(ogImageRaw) ?? ogImageRaw)
    : undefined;
  const robotsNoIndex = robotsValue.noindex === true;
  const robotsIndex = robotsValue.index !== false && !robotsNoIndex;
  const robotsFollow = robotsValue.follow !== false;

  return {
    title: { default: title, template: titleTemplate },
    description,
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: localizedUrl(locale, '/'),
      languages: localeAlternates('/'),
    },
    manifest: '/manifest.webmanifest',
    icons: {
      icon: [{ url: resolvePublicAssetUrl(brandIcons.favicon) || brandIcons.favicon }],
      apple: [{ url: resolvePublicAssetUrl(brandIcons.apple) || brandIcons.apple, sizes: '180x180' }],
    },
    openGraph: {
      type: pickFirstString(openGraphValue.type, val.og_type, 'website') as 'website',
      title,
      description,
      siteName,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
    twitter: {
      card: (pickFirstString(twitterValue.card) || (ogImage ? 'summary_large_image' : 'summary')) as
        | 'summary'
        | 'summary_large_image',
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
    robots: { index: robotsIndex, follow: robotsFollow, 'max-image-preview': 'large' },
    verification: siteVerification(val.site_verification),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // Dotted addresses (/old-file.txt) skip the proxy and arrive here as a locale; they must not render the home page.
  if (!hasLocale(locale)) notFound();
  setRequestLocale(locale);
  const { activeLocales } = await getLocaleSettings();
  const messages = await getMessages({ locale });
  const navT = await getTranslations({ locale, namespace: 'nav' });
  const footerT = await getTranslations({ locale, namespace: 'footer' });

  const [
    menuItems,
    footerSections,
    siteLogoSetting,
    siteLogoDarkSetting,
    siteLogoLightSetting,
    legacyLogoSetting,
    brandingSetting,
    socialsSetting,
    companyProfileSetting,
    contactInfo,
    productCategories,
    activeProductCategoryPreviews,
    footerContentSetting,
  ] =
    await Promise.all([
      fetchMenuItems(locale),
      fetchFooterSections(locale),
      fetchSetting('site_logo', locale, { revalidate: 60 }),
      fetchSetting('site_logo_dark', locale, { revalidate: 60 }),
      fetchSetting('site_logo_light', locale, { revalidate: 60 }),
      fetchSetting('logo', locale, { revalidate: 60 }),
      fetchSetting('branding', '*'),
      fetchSetting('socials', '*'),
      fetchSetting('company_profile', locale),
      fetchParsedContactInfo(locale),
      fetchProductCategories(locale),
      fetchActiveProductCategoryPreviews(locale),
      fetchSetting('footer_content', locale),
    ]);

  const logoValue = { ...readSettingValue(legacyLogoSetting), ...readSettingValue(siteLogoSetting) };
  const branding = readSettingValue(brandingSetting);
  const brandingVars = {
    ...(branding.primary_color ? { '--color-gold': branding.primary_color as string } : {}),
    ...(branding.accent_color ? { '--color-gold-bright': branding.accent_color as string } : {}),
    ...(branding.dark_color ? { '--color-carbon': branding.dark_color as string } : {}),
    ...(branding.graphite_color ? { '--color-graphite': branding.graphite_color as string } : {}),
    ...(branding.steel_color ? { '--color-steel': branding.steel_color as string } : {}),
    ...(branding.silver_color ? { '--color-silver': branding.silver_color as string } : {}),
    ...(branding.cream_color ? { '--color-cream': branding.cream_color as string } : {}),
  } as CSSProperties;
  const defaultLogoRaw = pickFirstString(pickSettingUrl(siteLogoSetting), logoValue.logo_url, logoValue.url);
  const darkLogoRaw = pickFirstString(pickSettingUrl(siteLogoDarkSetting), logoValue.logo_dark_url, defaultLogoRaw);
  const lightLogoRaw = pickFirstString(pickSettingUrl(siteLogoLightSetting), logoValue.logo_light_url, defaultLogoRaw);
  const logoAlt = pickFirstString(logoValue.alt, logoValue.logo_alt, branding.brand_name, APP_NAME);
  const logoConfigs = {
    default: resolveBrandLogo(resolvePublicAssetUrl(defaultLogoRaw) ?? defaultLogoRaw, locale, 'light'),
    dark: resolveBrandLogo(resolvePublicAssetUrl(darkLogoRaw) ?? darkLogoRaw, locale, 'dark'),
    light: resolveBrandLogo(resolvePublicAssetUrl(lightLogoRaw) ?? lightLogoRaw, locale, 'light'),
    alt: logoAlt,
  };
  const populatedProductCategories = resolvePopulatedProductCategories(productCategories, activeProductCategoryPreviews);
  const soleGallery = await fetchSoleGallerySlug(locale);
  const stableMenuItems = pointGalleryLinks(ensureMenuItems(menuItems, locale, navT, populatedProductCategories), locale, soleGallery);
  const stableFooterSections = pointGalleryLinks(ensureFooterSections(footerSections, locale, navT, footerT), locale, soleGallery);
  const footerSocialNav = buildFooterSocialNavFromSetting(readSettingValue(socialsSetting));
  const companyProfile = readSettingValue(companyProfileSetting);
  const footerContactInfo = {
    ...contactInfo,
    companyName: contactInfo.companyName || asStr(companyProfile.company_name),
  };
  const footerContent = readSettingValue(footerContentSetting);
  const siteUrl = siteUrlBase();
  const orgLogoRaw = pickFirstString(logoConfigs.default, logoConfigs.dark, logoConfigs.light);
  const orgLogoUrl = orgLogoRaw
    ? (/^https?:\/\//i.test(orgLogoRaw) ? orgLogoRaw : `${siteUrl}${orgLogoRaw.startsWith('/') ? orgLogoRaw : `/${orgLogoRaw}`}`)
    : `${siteUrl}/brand/moe-2026-09-09/logo-1-${locale.startsWith('en') ? 'en' : 'tr'}-light-600.webp`;
  const sameAs = Object.values(readSettingValue(socialsSetting))
    .filter((value): value is string => typeof value === 'string' && /^https?:\/\//i.test(value));
  const orgGraph = jsonld.graph([
    jsonld.org({
      '@id': `${siteUrl}#/schema/organization`,
      name: resolveBrandName(branding.brand_name, companyProfile.company_name, logoAlt),
      url: siteUrl,
      logo: orgLogoUrl,
      description:
        'Karbon fiber, CTP / FRP ve hibrit kompozit ürün üretimi yapan bağımsız endüstriyel kompozit üreticisi.',
      email: asStr(contactInfo.email) || undefined,
      telephone: asStr(contactInfo.phone) || undefined,
      address: asStr(contactInfo.address) || undefined,
      sameAs,
      knowsAbout: [
        'Karbon fiber',
        'CTP tank',
        'FRP boru',
        'Pultruzyon profil',
        'Kompozit malzeme',
      ],
    }),
    jsonld.website({
      name: resolveBrandName(branding.brand_name, companyProfile.company_name, logoAlt),
      url: siteUrl,
      description: 'Endüstriyel kompozit üretim ve B2B proje çözümleri.',
      publisher: { '@id': `${siteUrl}#/schema/organization` },
      inLanguage: ['tr', 'en'],
    }),
  ]);

  return (
    <html
      lang={locale}
      className={`${bebasNeue.variable} ${cormorant.variable} ${dmSans.variable}`}
      data-theme-template={THEME_TEMPLATE}
      data-theme-intent={THEME_INTENT}
      data-theme-mode="dark"
      data-theme-preset="default"
      style={brandingVars}
      suppressHydrationWarning
    >
      <head>
        {/* preconnect yok: butun gorseller ayni origin'den (/uploads, /media, /_next/image)
            geliyor. Kullanilmayan origin hint'i tarayiciya bos baglanti actiriyordu. */}
        <ThemeBootScript />
        <JsonLd data={orgGraph} />
      </head>
      <body
        className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)] antialiased"
        data-theme-mode="dark"
        suppressHydrationWarning
      >
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Header
            menuItems={stableMenuItems}
            logo={logoConfigs}
            locale={locale}
            activeLocales={activeLocales}
            contactInfo={contactInfo}
          />
          <main className="flex-1 pt-[5.5rem] lg:pt-24">{children}</main>
          <Footer
            sections={stableFooterSections}
            locale={locale}
            logo={logoConfigs}
            socialNav={footerSocialNav}
            contactInfo={footerContactInfo}
            footerContent={footerContent}
          />
          <ClientShell whatsapp={{
            phone: contactInfo.whatsapp,
            enabled: contactInfo.whatsappEnabled,
            message: contactInfo.whatsappMessage,
          }} />
          <DeferredToaster />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
