export type WhatsAppSettings = { phone?: string; enabled?: boolean; message?: string };

export function whatsappLink({ phone, enabled, message }: WhatsAppSettings) {
  if (enabled === false) return '';
  const value = phone?.trim();
  if (!value || !/^\+?[\d ().-]+$/.test(value)) return '';

  const digits = value.replace(/\D/g, '').replace(/^00/, '');
  if (!/^[1-9]\d{6,14}$/.test(digits)) return '';

  const text = message?.trim();
  const query = text ? '?text=' + encodeURIComponent(text) : '';
  return 'https://wa.me/' + digits + query;
}
