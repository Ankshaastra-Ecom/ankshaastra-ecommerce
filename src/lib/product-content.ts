import { SHOPIFY_PRODUCT_ID_OVERRIDES, slugify, storefrontRequest } from '@/lib/shopify-storefront';

/**
 * Product description and extra descriptive content, read live from Shopify (Storefront API) for the product page.
 * Shopify stays the source of truth: nothing here is copied from a file, nothing is cached beyond the short query cache,
 * and a field that Shopify does not return is simply not shown (no static fallback). READ-ONLY and content-only:
 * it requests no price, stock, variant, image, status or cart data.
 */
export const CONTENT_NAMESPACE = 'custom';

/** Existing text metafields (names as in the Shopify products export). */
export const LEGACY_KEYS = [
  'benefit_tag_1', 'benefit_tag_2',
  'faq_1_question', 'faq_1_answer', 'faq_2_question', 'faq_2_answer', 'faq_3_question', 'faq_3_answer',
  'faq_4_question', 'faq_4_answer', 'faq_5_question', 'faq_5_answer',
  'how_to_hang', 'how_to_hang_formatted', 'specs_table',
] as const;

/** Newly created rich-text metafields, shown as their own sections when (and only when) Shopify returns a value. */
export const RICH_SECTIONS = [
  { key: 'benefits', title: 'Benefits' },
  { key: 'symbolism', title: 'Symbolism' },
  { key: 'how_to_place', title: 'How to Place' },
  { key: 'best_day_to_hang', title: 'Best Day to Hang' },
  { key: 'product_specifications', title: 'Product Specifications' },
  { key: 'disclaimer', title: 'Disclaimer' },
  { key: 'packaging', title: 'Packaging' },
] as const;

export const CONTENT_KEYS: string[] = [...LEGACY_KEYS, ...RICH_SECTIONS.map(s => s.key)];

const identifiers = CONTENT_KEYS.map(key => `{namespace: "${CONTENT_NAMESPACE}", key: "${key}"}`).join(', ');
export const PRODUCT_CONTENT_QUERY = `query ProductContent($id: ID!) {
  node(id: $id) {
    ... on Product {
      id handle description descriptionHtml
      metafields(identifiers: [${identifiers}]) { namespace key type value }
    }
  }
}`;

export interface RichNode {
  type: string; value?: string; bold?: boolean; italic?: boolean; url?: string; level?: number; listType?: string; children?: RichNode[];
}
export interface MetafieldValue { type: string; value: string }
export interface ProductContent {
  id: string;
  handle: string;
  description: string;
  descriptionHtml: string;
  /** Raw metafields Shopify returned, by key. A key is absent when it is empty OR not exposed to the Storefront API. */
  fields: Record<string, MetafieldValue>;
}

/** Fetches one product's content by its Shopify GID. Returns null if the ID does not resolve to a visible product. */
export async function fetchProductContent(shopifyProductId: string): Promise<ProductContent | null> {
  const data = await storefrontRequest<{ node: { id: string; handle: string; description: string; descriptionHtml: string; metafields: ({ key: string; type: string; value: string } | null)[] } | null }>(
    PRODUCT_CONTENT_QUERY, { id: shopifyProductId });
  const n = data.node;
  if (!n?.id) return null;
  const fields: Record<string, MetafieldValue> = {};
  for (const m of n.metafields ?? []) if (m && m.value?.trim()) fields[m.key] = { type: m.type, value: m.value };
  return { id: n.id, handle: n.handle, description: n.description ?? '', descriptionHtml: n.descriptionHtml ?? '', fields };
}

/**
 * Extra content is shown only for an exact mapping to the Shopify product the page already uses for price and stock:
 * the confirmed product ID, or a handle equal to the local product's name. Name-prefix matches are not trusted for it.
 */
export function isVerifiedContentMatch(localName: string, shopify: { id: string; handle: string }): boolean {
  const pinned = SHOPIFY_PRODUCT_ID_OVERRIDES[localName];
  return pinned ? shopify.id === pinned : shopify.handle === slugify(localName);
}

export function parseRichText(value: string): RichNode | null {
  try { const n = JSON.parse(value) as RichNode; return n && n.type === 'root' && Array.isArray(n.children) ? n : null; } catch { return null; }
}
function richPlain(n: RichNode): string {
  if (n.type === 'text') return n.value ?? '';
  const inner = (n.children ?? []).map(richPlain);
  return ['paragraph', 'heading', 'list-item'].includes(n.type) ? inner.join('') + '\n' : inner.join('');
}
/** Text of a metafield value, flattening rich text if Shopify stores it as such. */
export function fieldText(f: MetafieldValue | undefined): string {
  if (!f) return '';
  if (f.type === 'rich_text_field') { const r = parseRichText(f.value); return r ? richPlain(r).trim() : ''; }
  return f.value.trim();
}

export const benefitTagsOf = (c: ProductContent | undefined) =>
  ['benefit_tag_1', 'benefit_tag_2'].map(k => fieldText(c?.fields[k])).filter(Boolean);

export const faqsOf = (c: ProductContent | undefined) =>
  [1, 2, 3, 4, 5].map(n => ({ question: fieldText(c?.fields[`faq_${n}_question`]), answer: fieldText(c?.fields[`faq_${n}_answer`]) })).filter(f => f.question && f.answer);

/** "Crystal Type: Pyrite | Bead Size: 8 mm" -> rows. Null unless every segment is a "Label: value" pair. */
export function parseSpecification(raw: string | undefined): { label: string; value: string }[] | null {
  if (!raw?.trim()) return null;
  const rows = raw.split('|').map(s => s.trim()).filter(Boolean).map(seg => {
    const i = seg.indexOf(':');
    return i > 0 ? { label: seg.slice(0, i).trim(), value: seg.slice(i + 1).trim() } : null;
  });
  return rows.length && rows.every((r): r is { label: string; value: string } => !!r && !!r.value) ? rows : null;
}

/** Lines of the formatted "How to Hang" text. A short line with no closing punctuation is a sub-heading. */
export function howToHangBlocks(text: string | undefined): { kind: 'heading' | 'text'; text: string }[] {
  return (text ?? '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(line => ({
    kind: line.split(/\s+/).length <= 4 && !/[.!?:]$/.test(line) ? 'heading' : 'text',
    text: line,
  }));
}

/** Plain text of an HTML fragment, for meta descriptions and structured data. */
export function htmlToPlainText(html: string): string {
  if (typeof DOMParser === 'undefined') return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return (new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '').replace(/\s+/g, ' ').trim();
}
