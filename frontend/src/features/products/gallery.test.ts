import { expect, test } from 'bun:test';
import { productGallery } from './gallery';

test('URL anahtarları dizinin sırasını ve tekrar eden görselleri değiştirmez', () => {
  const first = 'uploads/item.webp?v=2';
  const second = '/uploads/item.webp?v=1';
  const images = productGallery({
    images: [first, second, first],
    image_url: '/cover.webp',
    image_alts: { [second]: 'Arka yüz', [first]: ' Ön yüz ', '/cover.webp': 'Kapak' },
  }, 'Ürün');
  expect(images).toEqual([
    { src: first, alt: 'Ön yüz' },
    { src: second, alt: 'Arka yüz' },
    { src: first, alt: 'Ön yüz' },
  ]);
});

test('boş, bulunmayan veya eski API yanıtındaki alt metin ürün metnine döner', () => {
  const images = ['/a.webp', '/b.webp'];
  const expected = images.map(src => ({ src, alt: 'Ürün açıklaması' }));
  expect(productGallery({ images, image_alts: { '/a.webp': '   ' } }, 'Ürün açıklaması')).toEqual(expected);
  expect(productGallery({ images }, 'Ürün açıklaması')).toEqual(expected);
});

test('geçerli galeri yoksa kapak kendi açıklamasıyla kullanılır', () => {
  const cover = 'https://example.test/cover.webp';
  expect(productGallery({ images: [' ', ''], image_url: cover, image_alts: { [cover]: 'Kapak' } }, 'Ürün'))
    .toEqual([{ src: cover, alt: 'Kapak' }]);
  expect(productGallery({ image_url: null }, 'Ürün')).toEqual([]);
});
