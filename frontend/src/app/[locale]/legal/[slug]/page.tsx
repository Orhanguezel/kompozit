import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { API_BASE_URL } from '@/lib/utils';
import { normalizeRichContent } from '@/lib/rich-content';
import { ContentPageHeader } from '@/components/patterns/ContentPageHeader';
import { RichContentDisplay } from '@/components/ui/RichContentDisplay';
import { buildPageMetadata } from '@/seo';

type LegalFallback = {
  title: string;
  description: string;
  content: string;
};

async function fetchLegalPage(slug: string, locale: string) {
  try {
    const res = await fetch(
      `${API_BASE_URL}/custom-pages/by-slug/${encodeURIComponent(slug)}?locale=${locale}`,
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function getLegalFallback(locale: string, slug: string): LegalFallback | null {
  const isEn = locale.startsWith('en');

  if (slug === 'privacy') {
    return {
      title: isEn ? 'Privacy Policy' : 'Gizlilik Politikası',
      description: isEn
        ? 'Overview of how the company handles contact, quotation and technical project data.'
        : 'Şirket ile paylaşılan iletişim, teklif ve teknik proje verilerinin nasıl ele alındığına dair özet bilgi.',
      content: isEn
        ? '<p>The company uses submitted contact and quotation data only to evaluate requests, prepare offers and maintain project communication.</p><p>We do not request unnecessary personal data and we limit access to project files, drawings and technical documents to relevant operational teams.</p><p>For data updates or removal requests, you can contact us via the communication details provided on the contact page.</p>'
        : '<p>Şirket, iletişim ve teklif formları üzerinden iletilen verileri yalnızca talepleri değerlendirmek, teklif hazırlamak ve proje iletişimini sürdürmek amacıyla kullanır.</p><p>Gereksiz kişisel veri talep etmeyiz; proje dosyaları, çizimler ve teknik dokümanlara erişimi ilgili operasyon ekipleriyle sınırlı tutarız.</p><p>Veri güncelleme veya silme talepleri için iletişim sayfasındaki kanallar üzerinden bize ulaşabilirsiniz.</p>',
    };
  }

  if (slug === 'terms') {
    return {
      title: isEn ? 'Terms of Use' : 'Kullanım Koşulları',
      description: isEn
        ? 'General terms for using the company website, technical content and quotation communication channels.'
        : 'Şirket web sitesi, teknik içerikler ve teklif iletişim kanallarının kullanımına dair genel koşullar.',
      content: isEn
        ? '<p>Information published on this website is provided for general technical and commercial guidance. Final product scope, material selection and production conditions are clarified during project review.</p><p>Visuals, technical notes and descriptions on the site do not constitute a final binding offer on their own.</p><p>All quotation and delivery commitments become valid only after mutual confirmation within the commercial process.</p>'
        : '<p>Bu sitede yer alan bilgiler genel teknik ve ticari yönlendirme amacıyla sunulur. Nihai ürün kapsamı, malzeme seçimi ve üretim koşulları proje değerlendirme sürecinde netleştirilir.</p><p>Sitedeki görseller, teknik notlar ve açıklamalar tek başına bağlayıcı nihai teklif niteliğinde değildir.</p><p>Teklif, termin ve teslim kapsamındaki taahhütler ancak ticari süreçte karşılıklı teyit sonrasında geçerli olur.</p>',
    };
  }

  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const page = await fetchLegalPage(slug, locale);
  const fallback = page ? null : getLegalFallback(locale, slug);
  const resolved = page || fallback;
  if (!resolved) return {};
  return buildPageMetadata({
    locale,
    pathname: `/legal/${slug}`,
    title: 'meta_title' in resolved ? resolved.meta_title || resolved.title : resolved.title,
    description:
      'meta_description' in resolved
        ? resolved.meta_description || resolved.description || resolved.title
        : resolved.description,
  });
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const page = await fetchLegalPage(slug, locale);
  const fallback = page ? null : getLegalFallback(locale, slug);
  const resolved = page || fallback;
  if (!resolved) notFound();
  const content = 'content' in resolved ? normalizeRichContent(resolved.content) : '';

  return (
    <div className="relative min-h-screen overflow-hidden bg-(--color-bg) text-(--color-text-primary)">
      <div className="gold-grid-bg pointer-events-none absolute inset-0 opacity-[0.1]" aria-hidden />

      <div className="section-py relative z-10">
        <div className="mx-auto max-w-4xl px-4 lg:px-8">
        <ContentPageHeader
          title={resolved.title}
          description={resolved.description}
        />
        {content && (
          <RichContentDisplay html={content} className="prose prose-theme mt-8 max-w-none" />
        )}
        </div>
      </div>
    </div>
  );
}
