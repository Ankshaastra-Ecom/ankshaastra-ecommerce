import { useQuery } from '@tanstack/react-query';
import type { Product } from '@/data/products';
import { fetchAllShopifyProducts, findShopifyProduct, findVariant, type ShopifyProduct, type ShopifyVariant } from '@/lib/shopify-storefront';

export function useShopifyCatalog() {
  return useQuery({ queryKey: ['shopify-catalog'], queryFn: fetchAllShopifyProducts, staleTime: 5 * 60_000 });
}

/** Shopify's title becomes the displayed name; the local name is kept as editorialName for matching. */
export const withShopifyTitle = (product: Product, sp: ShopifyProduct): Product =>
  sp.title?.trim() ? { ...product, name: sp.title.trim(), editorialName: product.editorialName ?? product.name } : product;

/**
 * Replaces the local catalog's name, price, compare-at price and availability with Shopify's.
 * Editorial content (photos, descriptions) stays local. Unmatched products keep their local name and become unavailable.
 * The match is always resolved from the local name first; the Shopify title is only applied afterwards.
 */
export function applyShopifyCommerce(product: Product, catalog: ShopifyProduct[] | undefined, variant?: ShopifyVariant): Product {
  if (!catalog) return { ...product, commerceLoading: true };
  const sp = findShopifyProduct(product.editorialName ?? product.name, catalog);
  if (!sp) return { ...product, inStock: false, shopifyMatched: false, shopifyVariantId: undefined };
  const v = variant ?? findVariant(sp, {});
  const prices = sp.variants.map(x => Number(x.price.amount));
  const price = v ? Number(v.price.amount) : Math.min(...prices);
  const compare = v?.compareAtPrice ? Number(v.compareAtPrice.amount) : undefined;
  return {
    ...withShopifyTitle(product, sp),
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
  const sp = data ? findShopifyProduct(product.editorialName ?? product.name, data) : undefined;
  const variant = sp && choice ? findVariant(sp, choice) : undefined;
  if (choice && sp && !variant) return { product: { ...withShopifyTitle(product, sp), inStock: false, shopifyMatched: true, shopifyVariantId: undefined }, shopifyProduct: sp, variant, isError };
  return { product: applyShopifyCommerce(product, isError ? [] : data, variant), shopifyProduct: sp, variant, isError };
}
