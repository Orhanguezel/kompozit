import { expect, mock, test } from 'bun:test';

mock.module('server-only', () => ({}));
const { buildProductCatalog, pickShowcaseTiles, PRODUCT_CATALOG_SOURCE } = await import('./product-catalog');

const row = (slug: string, category: string, image = `/uploads/${slug}.jpg`) => ({ title: slug.toUpperCase(), slug, image_url: image, images: [image, `/uploads/${slug}-2.jpg`], category: { name: category, slug: category } });

test('ürün katalogu tek boş kart yerine her üründen bir kare verir, önce farklı kategoriler', () => {
  const catalog = buildProductCatalog([row('a1', 'A'), row('a2', 'A'), row('b1', 'B'), row('stok', 'C', '/media/x.jpg')], 'tr');
  const tiles = pickShowcaseTiles([{ source_type: PRODUCT_CATALOG_SOURCE, title: 'Katalog', slug: 'katalog' }], catalog);
  expect(tiles.map((tile) => tile.path)).toEqual(['/products/a1', '/products/b1', '/products/a2']);
});

test('görseli olmayan galeri kare açmaz, en çok istenen sayıda kare döner', () => {
  const galleries = [{ title: 'Kapaksız', slug: 'x' }, ...Array.from({ length: 8 }, (_, i) => ({ title: `G${i}`, slug: `g${i}`, cover_image_url: `/uploads/${i}.jpg` }))];
  const tiles = pickShowcaseTiles(galleries, null);
  expect(tiles).toHaveLength(6);
  expect(tiles[0]?.path).toBe('/gallery/g0');
});
