// import React from 'react';
// import * as Accordion from '@radix-ui/react-accordion';
// import { Plus } from 'lucide-react';
// import { shopifyDescriptionSections, splitShopifyDescription } from '@/lib/shopify-description';
// import type { DescriptionStatus } from '@/hooks/useShopifyCommerce';

// interface Props { html?: string; status: DescriptionStatus; /** 'intro' = opening block beside the price; 'details' = the remaining sections. */ part?: 'intro' | 'details' }

// /** Main product description. Always Shopify's text; never falls back to local copy. */
// const ShopifyDescription: React.FC<Props> = ({ html, status, part = 'intro' }) => {
//   if (part === 'details') {
//     if (status !== 'ready') return null;
//     const sections = shopifyDescriptionSections(html ?? '');
//     if (!sections.length) return null;
//     // One collapsible row per Shopify heading; the first opens by default.
//     return (
//       <Accordion.Root type="single" collapsible defaultValue="section-0" className="border-t border-border">
//         {sections.map((s, i) => (
//           <Accordion.Item key={i} value={`section-${i}`} className="border-b border-border">
//             <Accordion.Header className="flex">
//               <Accordion.Trigger className="group flex min-h-12 flex-1 items-center justify-between gap-4 py-3 text-left font-display text-base font-semibold text-foreground">
//                 {s.title}
//                 <Plus className="h-5 w-5 shrink-0 text-primary transition-transform duration-200 group-data-[state=open]:rotate-45" aria-hidden="true" />
//               </Accordion.Trigger>
//             </Accordion.Header>
//             <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
//               <div className="product-description product-description-details pb-4 text-sm" dangerouslySetInnerHTML={{ __html: s.html }} />
//             </Accordion.Content>
//           </Accordion.Item>
//         ))}
//       </Accordion.Root>
//     );
//   }
//   if (status === 'loading') {
//     return (
//       <div className="mb-6 space-y-2" aria-busy="true" aria-label="Loading product description">
//         <div className="h-4 w-full rounded bg-muted animate-pulse" />
//         <div className="h-4 w-11/12 rounded bg-muted animate-pulse" />
//         <div className="h-4 w-2/3 rounded bg-muted animate-pulse" />
//       </div>
//     );
//   }
//   if (status === 'error') {
//     return <p className="mb-6 text-sm text-destructive">We couldn't load this product's description right now. Please refresh in a moment.</p>;
//   }
//   if (status === 'unmatched') {
//     return <p className="mb-6 text-sm text-muted-foreground">This product's description is not available right now.</p>;
//   }
//   const clean = splitShopifyDescription(html ?? '').intro;
//   // A Shopify description that is intentionally empty renders nothing.
//   if (!clean.replace(/<[^>]*>/g, '').trim()) return null;
//   return <div className="product-description mb-6" dangerouslySetInnerHTML={{ __html: clean }} />;
// };

// export default ShopifyDescription;

import DOMPurify from 'dompurify';

/**
 * Sanitises Shopify `descriptionHtml` with DOMPurify, the same approach as the policy pages.
 * Inline styles and class names are dropped so pasted admin formatting cannot fight the site's own styling;
 * paragraphs, headings, lists, emphasis and links are preserved.
 */
export function sanitizeShopifyDescription(html: string): string {
  return DOMPurify.sanitize(html ?? '', { FORBID_ATTR: ['style', 'class'] });
}

/**
 * Splits a sanitised Shopify description at its first heading: the text before it is the
 * intro (shown beside the price) and the headed sections follow as a full-width block below
 * the purchase controls, so a long description never pushes size/frame selection off screen.
 * A description without headings, or one that opens with a heading, is all intro/all details.
 */
export function splitShopifyDescription(html: string): { intro: string; details: string } {
  const clean = sanitizeShopifyDescription(html);
  const root = new DOMParser().parseFromString(`<div>${clean}</div>`, 'text/html').body.firstElementChild;
  const heading = root && Array.from(root.children).find(el => /^H[1-6]$/.test(el.tagName));
  if (!root || !heading) return { intro: clean, details: '' };
  const html_ = (n: ChildNode) => (n.nodeType === 1 ? (n as Element).outerHTML : n.textContent ?? '');
  let intro = '';
  let details = '';
  let after = false;
  root.childNodes.forEach(n => { if (n === heading) after = true; if (after) details += html_(n); else intro += html_(n); });
  return { intro: intro.trim(), details };
}

/**
 * Breaks the headed part of a Shopify description into one section per heading, so the
 * product page can show each as a collapsible row. Content always stays Shopify's own.
 */
export function shopifyDescriptionSections(html: string): { title: string; html: string }[] {
  const { details } = splitShopifyDescription(html);
  if (!details) return [];
  const root = new DOMParser().parseFromString(`<div>${details}</div>`, 'text/html').body.firstElementChild;
  const sections: { title: string; html: string }[] = [];
  root?.childNodes.forEach(n => {
    if (n.nodeType === 1 && /^H[1-6]$/.test((n as Element).tagName)) {
      sections.push({ title: (n.textContent ?? '').trim(), html: '' });
    } else if (sections.length) {
      sections[sections.length - 1].html += n.nodeType === 1 ? (n as Element).outerHTML : n.textContent ?? '';
    }
  });
  return sections.filter(s => s.title);
}
