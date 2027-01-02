import { describe, expect, it } from 'vitest';
import { getHomeProducts, homeCategories, productsForPaintingCollection } from './home-shopping';
import type { Product } from '@/data/products';
const product = (id: string, category: string, bestSeller = false, comingSoon = false) => ({ id, category, bestSeller, comingSoon } as Product);

describe('homepage shopping selection', () => {
  it.each([
    ['Dhan Varsha', 'cashflow'],
    ['Vidya Siddhi', 'study'],
    ['Vyapar Samridhi', 'profits'],
  ])('links the %s collection to its matching listed painting', (query, id) => {
    const artwork = { ...product(id, 'vastu-paintings'), name: 'Shopify display title', editorialName: `${query} Vastu Painting` };
    const unrelated = { ...product('other', 'vastu-paintings'), name: 'Other painting' };
    expect(productsForPaintingCollection([artwork, unrelated], query).map(p => p.id)).toEqual([id]);
    expect(productsForPaintingCollection([unrelated], query)).toEqual([]);
  });
  it('keeps Vastu Inspired Art painting-only and omits coming-soon artwork', () => {
    expect(productsForPaintingCollection([product('painting', 'vastu-paintings'), product('bracelet', 'crystals'), product('soon', 'vastu-paintings', false, true)], '').map(p => p.id)).toEqual(['painting']);
  });
  it('starts with four paintings, prioritizing best-selling artworks instead of Rudraksha', () => {
    const catalog = [product('r', 'rudraksha', true), product('v1', 'vastu-paintings'), product('v2', 'vastu-paintings', true), product('v3', 'vastu-paintings', true), product('v4', 'vastu-paintings'), product('extra', 'vastu-paintings'), product('soon', 'vastu-paintings', true, true)];
    expect(getHomeProducts(catalog, 'all').map(p => p.id)).toEqual(['v2', 'v3', 'v1', 'v4']);
  });
  it('lists only products from the selected category', () => {
    expect(getHomeProducts([product('r', 'rudraksha'), product('c', 'crystals')], 'crystals').map(p => p.id)).toEqual(['c']);
  });
  it('does not offer coming-soon products for purchase', () => {
    expect(getHomeProducts([product('soon', 'crystals', true, true)], 'crystals')).toEqual([]);
  });
  it('offers only paintings and bracelets', () => {
    expect(homeCategories.map(c => c.label)).toEqual(['All products', 'Vastu Paintings', 'Crystal bracelets']);
    expect(getHomeProducts([product('r', 'rudraksha'), product('v', 'vastu-paintings')], 'vastu-paintings').map(p => p.id)).toEqual(['v']);
  });
});
