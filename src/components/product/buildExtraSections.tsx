import React from 'react';
import { RICH_SECTIONS, faqsOf, fieldText, howToHangBlocks, parseSpecification, type ProductContent } from '@/lib/product-content';
import { RichText, type ExtraSection } from '@/components/product/ProductExtraContent';

/**
 * The extra accordion rows for a product, built only from fields Shopify returned. A field that is empty or not exposed
 * produces no row, and no static text is ever substituted. When the new rich "Product Specifications" exists it replaces
 * the older "Specification" text field so the same facts are not shown twice.
 */
export function buildExtraSections(content: ProductContent | undefined): ExtraSection[] {
  if (!content) return [];
  const f = content.fields;
  const rows: ExtraSection[] = [];
  const rich = (key: string) => f[key]?.type === 'rich_text_field';
  const richBody = (key: string) => (rich(key) ? <RichText value={f[key].value} /> : <p style={{ whiteSpace: 'pre-line' }}>{f[key].value.trim()}</p>);

  for (const s of RICH_SECTIONS) {
    if (!fieldText(f[s.key])) continue;
    rows.push({ id: s.key, title: s.title, content: richBody(s.key) });
  }

  const specText = fieldText(f.specs_table);
  if (specText && !fieldText(f.product_specifications)) {
    const spec = parseSpecification(specText);
    rows.push({
      id: 'specs_table', title: 'Specifications',
      content: spec
        ? <dl className="grid grid-cols-[minmax(7rem,1fr)_2fr] gap-x-4 gap-y-2">{spec.map(r => <React.Fragment key={r.label}><dt className="font-semibold text-foreground">{r.label}</dt><dd>{r.value}</dd></React.Fragment>)}</dl>
        : <p style={{ whiteSpace: 'pre-line' }}>{specText}</p>,
    });
  }

  const hang = fieldText(f.how_to_hang_formatted) || fieldText(f.how_to_hang);
  if (hang) {
    rows.push({
      id: 'how_to_hang', title: 'How to Hang',
      content: <>{howToHangBlocks(hang).map((b, i) => b.kind === 'heading' ? <h4 key={i}>{b.text}</h4> : <p key={i}>{b.text}</p>)}</>,
    });
  }

  const faqs = faqsOf(content);
  if (faqs.length) {
    rows.push({
      id: 'faqs', title: 'Frequently Asked Questions',
      content: <div className="space-y-4">{faqs.map(q => <div key={q.question}><h4 className="!mt-0">{q.question}</h4><p>{q.answer}</p></div>)}</div>,
    });
  }
  return rows;
}
