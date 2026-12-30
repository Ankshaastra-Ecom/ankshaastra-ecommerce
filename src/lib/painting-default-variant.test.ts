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
const variants = (soldOut: number[] = []) => [
  v(1, '17 x 23', 'Black Floating Frame', '7577.0', '1599.0'),
  v(2, '17 x 23', 'White Floating Frame', '7577.0', '9999.0'),
  v(3, '17 x 23', 'Golden Floating Frame', '7847.0', '8999.0'),
  v(4, '23 x 33', 'Black Floating Frame', '9377.0'),
  v(5, '23 x 33', 'White Floating Frame', '9647.0'),
].map(x => soldOut.includes(Number(x.id.split('/').pop())) ? { ...x, availableForSale: false } : x);

describe('painting default variant', () => {
  it('opens on 17×23 Black Floating Frame at its own Shopify price', () => {
    const view = commerceView(local, [shopify(variants())]);
    expect(view.selection).toMatchObject({ sizeIndex: 0, frameId: 'floating-black', available: true });
    expect(view.product.price).toBe(7577);
    expect(view.caption).toBe('17×23 inches · Black Floating Frame');
    expect(productPath(local.id, view.variant)).toBe(`/product/${local.id}?variant=1`);
  });

  it('gives the card and the product page link the same 17×23 Black Floating Frame variant', () => {
    const catalog = [shopify(variants())];
    const card = commerceView(local, catalog);
    const page = commerceView(local, catalog, '1');
    expect(page.variant?.id).toBe(card.variant?.id);
    expect(page.product.price).toBe(card.product.price);
  });

  it('keeps 17×23 Black Floating Frame as the default even when another option is discounted lower', () => {
    const discountedLargerCanvas = variants().map(variant => variant.id.endsWith('/4') ? { ...variant, price: { amount: '2500.0', currencyCode: 'INR' } } : variant);
    const view = commerceView(local, [shopify(discountedLargerCanvas)]);
    expect(view.selection).toMatchObject({ sizeIndex: 0, frameId: 'floating-black', available: true });
    expect(view.product.price).toBe(7577);
  });

  it('keeps a variant named in the link instead of the default', () => {
    const view = commerceView(local, [shopify(variants())], '4');
    expect(view.selection).toMatchObject({ sizeIndex: 1, frameId: 'floating-black' });
    expect(view.product.price).toBe(9377);
    expect(view.product.shopifyVariantId).toBe('gid://shopify/ProductVariant/4');
  });

  it('keeps a sold-out variant named in the link, shown as unavailable', () => {
    const view = commerceView(local, [shopify(variants([4]))], '4');
    expect(view.variant?.id).toBe('gid://shopify/ProductVariant/4');
    expect(view.product.inStock).toBe(false);
  });

  it('ignores an unknown variant in the link and uses the 17×23 Black Floating Frame default', () => {
    expect(commerceView(local, [shopify(variants())], '999').variant?.id).toBe('gid://shopify/ProductVariant/1');
  });

  it('uses the next-lowest available variant when the cheapest is sold out', () => {
    expect(resolvePaintingSelection(local, shopify(variants([1])))).toMatchObject({ sizeIndex: 0, frameId: 'floating-white', available: true });
    expect(resolvePaintingSelection(local, shopify(variants([1, 4])))).toMatchObject({ sizeIndex: 0, frameId: 'floating-white', available: true });
  });

  it('is unavailable, with no variant to buy, when nothing is in stock', () => {
    const view = commerceView(local, [shopify(variants([1, 2, 3, 4, 5]))]);
    expect(view.selection).toMatchObject({ sizeIndex: 0, frameId: 'floating-black', available: false });
    expect(view.product.inStock).toBe(false);
    expect(view.product.shopifyVariantId).toBeUndefined();
  });

  it('shows a compare-at price only from the same variant and only when it is higher', () => {
    const catalog = [shopify(variants())];
    expect(commerceView(local, catalog).product.originalPrice).toBeUndefined(); // 1599 < 2897
    expect(commerceView(local, catalog, '3').product.originalPrice).toBe(8999);
  });

  it('marks the price as loading instead of using the local price before Shopify answers', () => {
    const view = commerceView(local, undefined);
    expect(view.product.commerceLoading).toBe(true);
    expect(view.variant).toBeUndefined();
    expect(paintingVariantCaption(local, view.selection)).toBe('');
  });
});
