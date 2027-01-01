import { describe, expect, it } from 'vitest';
import { products } from '@/data/products';
import type { ShopifyProduct } from '@/lib/shopify-storefront';
import { liveOffers } from '@/lib/shop-pricing';

const local = products.find(p => !p.sizeOptions?.length && !p.comingSoon)!;
const shopify = (amount: string, available: boolean) => [{
  id: 'gid://shopify/Product/1', handle: 'x', title: local.name, availableForSale: available,
  description: '', descriptionHtml: '', options: [], images: [],
  variants: [{ id: 'gid://shopify/ProductVariant/1', title: 'Default Title', availableForSale: available, price: { amount, currencyCode: 'INR' }, compareAtPrice: null, selectedOptions: [] }],
}] as unknown as ShopifyProduct[];

describe('liveOffers', () => {
  it('uses Shopify price and stock, not the saved ones', () => {
    expect(liveOffers([local], shopify('12345', false)).get(local.id)).toEqual({ price: 12345, inStock: false });
    expect(liveOffers([local], shopify('99', true)).get(local.id)).toEqual({ price: 99, inStock: true });
  });
});
