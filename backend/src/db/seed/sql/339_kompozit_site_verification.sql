-- =============================================================
-- FILE: 339_kompozit_site_verification.sql
-- MOE Kompozit — Yandex Webmaster sahiplik kodu (sayfa kaynağında herkese açıktır, sır değildir)
-- Site bu değeri `seo` ayarının `site_verification` alanından okur. İdempotent.
-- =============================================================

UPDATE `site_settings`
SET `value` = JSON_SET(`value`, '$.site_verification', JSON_OBJECT('yandex', '606378004fe18633'))
WHERE `key` = 'kompozit__seo' AND `locale` IN ('tr', 'en') AND JSON_VALID(`value`);
