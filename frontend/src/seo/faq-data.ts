export type FaqEntry = {
  question: string;
  answer: string;
};

type LocaleFaqMap = Record<string, FaqEntry[]>;

export const productFaqData: Record<string, LocaleFaqMap> = {
  'karbon-fiber-panel-prototipi': {
    tr: [
      { question: 'Bu panel prototipi hangi uygulamalar için uygundur?', answer: 'Hafiflik ve rijitlik gerektiren endüstriyel panel, kapak ve muhafaza uygulamaları için referans ürün niteliğindedir.' },
      { question: 'Numune üzerinden revizyon yapılabilir mi?', answer: 'Evet. Kalınlık, yüzey ve bağlantı detayları numune fazında netleştirilebilir.' },
      { question: 'Seri üretime geçiş destekleniyor mu?', answer: 'Prototip doğrulaması sonrasında kalıp, miktar ve termin planına göre seri üretim modeli oluşturulur.' },
    ],
    en: [
      { question: 'Which applications fit this panel prototype?', answer: 'It is a reference product for industrial panels, covers, and enclosure parts that need low weight and rigidity.' },
      { question: 'Can revisions be made after the sample stage?', answer: 'Yes. Thickness, finish, and interface details can be refined during sampling.' },
      { question: 'Can this move into serial production?', answer: 'After prototype validation, the serial route is defined around tooling, volume, and lead time.' },
    ],
  },
  'carbon-fiber-panel-prototype': {
    tr: [
      { question: 'Bu panel prototipi hangi uygulamalar için uygundur?', answer: 'Hafiflik ve rijitlik gerektiren endüstriyel panel, kapak ve muhafaza uygulamaları için referans ürün niteliğindedir.' },
      { question: 'Numune üzerinden revizyon yapılabilir mi?', answer: 'Evet. Kalınlık, yüzey ve bağlantı detayları numune fazında netleştirilebilir.' },
      { question: 'Seri üretime geçiş destekleniyor mu?', answer: 'Prototip doğrulaması sonrasında kalıp, miktar ve termin planına göre seri üretim modeli oluşturulur.' },
    ],
    en: [
      { question: 'Which applications fit this panel prototype?', answer: 'It is a reference product for industrial panels, covers, and enclosure parts that need low weight and rigidity.' },
      { question: 'Can revisions be made after the sample stage?', answer: 'Yes. Thickness, finish, and interface details can be refined during sampling.' },
      { question: 'Can this move into serial production?', answer: 'After prototype validation, the serial route is defined around tooling, volume, and lead time.' },
    ],
  },
  'ctp-koruyucu-govde-paneli': {
    tr: [
      { question: 'CTP panel hangi ortamlar için uygundur?', answer: 'Kimyasal direnç, saha dayanımı ve koruyucu gövde gerektiren endüstriyel uygulamalar için uygundur.' },
      { question: 'Yüzey kaplama seçenekleri var mı?', answer: 'Proje ihtiyacına göre teknik mat veya farklı finish seviyeleri değerlendirilebilir.' },
      { question: 'Kapak veya muhafaza ailesi olarak geliştirilebilir mi?', answer: 'Evet. Çizim ve kullanım senaryosuna göre aynı ürün ailesinde varyantlar oluşturulabilir.' },
    ],
    en: [
      { question: 'Which environments suit this FRP panel?', answer: 'It fits industrial body and cover applications that need durability, chemical resistance, and repeatable production.' },
      { question: 'Are finish options available?', answer: 'Yes. Technical matte or other finish levels can be reviewed according to the project brief.' },
      { question: 'Can it be expanded into a wider enclosure family?', answer: 'Yes. Variants can be developed around the same product family when drawings and use conditions are shared.' },
    ],
  },
  'frp-protective-enclosure-panel': {
    tr: [
      { question: 'CTP panel hangi ortamlar için uygundur?', answer: 'Kimyasal direnç, saha dayanımı ve koruyucu gövde gerektiren endüstriyel uygulamalar için uygundur.' },
      { question: 'Yüzey kaplama seçenekleri var mı?', answer: 'Proje ihtiyacına göre teknik mat veya farklı finish seviyeleri değerlendirilebilir.' },
      { question: 'Kapak veya muhafaza ailesi olarak geliştirilebilir mi?', answer: 'Evet. Çizim ve kullanım senaryosuna göre aynı ürün ailesinde varyantlar oluşturulabilir.' },
    ],
    en: [
      { question: 'Which environments suit this FRP panel?', answer: 'It fits industrial body and cover applications that need durability, chemical resistance, and repeatable production.' },
      { question: 'Are finish options available?', answer: 'Yes. Technical matte or other finish levels can be reviewed according to the project brief.' },
      { question: 'Can it be expanded into a wider enclosure family?', answer: 'Yes. Variants can be developed around the same product family when drawings and use conditions are shared.' },
    ],
  },
  'cam-elyaf-servis-kapagi': {
    tr: [
      { question: 'Bu servis kapağı dış ortam için uygun mu?', answer: 'Evet. Korozif ortam ve saha kullanımına yönelik hafif, dayanıklı kompozit referans kaydıdır.' },
      { question: 'Montaj detayları uyarlanabilir mi?', answer: 'Menteşe, bağlantı ve kenar trim detayları uygulamaya göre uyarlanabilir.' },
      { question: 'Teknik teklif için hangi bilgi gerekir?', answer: 'Ölçü, kullanım ortamı, beklenen miktar ve teslim hedefi teklif sürecini hızlandırır.' },
    ],
    en: [
      { question: 'Is this service cover suitable for outdoor use?', answer: 'Yes. It is a reference part for outdoor and corrosive environments that need a lightweight composite cover.' },
      { question: 'Can mounting details be adapted?', answer: 'Hinges, interfaces, and trim details can be adjusted to the application.' },
      { question: 'What information is needed for a quote?', answer: 'Dimensions, environment, target volume, and timing help shape the technical quotation quickly.' },
    ],
  },
  'fiberglass-service-cover': {
    tr: [
      { question: 'Bu servis kapağı dış ortam için uygun mu?', answer: 'Evet. Korozif ortam ve saha kullanımına yönelik hafif, dayanıklı kompozit referans kaydıdır.' },
      { question: 'Montaj detayları uyarlanabilir mi?', answer: 'Menteşe, bağlantı ve kenar trim detayları uygulamaya göre uyarlanabilir.' },
      { question: 'Teknik teklif için hangi bilgi gerekir?', answer: 'Ölçü, kullanım ortamı, beklenen miktar ve teslim hedefi teklif sürecini hızlandırır.' },
    ],
    en: [
      { question: 'Is this service cover suitable for outdoor use?', answer: 'Yes. It is a reference part for outdoor and corrosive environments that need a lightweight composite cover.' },
      { question: 'Can mounting details be adapted?', answer: 'Hinges, interfaces, and trim details can be adjusted to the application.' },
      { question: 'What information is needed for a quote?', answer: 'Dimensions, environment, target volume, and timing help shape the technical quotation quickly.' },
    ],
  },
};
