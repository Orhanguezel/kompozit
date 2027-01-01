import { siteVerification } from '../src/seo/verification';
import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { defaultLocalePath } from '../src/i18n/default-locale-path';
import { routing } from '../src/i18n/routing';
import { withDefaultAlternate } from '../src/seo/alternates';
import { buildSeoTitle } from '../src/seo/helpers';

const BRAND = 'MOE Kompozit';

test('addresses without a language prefix map to one fixed address', () => {
  expect(defaultLocalePath('/products/kompozit-tabut')).toBe('/tr/products/kompozit-tabut');
  expect(defaultLocalePath('/about')).toBe('/tr/about');
  expect(defaultLocalePath('/english-page')).toBe('/tr/english-page');
});

test('prefixed addresses and the root stay with the language router', () => {
  for (const path of ['/', '/tr', '/en', '/tr/products', '/en/products/composite-coffin']) {
    expect(defaultLocalePath(path)).toBeNull();
  }
});

test('the router does not advertise guessed translations in the Link header', () => {
  expect(routing.alternateLinks).toBe(false);
});

test('detail pages name the Turkish address as the default, or their own when untranslated', () => {
  const tr = 'https://x.test/tr/products/a';
  const en = 'https://x.test/en/products/b';
  expect(withDefaultAlternate({ tr, en })).toEqual({ tr, en, 'x-default': tr });
  expect(withDefaultAlternate({ en })).toEqual({ en, 'x-default': en });
  expect(withDefaultAlternate({})).toEqual({});
});

test('titles are never cut inside the brand and never carry two brand names', () => {
  expect(buildSeoTitle('Composite Amusement Ride Cabins and Bodies | MOE Composite', BRAND))
    .toBe('Composite Amusement Ride Cabins and Bodies - MOE Kompozit');
  expect(buildSeoTitle('Composite Train Parts | Rail System FRP Panel Manufacturing | MOE Kompozit', BRAND))
    .toBe('Composite Train Parts - Rail System FRP Panel Manufacturing');
  expect(buildSeoTitle('Savunma Sanayi Kompozit Parçaları | Karbon Fiber CTP Muhafaza | MOE Kompozit', BRAND))
    .not.toContain('...');
});

test('every part of a title stays separated', () => {
  expect(buildSeoTitle('CTP Çöp Konteyneri | Kompozit Atık Konteyneri | MOE Kompozit', BRAND))
    .toBe('CTP Çöp Konteyneri - Kompozit Atık Konteyneri - MOE Kompozit');
  expect(buildSeoTitle('Karbon Fiber Nedir? Parça Seçim Rehberi | MOE Kompozit', BRAND))
    .toBe('Karbon Fiber Nedir? Parça Seçim Rehberi - MOE Kompozit');
  expect(buildSeoTitle('MOE Kompozit Hakkında', BRAND)).toBe('MOE Kompozit Hakkında');
  expect(buildSeoTitle('Ürünlerimiz', BRAND)).toBe('Ürünlerimiz - MOE Kompozit');
  expect(buildSeoTitle('', BRAND)).toBe(BRAND);
});

test('the product template has one main heading', () => {
  const source = readFileSync(new URL('../src/app/[locale]/products/[slug]/page.tsx', import.meta.url), 'utf8');
  expect(source.match(/<h1[\s>]/g)).toHaveLength(1);
});

test('ownership codes come from the setting and malformed values are dropped', () => {
  expect(siteVerification(undefined)).toBeUndefined();
  expect(siteVerification({ bing: '"><script>', yandex: 12 })).toBeUndefined();
  expect(siteVerification({ bing: 'ABCDEF0123456789', yandex: 'abcdef0123456789' })).toEqual({
    yandex: 'abcdef0123456789',
    other: { 'msvalidate.01': 'ABCDEF0123456789' },
  });
});
