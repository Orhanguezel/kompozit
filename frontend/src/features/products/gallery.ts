export interface ProductMedia {
  images?: string[] | null;
  image_url?: string | null;
  image_alts?: Record<string, string> | null;
}

export function productGallery(product: ProductMedia, fallback: string) {
  const images = Array.isArray(product.images)
    ? product.images.filter(src => typeof src === 'string' && src.trim())
    : [];
  if (!images.length && product.image_url?.trim()) images.push(product.image_url);

  // Açıklamalar, tarayıcı için dönüştürülmeden önceki API adresine bağlıdır.
  return images.map(src => {
    const alt = product.image_alts?.[src];
    return { src, alt: typeof alt === 'string' && alt.trim() ? alt.trim() : fallback };
  });
}
