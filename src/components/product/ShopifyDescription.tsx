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

import React from 'react';
import * as Accordion from '@radix-ui/react-accordion';
import { Plus } from 'lucide-react';
import { shopifyDescriptionSections, splitShopifyDescription } from '@/lib/shopify-description';
import type { DescriptionStatus } from '@/hooks/useShopifyCommerce';
import type { ExtraSection } from '@/components/product/ProductExtraContent';

interface Props {
  html?: string; status: DescriptionStatus;
  /** 'intro' = opening block beside the price; 'details' = the remaining sections. */ part?: 'intro' | 'details';
  /** Extra rows built from Shopify content metafields; shown after the description's own heading sections. */ extraSections?: ExtraSection[];
}

/** Main product description. Always Shopify's text; never falls back to local copy. */
const ShopifyDescription: React.FC<Props> = ({ html, status, part = 'intro', extraSections = [] }) => {
  if (part === 'details') {
    if (status !== 'ready') return null;
    const fromDescription = shopifyDescriptionSections(html ?? '').map(s => ({ id: s.title, title: s.title, node: undefined as React.ReactNode, html: s.html }));
    // A metafield section whose title the description already has as a heading is skipped, so nothing shows twice.
    const taken = new Set(fromDescription.map(s => s.title.trim().toLowerCase()));
    const extras = extraSections.filter(e => !taken.has(e.title.trim().toLowerCase())).map(e => ({ id: e.id, title: e.title, node: e.content, html: '' }));
    const sections = [...fromDescription, ...extras];
    if (!sections.length) return null;
    // One collapsible row per Shopify heading; the first opens by default.
    return (
      <Accordion.Root type="single" collapsible defaultValue="section-0" className="border-t border-border">
        {sections.map((s, i) => (
          <Accordion.Item key={i} value={`section-${i}`} className="border-b border-border">
            <Accordion.Header className="flex">
              <Accordion.Trigger className="group flex min-h-12 flex-1 items-center justify-between gap-4 py-3 text-left font-display text-base font-semibold text-foreground">
                {s.title}
                <Plus className="h-5 w-5 shrink-0 text-primary transition-transform duration-200 group-data-[state=open]:rotate-45" aria-hidden="true" />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
              {s.node
                ? <div className="product-description product-description-details pb-4 text-sm">{s.node}</div>
                : <div className="product-description product-description-details pb-4 text-sm" dangerouslySetInnerHTML={{ __html: s.html }} />}
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    );
  }
  if (status === 'loading') {
    return (
      <div className="mb-6 space-y-2" aria-busy="true" aria-label="Loading product description">
        <div className="h-4 w-full rounded bg-muted animate-pulse" />
        <div className="h-4 w-11/12 rounded bg-muted animate-pulse" />
        <div className="h-4 w-2/3 rounded bg-muted animate-pulse" />
      </div>
    );
  }
  if (status === 'error') {
    return <p className="mb-6 text-sm text-destructive">We couldn't load this product's description right now. Please refresh in a moment.</p>;
  }
  if (status === 'unmatched') {
    return <p className="mb-6 text-sm text-muted-foreground">This product's description is not available right now.</p>;
  }
  const clean = splitShopifyDescription(html ?? '').intro;
  // A Shopify description that is intentionally empty renders nothing.
  if (!clean.replace(/<[^>]*>/g, '').trim()) return null;
  return <div className="product-description mb-6" dangerouslySetInnerHTML={{ __html: clean }} />;
};

export default ShopifyDescription;
