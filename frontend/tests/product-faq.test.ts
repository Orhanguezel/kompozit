import { expect, test } from 'bun:test';
import { visibleFaqEntries } from '../src/features/products/faq';

const entries = [{ question: 'Q', answer: 'A' }];

test('static questions show when the description has no FAQ section', () => {
  expect(visibleFaqEntries(entries, '<h2>Teknik Kapsam</h2><p>Metin</p>')).toEqual(entries);
  expect(visibleFaqEntries(entries, null)).toEqual(entries);
});

test('a FAQ section in the description replaces the static questions', () => {
  for (const heading of ['Sık Sorulan Sorular', 'Sıkça&nbsp;Sorulan Sorular', '<strong>Frequently Asked</strong> Questions', 'SSS']) {
    expect(visibleFaqEntries(entries, `<p>Metin</p><h2 class="x">${heading}</h2><h3>Q</h3>`)).toEqual([]);
  }
});
