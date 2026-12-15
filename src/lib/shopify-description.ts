import DOMPurify from 'dompurify';

/**
 * Sanitises Shopify `descriptionHtml` with DOMPurify, the same approach as the policy pages.
 * Inline styles are dropped so pasted admin formatting cannot fight the site's own styling;
 * paragraphs, headings, lists, emphasis and links are preserved.
 */
export function sanitizeShopifyDescription(html: string): string {
  return DOMPurify.sanitize(html ?? '', { FORBID_ATTR: ['style'] });
}
