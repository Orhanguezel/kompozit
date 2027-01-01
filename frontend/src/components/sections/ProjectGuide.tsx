import Link from 'next/link';
import { ArrowRight, CalendarClock, ClipboardCheck, Ruler, Thermometer } from 'lucide-react';
import { localizedPath } from '@/seo/helpers';
import { galleryPath } from '@/features/gallery/sole-gallery';

const ROW_ICONS = [Ruler, CalendarClock, Thermometer, ClipboardCheck];

/** Project inputs, not measured material properties or certification claims. */
export async function ProjectGuide({ locale }: { locale: string }) {
  const en = locale.startsWith('en');
  const gallery = await galleryPath(locale);
  const rows = en ? [
    ['Dimensions and interfaces', 'mm', 'Drawing revision, wall thickness and mounting points'],
    ['Quantity and delivery', 'pieces / date', 'Prototype quantity, production batches and target delivery'],
    ['Service conditions', '°C / environment', 'Operating temperature, outdoor exposure and chemical contact'],
    ['Acceptance criteria', 'drawing / test method', 'Dimensional tolerances, surface requirements and requested inspection reports'],
  ] : [
    ['Ölçüler ve bağlantılar', 'mm', 'Çizim revizyonu, cidar kalınlığı ve montaj noktaları'],
    ['Adet ve teslimat', 'adet / tarih', 'Numune adedi, seri üretim partileri ve hedef teslim tarihi'],
    ['Çalışma koşulları', '°C / ortam', 'Çalışma sıcaklığı, dış ortam ve kimyasal temas bilgisi'],
    ['Kabul kriterleri', 'çizim / test yöntemi', 'Ölçü toleransları, yüzey beklentisi ve talep edilen kontrol raporları'],
  ];
  const links = en ? [
    ['/products', 'Explore the product catalogue', 'Review product groups and application areas before sending a request.'],
    [gallery, 'Explore the production gallery', 'View available product and process photographs.'],
    ['/references', 'References and cooperation', 'Review the published reference information.'],
    ['/blog', 'Read the technical guides', 'Explore material selection and composite production topics.'],
  ] : [
    ['/products', 'Ürün kataloğunu inceleyin', 'Talep göndermeden önce ürün gruplarını ve uygulama alanlarını görün.'],
    [gallery, 'Üretim galerisini inceleyin', 'Yayımlanan ürün ve süreç fotoğraflarına göz atın.'],
    ['/references', 'Referanslar ve iş birliği', 'Yayımlanmış referans bilgilerini değerlendirin.'],
    ['/blog', 'Teknik rehberleri okuyun', 'Malzeme seçimi ve kompozit üretimi hakkında bilgi edinin.'],
  ];
  const text = en ? {
    label: 'Before quoting',
    title: 'Prepare your composite project brief',
    intro: 'For carbon fiber, FRP and fiberglass parts, share these inputs with your quotation request. Final material properties and acceptance limits depend on the agreed design and testing.',
    cta: 'Send your project requirements',
    note: 'Any required certificate or test report should be confirmed for the specific product and scope before ordering.',
  } : {
    label: 'Teklif öncesi',
    title: 'Kompozit projeniz için teknik hazırlık',
    intro: 'Karbon fiber, CTP ve cam elyaf parçalarda teklif talebinizle birlikte şu bilgileri paylaşın. Nihai malzeme özellikleri ve kabul sınırları, mutabık kalınan tasarım ve testlere bağlıdır.',
    cta: 'Proje gereksinimlerinizi gönderin',
    note: 'Gerekli sertifika veya test raporu, sipariş öncesinde ilgili ürün ve kapsam için doğrulanmalıdır.',
  };
  return (
    <section className="section-py bg-[var(--color-bg)] text-[var(--color-text-primary)]" aria-labelledby="project-guide">
      <div className="mx-auto max-w-[1300px] px-6 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div>
            <span className="section-label-cc">{text.label}</span>
            <h2 id="project-guide" className="text-balance font-[var(--font-display)] text-[clamp(2rem,4vw,3.25rem)] uppercase leading-[1.1]">{text.title}</h2>
            <p className="mt-6 text-lg font-light leading-relaxed text-[var(--color-text-secondary)]">{text.intro}</p>
            <Link href={localizedPath(locale, '/offer')} className="btn-primary mt-10 inline-flex items-center gap-3 px-8 py-4 text-sm">
              {text.cta}
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </Link>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-[var(--color-text-secondary)]">{text.note}</p>
          </div>
          <div className="industrial-grid-cc sm:grid-cols-2">
            {rows.map(([label, unit, detail], index) => {
              const Icon = ROW_ICONS[index]!;
              return (
                <div key={label} className="grid-item-cc p-8 lg:p-10">
                  <Icon className="size-7 text-[var(--color-gold)]" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="mt-6 text-lg font-semibold">{label}</h3>
                  <p className="mt-1 text-sm font-medium text-[var(--color-text-secondary)]">{unit}</p>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--color-text-secondary)]">{detail}</p>
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-16 grid border-t border-[var(--color-border)] sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-4">
          {links.map(([path, label, detail]) => (
            <Link key={path} href={localizedPath(locale, path!)} className="group block border-b border-[var(--color-border)] py-8 lg:border-b-0">
              <h3 className="flex items-start justify-between gap-4 font-semibold transition-colors group-hover:text-[var(--color-gold)]">
                {label}
                <ArrowRight className="mt-1 size-4 shrink-0 text-[var(--color-gold)] transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">{detail}</p>
            </Link>
          ))}
        </div>
        <Link href={localizedPath(en ? 'tr' : 'en', '/')} hrefLang={en ? 'tr' : 'en'} lang={en ? 'tr' : 'en'} className="mt-6 inline-block text-sm text-[var(--color-text-secondary)] underline underline-offset-4 hover:text-[var(--color-gold)]">{en ? 'Türkçe ürün ve proje bilgileri' : 'Product and project information in English'}</Link>
      </div>
    </section>
  );
}
