import type { Product } from '@/data/products';
import { findShopifyProduct, type ShopifyProduct } from '@/lib/shopify-storefront';

/** The local name decides the match, never the Shopify title that may already be shown as `name`. */
export const isListedInShopify = (product: Product, catalog: ShopifyProduct[]) =>
  !!findShopifyProduct(product.editorialName ?? product.name, catalog);

/** Keeps products that Shopify currently returns. Stock is ignored: sold-out listings stay visible. */
export const filterListedProducts = (products: Product[], catalog: ShopifyProduct[]) =>
  products.filter(product => isListedInShopify(product, catalog));

/** A category is shown only while it holds at least one of the given products. */
export const categoriesWithProducts = <C extends { id: string }>(categories: C[], products: Product[]) =>
  categories.filter(category => products.some(product => product.category === category.id));
