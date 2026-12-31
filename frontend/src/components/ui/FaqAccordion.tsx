import type { ReactNode } from 'react';

import styles from './faq-accordion.module.css';

export type FaqAccordionItem = { question: ReactNode; answer: ReactNode };

/** Native details keep every answer in the HTML, so it works without JavaScript and stays readable for search engines. */
export function FaqAccordion({ items, className }: { items: FaqAccordionItem[]; className?: string }) {
  return (
    <div className={className ? `${styles.faq} ${className}` : styles.faq}>
      {items.map((item, index) => (
        <details key={index} className={styles.question}>
          <summary>
            <h3>{item.question}</h3>
            <span className={styles.indicator} aria-hidden="true" />
          </summary>
          <div className={styles.answer}>{item.answer}</div>
        </details>
      ))}
    </div>
  );
}
