import React from 'react';
import * as Accordion from '@radix-ui/react-accordion';
import { Plus } from 'lucide-react';
import { shopifyDescriptionSections, splitShopifyDescription } from '@/lib/shopify-description';
import type { DescriptionStatus } from '@/hooks/useShopifyCommerce';

interface Props { html?: string; status: DescriptionStatus; /** 'intro' = opening block beside the price; 'details' = the remaining sections. */ part?: 'intro' | 'details' }

/** Main product description. Always Shopify's text; never falls back to local copy. */
const ShopifyDescription: React.FC<Props> = ({ html, status, part = 'intro' }) => {
  if (part === 'details') {
    if (status !== 'ready') return null;
    const sections = shopifyDescriptionSections(html ?? '');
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
              <div className="product-description product-description-details pb-4 text-sm" dangerouslySetInnerHTML={{ __html: s.html }} />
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
