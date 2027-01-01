-- =============================================================
-- FILE: 340_kompozit_search_content.sql
-- MOE Kompozit — iki sayfanın giriş metni (2027-01-01 arama kontrolü, iş 5 ve 6)
-- Neden: karbon fiber yazısı "karbon fiber nedir" sorusunu ilk paragrafta yanıtlamıyordu; İngilizce lunapark
-- sayfası ne üretildiğini ve üretimin nerede yapıldığını başta söylemiyordu.
-- Başlık, slug ve kalan metin DEĞİŞMEZ. İdempotent: eski paragraf yoksa satır değişmez.
-- =============================================================
SET NAMES utf8mb4;

UPDATE `custom_pages_i18n`
SET `content` = JSON_SET(`content`, '$.html', REPLACE(REPLACE(JSON_UNQUOTE(JSON_EXTRACT(`content`, '$.html')),
'<p>MOE Kompozit''e karbon fiber parça talebi hazırlarken ilk karar desen seçimi değildir.',
'<p>Karbon fiber, çok ince karbon liflerinden oluşan bir takviye malzemesidir. Dokuma kumaş ya da tek yönlü şerit hâlinde kullanılır. Lifler reçineyle birleşip sertleşince karbon fiber kompozit, kısa adıyla karbon kompozit elde edilir. Hafif ve rijit olması istenen panel, kapak ve gövdelerde tercih edilir.</p>
<p>MOE Kompozit''e karbon fiber parça talebi hazırlarken ilk karar desen seçimi değildir.'),
'<h2>Karbon fiber ile karbon fiber kompozit aynı şey mi?</h2>
<p>Karbon fiber takviye lifidir; kullanıma hazır parçada lifler bir reçine sistemiyle birlikte çalışır. Dolayısıyla bitmiş parçayı yalnızca “karbon” adıyla tanımlamak yetersizdir.',
'<h2>Karbon kompozit nedir, karbon fiberden farkı ne?</h2>
<p>Karbon fiber lifin adıdır, karbon kompozit ise bu lif ile reçineden yapılmış bitmiş malzemenin. Parçada yükü esas olarak lifler taşır, reçine lifleri bir arada tutar ve parçaya biçimini verir. <a href="/tr/products/karbon-fiber-panel-prototipi">Karbon fiber panel prototipi</a> bu yapının katalogdaki örneğidir. Bitmiş parçayı yalnızca “karbon” adıyla tanımlamak bu yüzden yetersizdir.'))
WHERE `page_id` = 'bb010001-5001-4001-9001-bbbbbbbb0001' AND `locale` = 'tr'
  AND JSON_UNQUOTE(JSON_EXTRACT(`content`, '$.html')) LIKE '<p>MOE Kompozit''e karbon fiber parça talebi%';

UPDATE `custom_pages` SET `updated_at` = NOW() WHERE `id` = 'bb010001-5001-4001-9001-bbbbbbbb0001';

UPDATE `product_i18n`
SET `description` = REPLACE(`description`,
'<p>MOE Composite specializes in manufacturing <strong>amusement ride equipment, theme park products, ride cabins, game-machine bodies, decorative figures and custom composite parts</strong> from glass-fiber reinforced polyester (GRP/FRP).</p>',
'<p>MOE Kompozit manufactures <strong>composite parts for amusement rides and theme parks</strong> in Türkiye: ride cabins, car bodies, seats, game-machine bodies and themed figures in glass-fiber reinforced polyester (GRP/FRP). Parts are made to order from your drawing, 3D model or sample, and we support shipment for projects outside Türkiye.</p>
<p>To get a quote, send the part dimensions, quantity, surface finish and delivery country.</p>')
WHERE `product_id` = 'a3885fb1-f1fe-4297-aac8-2eab77e0f4f3' AND `locale` = 'en';
