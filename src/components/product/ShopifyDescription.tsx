import React from 'react';
import { splitShopifyDescription } from '@/lib/shopify-description';
import type { DescriptionStatus } from '@/hooks/useShopifyCommerce';

interface Props { html?: string; status: DescriptionStatus; /** 'intro' = opening block beside the price; 'details' = the remaining sections. */ part?: 'intro' | 'details' }

/** Main product description. Always Shopify's text; never falls back to local copy. */
const ShopifyDescription: React.FC<Props> = ({ html, status, part = 'intro' }) => {
  if (part === 'details') {
    if (status !== 'ready') return null;
    const { details } = splitShopifyDescription(html ?? '');
    return details ? <div className="product-description product-description-details" dangerouslySetInnerHTML={{ __html: details }} /> : null;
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
