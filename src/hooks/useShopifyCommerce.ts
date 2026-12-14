import { useQuery } from '@tanstack/react-query';
import type { Product } from '@/data/products';
import { fetchAllShopifyProducts, findShopifyProduct, findVariant, type ShopifyProduct, type ShopifyVariant } from '@/lib/shopify-storefront';

export function useShopifyCatalog() {
  return useQuery({ queryKey: ['shopify-catalog'], queryFn: fetchAllShopifyProducts, staleTime: 5 * 60_000 });
}

/**
 * Replaces the local catalog's price, compare-at price and availability with Shopify's.
 * Editorial content (photos, descriptions) stays local. Unmatched products become unavailable.
 */
export function applyShopifyCommerce(product: Product, catalog: ShopifyProduct[] | undefined, variant?: ShopifyVariant): Product {
  if (!catalog) return { ...product, commerceLoading: true };
  const sp = findShopifyProduct(product.name, catalog);
  if (!sp) return { ...product, inStock: false, shopifyMatched: false, shopifyVariantId: undefined };
  const v = variant ?? findVariant(sp, {});
  const prices = sp.variants.map(x => Number(x.price.amount));
  const price = v ? Number(v.price.amount) : Math.min(...prices);
  const compare = v?.compareAtPrice ? Number(v.compareAtPrice.amount) : undefined;
  return {
    ...product,
    price,
    originalPrice: compare && compare > price ? compare : undefined,
    inStock: v ? v.availableForSale : sp.availableForSale,
    shopifyMatched: true,
    shopifyVariantId: v?.id,
    currency: v?.price.currencyCode ?? sp.variants[0]?.price.currencyCode ?? 'INR',
  };
}

export function useCommerceProduct(product: Product, choice?: { size?: string; frame?: string }) {
  const { data, isError } = useShopifyCatalog();
  const sp = data ? findShopifyProduct(product.name, data) : undefined;
  const variant = sp && choice ? findVariant(sp, choice) : undefined;
  if (choice && sp && !variant) return { product: { ...product, inStock: false, shopifyMatched: true, shopifyVariantId: undefined }, shopifyProduct: sp, variant, isError };
  return { product: applyShopifyCommerce(product, isError ? [] : data, variant), shopifyProduct: sp, variant, isError };
}
