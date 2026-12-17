import { describe, expect, it } from 'vitest';
import { products } from '@/data/products';
import { commerceView } from '@/hooks/useShopifyCommerce';
import { paintingVariantCaption, productPath, resolvePaintingSelection } from '@/lib/painting-default-variant';
import type { ShopifyProduct, ShopifyVariant } from '@/lib/shopify-storefront';

const local = products.find(p => p.name === 'Vyapar Samridhi Vastu Painting')!;
const v = (n: number, size: string, frame: string, price: string, compare: string | null = null, available = true): ShopifyVariant => ({
  id: `gid://shopify/ProductVariant/${n}`, title: `${size} / ${frame}`, availableForSale: available,
  price: { amount: price, currencyCode: 'INR' }, compareAtPrice: compare ? { amount: compare, currencyCode: 'INR' } : null,
  selectedOptions: [{ name: 'Size (Inches)', value: size }, { name: 'Framing', value: frame }],
});
const shopify = (variants: ShopifyVariant[]): ShopifyProduct => ({
  id: 'gid://shopify/Product/15576195399895', handle: 'vyapar-samridhi-vastu-painting', title: 'Vyapar Samridhi Vastu Painting - Business Profits', description: '', descriptionHtml: '', availableForSale: true, options: [], variants,
});
// Shopify writes the smallest canvas as "8 x 12"; the site lists it as "12 x 8 inch".
const variants = (soldOut: number[] = []) => [
  v(1, '8 x 12', 'Rolled Canvas', '2897.0', '1599.0'),
  v(2, '8 x 12', 'Gallery Wrap', '3437.0', '2399.0'),
  v(3, '8 x 12', 'Black Floating Frame', '4697.0', '4999.0'),
  v(4, '17 x 12', 'Rolled Canvas', '3257.0'),
  v(5, '17 x 12', 'Gallery Wrap', '3977.0'),
].map(x => soldOut.includes(Number(x.id.split('/').pop())) ? { ...x, availableForSale: false } : x);

describe('painting default variant', () => {
  it('opens on 12×8 Rolled Canvas at its own Shopify price', () => {
    const view = commerceView(local, [shopify(variants())]);
    expect(view.selection).toMatchObject({ sizeIndex: 0, frameId: 'rolled', available: true });
    expect(view.product.price).toBe(2897);
    expect(view.caption).toBe('12×8 inches · Rolled Canvas');
    expect(productPath(local.id, view.variant)).toBe(`/product/${local.id}?variant=1`);
  });

  it('gives the card and the product page link the same 12×8 Rolled Canvas variant', () => {
    const catalog = [shopify(variants())];
    const card = commerceView(local, catalog);
    const page = commerceView(local, catalog, '1');
    expect(page.variant?.id).toBe(card.variant?.id);
    expect(page.product.price).toBe(card.product.price);
  });

  it('keeps 12×8 Rolled Canvas as the default even when another option is discounted lower', () => {
    const discountedLargerCanvas = variants().map(variant => variant.id.endsWith('/4') ? { ...variant, price: { amount: '2500.0', currencyCode: 'INR' } } : variant);
    const view = commerceView(local, [shopify(discountedLargerCanvas)]);
    expect(view.selection).toMatchObject({ sizeIndex: 0, frameId: 'rolled', available: true });
    expect(view.product.price).toBe(2897);
  });

  it('keeps a variant named in the link instead of the default', () => {
    const view = commerceView(local, [shopify(variants())], '4');
    expect(view.selection).toMatchObject({ sizeIndex: 1, frameId: 'rolled' });
    expect(view.product.price).toBe(3257);
    expect(view.product.shopifyVariantId).toBe('gid://shopify/ProductVariant/4');
  });

  it('keeps a sold-out variant named in the link, shown as unavailable', () => {
    const view = commerceView(local, [shopify(variants([4]))], '4');
    expect(view.variant?.id).toBe('gid://shopify/ProductVariant/4');
    expect(view.product.inStock).toBe(false);
  });

  it('ignores an unknown variant in the link and uses the 12×8 Rolled Canvas default', () => {
    expect(commerceView(local, [shopify(variants())], '999').variant?.id).toBe('gid://shopify/ProductVariant/1');
  });

  it('uses the next-lowest available variant when the cheapest is sold out', () => {
    expect(resolvePaintingSelection(local, shopify(variants([1])))).toMatchObject({ sizeIndex: 1, frameId: 'rolled', available: true });
    expect(resolvePaintingSelection(local, shopify(variants([1, 4])))).toMatchObject({ sizeIndex: 0, frameId: 'gallery-wrap', available: true });
  });

  it('is unavailable, with no variant to buy, when nothing is in stock', () => {
    const view = commerceView(local, [shopify(variants([1, 2, 3, 4, 5]))]);
    expect(view.selection).toMatchObject({ sizeIndex: 0, frameId: 'rolled', available: false });
    expect(view.product.inStock).toBe(false);
    expect(view.product.shopifyVariantId).toBeUndefined();
  });

  it('shows a compare-at price only from the same variant and only when it is higher', () => {
    const catalog = [shopify(variants())];
    expect(commerceView(local, catalog).product.originalPrice).toBeUndefined(); // 1599 < 2897
    expect(commerceView(local, catalog, '3').product.originalPrice).toBe(4999);
  });

  it('marks the price as loading instead of using the local price before Shopify answers', () => {
    const view = commerceView(local, undefined);
    expect(view.product.commerceLoading).toBe(true);
    expect(view.variant).toBeUndefined();
    expect(paintingVariantCaption(local, view.selection)).toBe('');
  });
});
