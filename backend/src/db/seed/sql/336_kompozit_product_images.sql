-- Görsel sırası products.images alanında kalır. Bu tablo dile göre görsel açıklamalarını taşır.
CREATE TABLE IF NOT EXISTS `product_images` (
  `id`             CHAR(36)     NOT NULL,
  `product_id`     CHAR(36)     NOT NULL,
  `locale`         VARCHAR(8)   NOT NULL DEFAULT 'tr',
  `image_url`      LONGTEXT     NOT NULL,
  `image_asset_id` CHAR(36)     DEFAULT NULL,
  `title`          VARCHAR(255) DEFAULT NULL,
  `alt`            VARCHAR(255) DEFAULT NULL,
  `caption`        TEXT,
  `display_order`  INT          NOT NULL DEFAULT 0,
  `is_active`      TINYINT      NOT NULL DEFAULT 1,
  `created_at`     DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at`     DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `product_images_product_id_idx` (`product_id`),
  KEY `product_images_product_locale_idx` (`product_id`, `locale`),
  KEY `product_images_order_idx` (`product_id`, `display_order`),
  CONSTRAINT `fk_product_images_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
