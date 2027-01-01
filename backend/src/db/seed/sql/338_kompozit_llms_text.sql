-- =============================================================
-- FILE: 338_kompozit_llms_text.sql
-- MOE Kompozit — yapay zekâ asistanları için site özeti (/llms.txt)
-- Neden: eski metin sitede karşılığı olmayan işleri (pultrüzyon, türbin parçası, izolatör, boru) sayıyor,
-- sitedeki ürün gruplarını ise anmıyordu. Yeni metin yalnız yayındaki ürün sayfalarına dayanır. İdempotent.
-- =============================================================

UPDATE `site_settings`
SET `value` = '"# MOE Kompozit\\n\\n> Karbon fiber, CTP (cam elyaf takviyeli plastik) ve cam elyaf parçaları proje bazlı üreten B2B kompozit markası. Çizim, 3D model ya da numuneden teklif hazırlar.\\n\\n## Ürün grupları\\n- Lunapark oyuncakları, kabin ve gövdeler\\n- Dekoratif saksı, vazo ve peyzaj ürünleri\\n- AVM, belediye ve meydanlar için yılbaşı figürleri\\n- Belediyeler için CTP çöp konteyneri ve çöp kutusu\\n- Kompozit tren iç parçaları ve savunma sanayi parçaları\\n- CTP su deposu, kompozit tabut ve özel parça üretimi\\n\\n## İletişim\\n- Teklif ve teknik talepler: info@karbonkompozit.com.tr"'
WHERE `key` = 'kompozit__llms_txt' AND `locale` = 'tr';
