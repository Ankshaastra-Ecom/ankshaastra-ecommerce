import { useQuery } from '@tanstack/react-query';
import type { Product } from '@/data/products';
import { paintingVariantCaption, resolvePaintingSelection } from '@/lib/painting-default-variant';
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

/**
 * Commerce view of one product. Vastu paintings resolve their variant through the shared default-variant resolver,
 * so a card and the product page always show the same variant; `requestedVariantId` is the variant named in a link.
 */
export function commerceView(product: Product, catalog: ShopifyProduct[] | undefined, requestedVariantId?: string | null) {
  const isPainting = !!product.sizeOptions?.length;
  const sp = catalog ? findShopifyProduct(product.editorialName ?? product.name, catalog) : undefined;
  if (!isPainting || !catalog || !sp) {
    return { product: applyShopifyCommerce(product, catalog), shopifyProduct: sp, variant: undefined as ShopifyVariant | undefined, selection: isPainting ? resolvePaintingSelection(product, undefined) : undefined, caption: '' };
  }
  const selection = resolvePaintingSelection(product, sp, requestedVariantId);
  const variant = selection?.variant;
  const view = variant
    ? applyShopifyCommerce(product, catalog, variant)
    : { ...withShopifyTitle(product, sp), inStock: false, shopifyMatched: true, shopifyVariantId: undefined };
  return { product: view, shopifyProduct: sp, variant, selection, caption: paintingVariantCaption(product, selection) };
}

export function useCommerceProduct(product: Product, requestedVariantId?: string | null) {
  const { data, isError } = useShopifyCatalog();
  return { ...commerceView(product, isError ? [] : data, requestedVariantId), isError };
}
