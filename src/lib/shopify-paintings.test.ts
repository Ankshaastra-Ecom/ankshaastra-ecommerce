import { describe, expect, it } from 'vitest';
import { commerceView } from '@/hooks/useShopifyCommerce';
import { shopifyOnlyPaintings } from '@/lib/shopify-paintings';
import type { ShopifyProduct } from '@/lib/shopify-storefront';

const painting = (size: string, frame: string, title = 'New Lotus Vastu Painting') => ({
  id: 'gid://shopify/Product/9', handle: 'new-lotus', title, productType: '', availableForSale: true,
  description: 'Lotus', descriptionHtml: '<p>Lotus</p>', options: [], images: [{ url: 'https://x/1.jpg', altText: null }],
  variants: [{ id: 'gid://shopify/ProductVariant/1', title: 't', availableForSale: true, price: { amount: '7000', currencyCode: 'INR' }, compareAtPrice: null,
    selectedOptions: [{ name: 'Size', value: size }, { name: 'Frame', value: frame }] }],
}) as unknown as ShopifyProduct;

describe('shopifyOnlyPaintings', () => {
  it('adds a new painting that can be priced and bought', () => {
    const catalog = [painting('17 x 23 inch', 'Black Floating Frame')];
    const [product] = shopifyOnlyPaintings([], catalog);
    expect(product.id).toBe('vps-new-lotus');
    expect(commerceView(product, catalog).product).toMatchObject({ price: 7000, inStock: true, shopifyVariantId: 'gid://shopify/ProductVariant/1' });
  });
  it('skips other products and sizes the site does not sell', () => {
    expect(shopifyOnlyPaintings([], [painting('17 x 23 inch', 'Black Floating Frame', 'Lotus Bracelet')])).toEqual([]);
    expect(shopifyOnlyPaintings([], [painting('5 x 5 inch', 'Black Floating Frame')])).toEqual([]);
  });
});
