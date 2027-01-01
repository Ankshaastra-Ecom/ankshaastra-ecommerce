import type { Product } from '@/data/products';
import { commerceView } from '@/hooks/useShopifyCommerce';
import type { ShopifyProduct } from '@/lib/shopify-storefront';

export interface LiveOffer { price: number; inStock: boolean }

/** The price and stock each product card shows, so the shop filters and sorting agree with the cards. */
export function liveOffers(products: Product[], catalog: ShopifyProduct[]) {
  return new Map<string, LiveOffer>(products.map(product => {
    const { price, inStock } = commerceView(product, catalog).product;
    return [product.id, { price, inStock: !!inStock }];
  }));
}
