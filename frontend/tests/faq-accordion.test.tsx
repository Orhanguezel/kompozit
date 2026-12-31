import { expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { FaqAccordion } from '../src/components/ui/FaqAccordion';

test('questions start closed and every answer stays in the HTML', () => {
  const html = renderToStaticMarkup(
    <FaqAccordion items={[{ question: 'Question 1', answer: 'Answer 1' }, { question: 'Question 2', answer: 'Answer 2' }]} />,
  );
  expect(html.match(/<details/g)).toHaveLength(2);
  expect(html).not.toContain(' open');
  for (const text of ['Question 1', 'Answer 1', 'Question 2', 'Answer 2']) expect(html).toContain(text);
});
