import 'server-only';

import { FaqAccordion } from '@/components/ui/FaqAccordion';
import { RichContentDisplay } from '@/components/ui/RichContentDisplay';
import styles from './product-description.module.css';

const QUESTION_HEADING = /^<h3\b[^>]*>([\s\S]*?)<\/h3>/i;

/** Preserve admin-authored HTML, grouping its existing headings for readability. */
export function ProductDescription({ html }: { html: string }) {
  const sections = html.split(/(?=<h2(?:\s|>))/i).filter((section) => section.trim());

  return (
    <div className={styles.layout}>
      {sections.map((section, index) => {
        const heading = section.match(/^<h2\b[^>]*>[\s\S]*?<\/h2>/i)?.[0];
        const headingText = heading?.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ') ?? '';
        const isFaq = /frequently\s+asked|sık(?:ça)?\s+sorulan|\bfaq\b|\bsss\b/i.test(headingText);
        const body = heading ? section.slice(heading.length) : section;
        const questions = isFaq ? body.split(/(?=<h3(?:\s|>))/i).filter((part) => part.trim()) : [];

        const intro = questions.filter((part) => !QUESTION_HEADING.test(part));

        return (
          <section key={index} className={`${styles.section} ${index === 0 || index === sections.length - 1 || isFaq || !heading ? styles.wide : ''}`}>
            {isFaq && questions.length > intro.length ? (
              <>
                <RichContentDisplay html={heading!} className={`product-rich-content ${styles.content}`} />
                {intro.map((part, partIndex) => (
                  <RichContentDisplay key={partIndex} html={part} className={`product-rich-content ${styles.content}`} />
                ))}
                <FaqAccordion
                  items={questions.flatMap((question) => {
                    const title = question.match(QUESTION_HEADING);
                    if (!title) return [];
                    return [{
                      question: <span dangerouslySetInnerHTML={{ __html: title[1]! }} />,
                      answer: <RichContentDisplay html={question.slice(title[0].length)} className={`product-rich-content ${styles.answer}`} />,
                    }];
                  })}
                />
              </>
            ) : (
              <RichContentDisplay html={section} className={`product-rich-content ${styles.content}`} />
            )}
          </section>
        );
      })}
    </div>
  );
}
