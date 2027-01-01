import type { FaqEntry } from '@/seo/faq-data';

const FAQ_HEADING = /frequently\s+asked|sık(?:ça)?\s+sorulan|\bfaq\b|\bsss\b/i;

export function isFaqHeading(headingHtml: string): boolean {
  return FAQ_HEADING.test(headingHtml.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' '));
}

/** A FAQ section written in the product description replaces the static entries, so questions never show twice. */
export function visibleFaqEntries(entries: FaqEntry[], description: unknown): FaqEntry[] {
  const headings = typeof description === 'string' ? (description.match(/<h2\b[^>]*>[\s\S]*?<\/h2>/gi) ?? []) : [];
  return headings.some(isFaqHeading) ? [] : entries;
}
