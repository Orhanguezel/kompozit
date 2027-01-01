-- =============================================================
-- FILE: 337_kompozit_search_titles.sql
-- MOE Kompozit — arama başlığı ve açıklaması (2027-01-01 arama kontrolü)
-- Neden: beş sayfa Google'da gösterim alıyor ama başlıkları aranan soruyu söylemiyordu
-- (Search Console, 2–29 Aralık 2026: karbon-fiber-nedir 217 gösterim 0 tıklama; composite-quality-control
-- 180 / 1; lunapark EN 168 / 2; tren EN 130 / 0; ctp-fiberglass-farklari 92 / 2).
-- Yalnız meta başlık ve açıklama değişir; ana başlık, metin ve slug DEĞİŞMEZ. İdempotent.
-- =============================================================

UPDATE `custom_pages_i18n`
SET `meta_title` = 'Karbon Fiber Nedir? Parça Seçim Rehberi | MOE Kompozit',
    `meta_description` = 'Karbon fiber nedir, karbon fiber kompozitten farkı nedir? Panel ve özel parça talebinde yük, bağlantı, yüzey ve numuneyi nasıl tarif edeceğinizi okuyun.'
WHERE `page_id` = 'bb010001-5001-4001-9001-bbbbbbbb0001' AND `locale` = 'tr';

UPDATE `custom_pages_i18n`
SET `meta_title` = 'CTP Nedir, Fiberglass ile Farkı Ne? | MOE Kompozit',
    `meta_description` = 'CTP, fiberglass, FRP ve GRP ne demek, hangisi neyi anlatır? Kabin, figür ve muhafaza teklifinde malzemeyi doğru yazmanız için kısa rehber.'
WHERE `page_id` = 'bb010002-5002-4002-9002-bbbbbbbb0002' AND `locale` = 'tr';

UPDATE `custom_pages_i18n`
SET `meta_title` = 'Composite Quality Control: Sample Acceptance | MOE Kompozit',
    `meta_description` = 'How to approve a composite sample: critical dimensions, installation trial, finish reference and drawing revisions in one inspection plan you can reuse.'
WHERE `page_id` = 'bb010003-5003-4003-9003-bbbbbbbb0003' AND `locale` = 'en';

UPDATE `product_i18n`
SET `meta_title` = 'Amusement Ride Composite Parts and Cabins | MOE Kompozit',
    `meta_description` = 'Composite manufacturing for amusement rides: GRP/FRP cabins, car bodies, seats and themed figures made from your drawing, 3D model or sample. Get a quote.'
WHERE `product_id` = 'a3885fb1-f1fe-4297-aac8-2eab77e0f4f3' AND `locale` = 'en';

UPDATE `product_i18n`
SET `meta_title` = 'Train Interior Composite Panels and Parts | MOE Kompozit',
    `meta_description` = 'Composite interior trims, ceiling and side panels, door surrounds and covers for trains, trams and metros. FRP and carbon fiber parts from your drawing.'
WHERE `product_id` = 'kd040006-9206-4206-9206-bbbbbbbb0006' AND `locale` = 'en';
