import { describe, expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { whatsappLink } from '../src/lib/whatsapp';
import { WhatsAppButton } from '../src/components/widgets/WhatsAppButton';

function render(phone: string) {
  return renderToStaticMarkup(<WhatsAppButton phone={phone} />);
}

describe('Floating WhatsApp link', () => {
  test('is usable in the initial HTML without JavaScript or a cookie decision', () => {
    const html = render('+1 (202) 555-0100');
    expect(html).toContain('href="https://wa.me/12025550100"');
    expect(html).toContain('aria-label="WhatsApp"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('<svg');
  });

  test('honors visibility and encodes the optional message without sending it', () => {
    const phone = '+1 202 555 0100';
    const message = 'Çay & kahve?';
    expect(renderToStaticMarkup(<WhatsAppButton phone={phone} enabled={false} />)).toBe('');
    expect(renderToStaticMarkup(<WhatsAppButton phone={phone} message={message} />))
      .toContain('href="https://wa.me/12025550100?text=' + encodeURIComponent(message) + '"');
    expect(renderToStaticMarkup(<WhatsAppButton enabled />)).toBe('');
  });

  test('product links and the widget use the same visibility and number rules', () => {
    const settings = { phone: '00 49 30 1234 5678', message: 'A & B — Bilgi' };
    expect(whatsappLink({ ...settings, enabled: false })).toBe('');
    expect(whatsappLink(settings)).toBe('https://wa.me/493012345678?text=' + encodeURIComponent(settings.message));
  });

  test('uses the supplied number and normalizes international prefixes', () => {
    expect(render('00 49 30 1234 5678')).toContain('href="https://wa.me/493012345678"');
    expect(render('49 30 3456 7890')).toContain('href="https://wa.me/493034567890"');
  });

  test('does not send visitors to a fallback contact when the number is invalid', () => {
    for (const phone of [' ', 'abc', '+123', 'https://other.invalid/12025550100', '+1234567890123456']) {
      expect(render(phone)).toBe('');
    }
  });
});
