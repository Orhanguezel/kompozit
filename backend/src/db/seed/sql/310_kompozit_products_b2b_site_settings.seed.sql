INSERT INTO site_settings (id, `key`, locale, `value`, created_at, updated_at)
VALUES
  (
    UUID(),
    'kompozit__products.b2b',
    'tr',
    JSON_OBJECT(
      'catalogEyebrow', 'B2B katalog',
      'catalogTitle', 'Seri üretim, lunapark ürünleri, özel ölçü veya teknik şartnameye göre parça ihtiyacınız mı var?',
      'catalogBody', 'Katalogdaki her ürün hattı; malzeme, proses, yüzey bitişi, renk, miktar ve termin için proje bazlı değerlendirilir. Lunapark ve tema park uygulamaları dahil teklif ve mühendislik görüşü için doğrudan iletişime geçebilirsiniz.',
      'requestQuote', 'Teklif talep et',
      'talkToEngineering', 'Mühendislik ile görüş',
      'detailEyebrow', 'Teknik netleştirme',
      'detailTitle', 'Tolerans, yüzey veya uygulama ortamı hakkında sorunuz mu var?',
      'detailBody', 'Bu ürün sayfasını referans göstererek iletişim formundan yazın; teknik ekibimiz uygunluk ve alternatif proses seçenekleriyle dönüş yapar.',
      'reliability', JSON_OBJECT(
        'title', 'Üretim disiplini',
        'desc', 'Tekrarlanabilir B2B teslim beklentileriyle hizalı üretim ve kalite kontrol.'
      ),
      'engineering', JSON_OBJECT(
        'title', 'Mühendislik desteği',
        'desc', 'Çizim, kalıp stratejisi ve malzeme seçimi için uygulama odaklı rehberlik.'
      ),
      'speed', JSON_OBJECT(
        'title', 'Termin odağı',
        'desc', 'Numune, revizyon ve seri üretime geçiş için net kilometre taşları.'
      ),
      'logistics', JSON_OBJECT(
        'title', 'İhracata uygun sevkiyat',
        'desc', 'Sınır ötesi B2B gönderimlere uygun paketleme ve dokümantasyon.'
      )
    ),
    NOW(3),
    NOW(3)
  ),
  (
    UUID(),
    'kompozit__products.b2b',
    'en',
    JSON_OBJECT(
      'catalogEyebrow', 'B2B catalogue',
      'catalogTitle', 'Need composite parts for series production, amusement park products, custom dimensions, or technical specifications?',
      'catalogBody', 'Each product line in the catalogue is reviewed against material, process, surface finish, color, volume, and lead-time requirements. Contact us directly for quotation and engineering input, including amusement and theme park applications.',
      'requestQuote', 'Request a quote',
      'talkToEngineering', 'Talk to engineering',
      'detailEyebrow', 'Technical alignment',
      'detailTitle', 'Do you have questions about tolerance, finish, or operating conditions?',
      'detailBody', 'Reference this product page in the contact form and our technical team will respond with suitability feedback and alternative process options.',
      'reliability', JSON_OBJECT(
        'title', 'Production discipline',
        'desc', 'Manufacturing and quality control aligned with repeatable B2B delivery expectations.'
      ),
      'engineering', JSON_OBJECT(
        'title', 'Engineering support',
        'desc', 'Application-focused guidance for drawings, tooling strategy, and material selection.'
      ),
      'speed', JSON_OBJECT(
        'title', 'Lead-time focus',
        'desc', 'Clear milestones for samples, revisions, and ramp-up into serial production.'
      ),
      'logistics', JSON_OBJECT(
        'title', 'Export-ready shipping',
        'desc', 'Packaging and documentation fit for cross-border B2B deliveries.'
      )
    ),
    NOW(3),
    NOW(3)
  )
ON DUPLICATE KEY UPDATE
  `value` = VALUES(`value`),
  updated_at = NOW(3);
