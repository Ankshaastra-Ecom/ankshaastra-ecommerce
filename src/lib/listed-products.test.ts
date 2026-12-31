import { describe, expect, it } from 'vitest';
import { categories, getProductById, products, type Product } from '@/data/products';
import type { ShopifyProduct, ShopifyVariant } from '@/lib/shopify-storefront';
import { categoriesWithProducts, filterListedProducts } from './listed-products';
import { listedPaintingOptions, variantForSize } from './painting-default-variant';

const painting = getProductById('vpt-61')!;
const bracelet = getProductById('cry-33')!;
const listing = (p: Product, over: Partial<ShopifyProduct> = {}): ShopifyProduct => ({
  id: `gid://${p.id}`, handle: '', title: p.name, availableForSale: true, description: '', descriptionHtml: '', options: [], variants: [], ...over,
});
const variant = (id: string, size: string, frame: string | null, availableForSale = true): ShopifyVariant => ({
  id: `gid://v/${id}`, title: id, availableForSale, price: { amount: '1000', currencyCode: 'INR' }, compareAtPrice: null,
  selectedOptions: [{ name: 'Size', value: size }, ...(frame ? [{ name: 'Framing', value: frame }] : [])],
});

describe('products listed in Shopify', () => {
  it('drops products missing from the live catalog', () => {
    expect(filterListedProducts(products, [listing(bracelet)]).map(p => p.id)).toEqual(['cry-33']);
  });
  it('keeps a sold-out product that is still listed', () => {
    expect(filterListedProducts([painting], [listing(painting, { availableForSale: false })])).toEqual([painting]);
  });
  it('matches on editorialName when the Shopify title is already shown', () => {
    const renamed = { ...painting, name: 'A new Shopify title', editorialName: painting.name };
    expect(filterListedProducts([renamed], [listing(painting)])).toEqual([renamed]);
  });
  it('drops a category without listed products', () => {
    expect(categoriesWithProducts(categories, [bracelet]).map(c => c.id)).toEqual(['crystals']);
  });
});

describe('painting options that exist in Shopify', () => {
  const sp = listing(painting, { variants: [
    variant('a', '23x17', 'Black Floating Frame'), variant('b', '23x17', 'White Floating Frame', false),
    variant('c', '33x23', 'Golden Floating Frame'), variant('d', '8x12', 'Rolled Canvas'), variant('e', '57x40', null),
  ] });
  it('offers only sizes with a variant, including sold-out frames, for the chosen size', () => {
    const { sizes, frames } = listedPaintingOptions(painting, sp, 0);
    expect(sizes.map(s => s.index)).toEqual([0, 1]);
    expect(frames.map(f => f.id).sort()).toEqual(['floating-black', 'floating-white']);
    expect(listedPaintingOptions(painting, sp, 1).frames.map(f => f.id)).toEqual(['floating-golden']);
  });
  it('moves to a frame that exists when the current one is not made in the new size', () => {
    expect(variantForSize(painting, sp, 1, 'floating-black')?.id).toBe('gid://v/c');
  });
  it('keeps every option when Shopify could not be reached', () => {
    const { sizes, frames } = listedPaintingOptions(painting, undefined, 0);
    expect([sizes.length, frames.length]).toEqual([4, 4]);
  });
});
