import { useQuery } from '@tanstack/react-query';
import type { Product } from '@/data/products';
import { fetchAllShopifyProducts, findShopifyProduct, findVariant, type ShopifyProduct, type ShopifyVariant } from '@/lib/shopify-storefront';
import { paintingVariantCaption, resolvePaintingSelection } from '@/lib/painting-default-variant';

export function useShopifyCatalog() {
  return useQuery({ queryKey: ['shopify-catalog'], queryFn: fetchAllShopifyProducts, staleTime: 5 * 60_000 });
}

/** Shopify's title becomes the displayed name; the local name is kept as editorialName for matching. */
export const withShopifyTitle = (product: Product, sp: ShopifyProduct): Product =>
  sp.title?.trim() ? { ...product, name: sp.title.trim(), editorialName: product.editorialName ?? product.name } : product;

/**
 * Shopify's description replaces the local one. Applied last so no earlier spread can restore local text.
 * An empty Shopify description stays empty; the old local marketing text is never shown as a fallback.
 */
export const withShopifyDescription = (product: Product, sp: ShopifyProduct): Product => ({
  ...product,
  description: sp.description?.trim() ?? '',
  descriptionHtml: sp.descriptionHtml ?? '',
  descriptionFromShopify: true,
});

/** Local text is unverified: until a mapped Shopify product answers it is not exposed as the description. */
const withoutLocalDescription = (product: Product): Product => ({ ...product, description: '', descriptionHtml: '', descriptionFromShopify: false });

/**
 * Replaces the local catalog's name, price, compare-at price, availability and description with Shopify's.
 * Editorial content (photos, benefits, specifications) stays local. Unmatched products keep their local name and become unavailable.
 * The match is always resolved from the local name first; the Shopify title is only applied afterwards.
 */
/** For products flagged galleryFromShopify, the gallery is Shopify's own media list, in Shopify's order. */
const withShopifyGallery = (product: Product, sp: ShopifyProduct): Product => {
  const urls = (sp.images ?? []).map(i => i.url).filter(Boolean);
  return product.galleryFromShopify && urls.length ? { ...product, image: urls[0], images: urls } : product;
};

export function applyShopifyCommerce(product: Product, catalog: ShopifyProduct[] | undefined, variant?: ShopifyVariant): Product {
  if (!catalog) return { ...withoutLocalDescription(product), commerceLoading: true };
  const sp = findShopifyProduct(product.editorialName ?? product.name, catalog);
  if (!sp) return { ...withoutLocalDescription(product), inStock: false, shopifyMatched: false, shopifyVariantId: undefined };
  const v = variant ?? findVariant(sp, {});
  const prices = sp.variants.map(x => Number(x.price.amount));
  const price = v ? Number(v.price.amount) : Math.min(...prices);
  const compare = v?.compareAtPrice ? Number(v.compareAtPrice.amount) : undefined;
  return {
    ...withShopifyDescription(withShopifyTitle(withShopifyGallery(product, sp), sp), sp),
    price,
    originalPrice: compare && compare > price ? compare : undefined,
    inStock: v ? v.availableForSale : sp.availableForSale,
    shopifyMatched: true,
    shopifyVariantId: v?.id,
    currency: v?.price.currencyCode ?? sp.variants[0]?.price.currencyCode ?? 'INR',
  };
}

export type DescriptionStatus = 'loading' | 'error' | 'unmatched' | 'ready';

/**
 * One view of a product for cards, search and wishlist.
 * Paintings resolve to a single Shopify variant (a variant named in the link, else 12×8 Rolled Canvas, with the
 * lowest-priced available variant as its sold-out fallback) and take price, availability and caption from it.
 * Other products use their only variant. While the catalog is loading, `product.commerceLoading` is true.
 */
export function commerceView(product: Product, catalog: ShopifyProduct[] | undefined, requestedVariantId?: string | null) {
  const sp = catalog ? findShopifyProduct(product.editorialName ?? product.name, catalog) : undefined;
  const selection = resolvePaintingSelection(product, sp, requestedVariantId);
  const merged = applyShopifyCommerce(product, catalog, selection?.variant);
  // A painting with nothing buyable has no variant to add to the cart and must not show a price from another variant.
  const unbuyable = !!sp && !!selection && !selection.available;
  return {
    product: unbuyable ? { ...merged, inStock: false, shopifyVariantId: undefined } : merged,
    shopifyProduct: sp,
    variant: selection ? selection.variant : sp ? findVariant(sp, {}) : undefined,
    selection,
    caption: paintingVariantCaption(product, selection),
  };
}

export function useCommerceProduct(product: Product, choice?: { size?: string; frame?: string }, requestedVariantId?: string | null) {
  const { data, isError, refetch } = useShopifyCatalog();
  const retry = () => { void refetch(); };
  const sp = data ? findShopifyProduct(product.editorialName ?? product.name, data) : undefined;
  const descriptionStatus: DescriptionStatus = isError ? 'error' : !data ? 'loading' : sp ? 'ready' : 'unmatched';
  // Without an explicit size/frame choice (cards), paintings open on their default variant.
  if (!choice && product.sizeOptions?.length) return { ...commerceView(product, isError ? [] : data, requestedVariantId), isError, descriptionStatus, retry };
  const variant = sp && choice ? findVariant(sp, choice) : undefined;
  if (choice && sp && !variant) return { product: { ...withShopifyDescription(withShopifyTitle(withShopifyGallery(product, sp), sp), sp), inStock: false, shopifyMatched: true, shopifyVariantId: undefined }, shopifyProduct: sp, variant, selection: undefined, caption: '', isError, descriptionStatus, retry };
  return { product: applyShopifyCommerce(product, isError ? [] : data, variant), shopifyProduct: sp, variant, selection: undefined, caption: '', isError, descriptionStatus, retry };
}
