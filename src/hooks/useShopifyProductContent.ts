import { useQuery } from '@tanstack/react-query';
import { fetchProductContent } from '@/lib/product-content';

/** A visitor sees a Shopify edit on their next visit (or tab refocus) once this much time has passed since the last fetch. */
export const PRODUCT_CONTENT_STALE_MS = 60_000;

/** Live description and content metafields for one Shopify product. Disabled until a verified Shopify product ID is known. */
export function useShopifyProductContent(shopifyProductId: string | undefined) {
  return useQuery({
    queryKey: ['shopify-product-content', shopifyProductId],
    queryFn: () => fetchProductContent(shopifyProductId!),
    enabled: !!shopifyProductId,
    staleTime: PRODUCT_CONTENT_STALE_MS,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}
